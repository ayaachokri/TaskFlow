import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { localize } from '../utils/messages';
import { useTranslation } from '../hooks/useTranslation';
import { AppStackParamList } from '../navigation/types';
import { RewardFormData } from '../types/reward';
import { createReward, updateReward, deleteReward, subscribeToRewards } from '../services/rewardService';
import { validateRewardForm, RewardFormErrors } from '../utils/validation';
import { Button, Input, Sheet, space } from '../design';

type Props = NativeStackScreenProps<AppStackParamList, 'AddEditReward'>;

export default function AddEditRewardScreen({ route, navigation }: Props) {
  const { palette } = useTheme();
  const { user } = useAuth();
  const { t } = useTranslation();
  const rewardId = route.params?.rewardId;
  const isEditing = !!rewardId;

  const [form, setForm] = useState<RewardFormData>({ title: '', description: '', cost: 50 });
  const [costText, setCostText] = useState('50');
  const [errors, setErrors] = useState<RewardFormErrors>({});
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEditing || !user) return;
    const unsubscribe = subscribeToRewards(
      user.uid,
      (rewards) => {
        const existing = rewards.find((r) => r.id === rewardId);
        if (existing) {
          setForm({ title: existing.title, description: existing.description, cost: existing.cost });
          setCostText(String(existing.cost));
        }
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsubscribe;
  }, [isEditing, rewardId, user]);

  async function handleSave() {
    const validationErrors = validateRewardForm(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;
    if (!user) return;

    setSaving(true);
    const result = isEditing ? await updateReward(rewardId!, form) : await createReward(user.uid, form);
    setSaving(false);

    if (result.error) {
      Alert.alert(t('error'), localize(result.error, t));
      return;
    }
    navigation.goBack();
  }

  function handleDelete() {
    if (!rewardId) return;
    Alert.alert(t('deleteRewardQ'), t('cannotUndo'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: async () => {
          const { error } = await deleteReward(rewardId);
          if (error) Alert.alert(t('error'), localize(error, t));
          else navigation.goBack();
        },
      },
    ]);
  }

  const title = isEditing ? t('editReward') : t('newReward');

  if (loading) {
    return (
      <Sheet title={title} onClose={() => navigation.goBack()} closeLabel={t('close')}>
        <ActivityIndicator color={palette.primary} style={{ marginVertical: space.xxl }} />
      </Sheet>
    );
  }

  return (
    <Sheet title={title} onClose={() => navigation.goBack()} closeLabel={t('close')}>
        <Input
          label={t('title')}
          placeholder={t('rewardTitlePlaceholder')}
          value={form.title}
          onChangeText={(v) => setForm({ ...form, title: v })}
          error={errors.title ? t('titleRequired') : undefined}
          containerStyle={{ marginBottom: space.xl }}
        />
        <Input
          label={t('description')}
          placeholder={t('descriptionPlaceholder')}
          value={form.description}
          onChangeText={(v) => setForm({ ...form, description: v })}
          multiline
          containerStyle={{ marginBottom: space.xl }}
        />
        <Input
          label={t('cost')}
          placeholder="50"
          keyboardType="number-pad"
          value={costText}
          onChangeText={(text) => {
            setCostText(text);
            const parsed = parseInt(text, 10);
            setForm({ ...form, cost: Number.isNaN(parsed) ? 0 : parsed });
          }}
          error={errors.cost ? t('costInvalid') : undefined}
          containerStyle={{ marginBottom: space.xxl }}
        />

        <Button label={t('save')} onPress={handleSave} loading={saving} icon="check" />
        {isEditing && <Button label={t('deleteReward')} onPress={handleDelete} variant="danger" size="md" icon="trash" style={{ marginTop: space.lg }} />}
        <Button label={t('cancel')} onPress={() => navigation.goBack()} variant="ghost" style={{ marginTop: space.sm }} />
    </Sheet>
  );
}
