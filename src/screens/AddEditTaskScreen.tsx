import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Platform, View } from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { localize } from '../utils/messages';
import { useTranslation } from '../hooks/useTranslation';
import { AppStackParamList } from '../navigation/types';
import { TranslationKey } from '../constants/translations';
import { TaskFormData, TaskFrequency, TaskPriority } from '../types/task';
import { createTask, updateTask, deleteTask, subscribeToTasks } from '../services/taskservice';
import { validateTaskForm, TaskFormErrors } from '../utils/validation';
import { dayDiff, formatTime, dayLabel } from '../utils/dates';
import { Button, Chip, Input, Sheet, Text, space } from '../design';

type Props = NativeStackScreenProps<AppStackParamList, 'AddEditTask'>;

const FREQUENCIES: { id: TaskFrequency; label: TranslationKey }[] = [
  { id: 'once', label: 'freqOnce' },
  { id: 'daily', label: 'freqDaily' },
  { id: 'weekly', label: 'freqWeekly' },
  { id: 'monthly', label: 'freqMonthly' },
];
const PRIORITIES: { id: TaskPriority; label: TranslationKey }[] = [
  { id: 'low', label: 'prioLow' },
  { id: 'medium', label: 'prioMedium' },
  { id: 'high', label: 'prioHigh' },
];
import { CATEGORIES } from '../constants/categories';

function defaultDue(): Date {
  const d = new Date();
  d.setHours(9, 0, 0, 0);
  return d;
}

export default function AddEditTaskScreen({ route, navigation }: Props) {
  const { palette } = useTheme();
  const { user } = useAuth();
  const { t, language } = useTranslation();
  const taskId = route.params?.taskId;
  const isEditing = !!taskId;

  const [form, setForm] = useState<TaskFormData>({
    title: '',
    description: '',
    frequency: 'once',
    priority: 'medium',
    dueDate: route.params?.dueDate ?? null,
  });
  const [errors, setErrors] = useState<TaskFormErrors>({});
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [picker, setPicker] = useState<'date' | 'time' | null>(null);

  // Reuse subscribeToTasks to grab the one task we're editing, then
  // immediately unsubscribe — avoids a separate getDoc-by-id service function.
  useEffect(() => {
    if (!isEditing || !user) return;
    const unsubscribe = subscribeToTasks(
      user.uid,
      (tasks) => {
        const existing = tasks.find((x) => x.id === taskId);
        if (existing) {
          setForm({
            title: existing.title,
            description: existing.description,
            frequency: existing.frequency,
            priority: existing.priority,
            category: existing.category,
            dueDate: existing.dueDate,
          });
        }
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsubscribe;
  }, [isEditing, taskId, user]);

  async function handleSave() {
    const validationErrors = validateTaskForm(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;
    if (!user) return;

    setSaving(true);
    const result = isEditing
      ? await updateTask(taskId!, form)
      : await createTask(user.uid, form);
    setSaving(false);

    if (result.error) {
      Alert.alert(t('error'), localize(result.error, t));
      return;
    }
    navigation.goBack();
  }

  function handleDelete() {
    if (!taskId) return;
    Alert.alert(t('deleteTaskQ'), '', [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: async () => {
          const { error } = await deleteTask(taskId);
          if (error) Alert.alert(t('error'), localize(error, t));
          else navigation.goBack();
        },
      },
    ]);
  }

  // ---- due date helpers ----
  const due = form.dueDate ? new Date(form.dueDate) : null;
  const diff = due ? dayDiff(due) : null;

  function quickDate(offsetDays: number) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    if (due) {
      d.setHours(due.getHours(), due.getMinutes(), 0, 0); // keep the chosen time
    } else {
      d.setHours(9, 0, 0, 0);
      if (offsetDays === 0 && d.getTime() < Date.now()) {
        // 9:00 already passed today: default to the next full hour instead
        const n = new Date();
        n.setHours(n.getHours() + 1, 0, 0, 0);
        d.setTime(n.getTime());
      }
    }
    setForm({ ...form, dueDate: d.toISOString() });
  }

  function handlePick(event: DateTimePickerEvent, selected?: Date) {
    const mode = picker;
    if (Platform.OS !== 'ios') setPicker(null); // Android shows a one-shot dialog
    if (event.type !== 'set' || !selected || !mode) return;
    const next = due ? new Date(due) : defaultDue();
    if (mode === 'date') next.setFullYear(selected.getFullYear(), selected.getMonth(), selected.getDate());
    else next.setHours(selected.getHours(), selected.getMinutes(), 0, 0);
    setForm({ ...form, dueDate: next.toISOString() });
  }

  const customDate = due && diff !== 0 && diff !== 1;

  if (loading) {
    return (
      <Sheet title={t('editTask')} onClose={() => navigation.goBack()} closeLabel={t('close')}>
        <ActivityIndicator color={palette.primary} style={{ marginVertical: space.xxl }} />
      </Sheet>
    );
  }

  return (
    <Sheet title={isEditing ? t('editTask') : t('newTask')} onClose={() => navigation.goBack()} closeLabel={t('close')}>
        <Input
          label={t('title')}
          placeholder={t('titlePlaceholder')}
          value={form.title}
          onChangeText={(title) => setForm({ ...form, title })}
          error={errors.title ? t('titleRequired') : undefined}
          containerStyle={{ marginBottom: space.xl }}
          returnKeyType="next"
        />

        <Input
          label={t('description')}
          placeholder={t('descriptionPlaceholder')}
          value={form.description}
          onChangeText={(description) => setForm({ ...form, description })}
          multiline
          containerStyle={{ marginBottom: space.xl }}
        />

        <Text variant="label" tone="muted" style={{ marginBottom: space.sm }}>{t('priority')}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginBottom: space.xl }}>
          {PRIORITIES.map((p) => (
            <Chip
              key={p.id}
              label={t(p.label)}
              selected={form.priority === p.id}
              color={palette.priority[p.id]}
              onPress={() => setForm({ ...form, priority: p.id })}
            />
          ))}
        </View>

        <Text variant="label" tone="muted" style={{ marginBottom: space.sm }}>{t('category')}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginBottom: space.xl }}>
          {CATEGORIES.map((c) => (
            <Chip
              key={c.id}
              label={t(c.label)}
              selected={form.category === c.id}
              onPress={() => setForm({ ...form, category: form.category === c.id ? '' : c.id })}
            />
          ))}
        </View>

        <Text variant="label" tone="muted" style={{ marginBottom: space.sm }}>{t('due')}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginBottom: space.md }}>
          <Chip label={t('today')} selected={diff === 0} onPress={() => quickDate(0)} />
          <Chip label={t('dueTomorrow')} selected={diff === 1} onPress={() => quickDate(1)} />
          <Chip
            icon="calendar"
            label={customDate && due ? dayLabel(due, language, { today: t('today'), tomorrow: t('dueTomorrow') }) : t('pickDate')}
            selected={!!customDate}
            onPress={() => setPicker('date')}
          />
          <Chip label={t('noDate')} selected={!due} onPress={() => setForm({ ...form, dueDate: null })} />
        </View>
        {due && (
          <View style={{ flexDirection: 'row', marginBottom: space.md }}>
            <Chip icon="clock" label={`${t('time')} · ${formatTime(due, language)}`} color={palette.sun} selected onPress={() => setPicker('time')} />
          </View>
        )}

        {picker && (
          <DateTimePicker
            value={due ?? defaultDue()}
            mode={picker}
            display={Platform.OS === 'ios' ? (picker === 'date' ? 'inline' : 'spinner') : 'default'}
            is24Hour={language === 'fr'}
            onChange={handlePick}
          />
        )}

        <Text variant="label" tone="muted" style={{ marginTop: space.md, marginBottom: space.sm }}>{t('repeat')}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginBottom: space.xxl }}>
          {FREQUENCIES.map((f) => (
            <Chip
              key={f.id}
              label={t(f.label)}
              selected={form.frequency === f.id}
              onPress={() => setForm({ ...form, frequency: f.id })}
            />
          ))}
        </View>

        {form.frequency !== 'once' && (
          <Text variant="caption" tone="muted" style={{ marginTop: -space.lg, marginBottom: space.xl }}>{t('repeatHint')}</Text>
        )}

        <Button label={t('save')} onPress={handleSave} loading={saving} icon="check" />

        {isEditing && (
          <Button label={t('deleteTask')} onPress={handleDelete} variant="danger" size="md" icon="trash" style={{ marginTop: space.lg }} />
        )}
        <Button label={t('cancel')} onPress={() => navigation.goBack()} variant="ghost" style={{ marginTop: space.sm }} />
    </Sheet>
  );
}
