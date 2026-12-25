import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useTheme } from '../context/ThemeContext';
import { useTasks } from '../hooks/useTasks';
import { useTranslation } from '../hooks/useTranslation';
import { useTaskActions } from '../hooks/useTaskActions';
import { Task } from '../types/task';
import { addDays, addMonths, dayDiff, dayKey, localeFor, monthGrid, startOfDay, startOfWeek } from '../utils/dates';
import { completionsByDay, countOn, getCompletedThisMonth } from '../utils/stats';
import TaskCard from '../components/TaskCard';
import { dueForDay, overdueTasks } from '../utils/plan';
import { Chip, EmptyState, IconButton, ProgressBar, Screen, Skeleton, Sticker, Text, mix, readableOn, space } from '../design';

type Mode = 'day' | 'week' | 'month';
const STRIP_ITEM = 64;
const STRIP_GAP = 8;

function dueOn(tasks: Task[], day: Date): Task[] {
  const key = dayKey(day);
  return tasks
    .filter((t) => t.dueDate && dayKey(new Date(t.dueDate)) === key)
    .sort((a, b) => Number(a.completed) - Number(b.completed) || new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime());
}

export default function PlanScreen() {
  const { palette } = useTheme();
  const { t, language } = useTranslation();
  const { tasks, history, loading } = useTasks();
  const { handleToggle, handlePress, handleDelete } = useTaskActions();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [mode, setMode] = useState<Mode>('day');
  const [selected, setSelected] = useState<Date>(startOfDay(new Date()));
  const locale = localeFor(language);
  const today = startOfDay(new Date());
  const doneByDay = useMemo(() => completionsByDay(history), [history]);

  const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString(locale, o);
  const jumpTo = (d: Date) => { setSelected(startOfDay(d)); setMode('day'); };

  // ---------- DAY ----------
  const stripScroll = useRef<ScrollView>(null);
  const selMs = selected.getTime();
  const stripStart = selMs < today.getTime() ? addDays(selected, -3) : addDays(today, -7);
  const lastDefault = addDays(today, 21);
  const stripEnd = selMs > lastDefault.getTime() ? addDays(selected, 3) : lastDefault;
  const stripDays: Date[] = [];
  for (let d = stripStart; d.getTime() <= stripEnd.getTime(); d = addDays(d, 1)) stripDays.push(d);

  useEffect(() => {
    if (mode !== 'day') return;
    const idx = dayDiff(selected, stripStart);
    const id = setTimeout(() => stripScroll.current?.scrollTo({ x: Math.max(0, idx * (STRIP_ITEM + STRIP_GAP) - 110), animated: true }), 60);
    return () => clearTimeout(id);
  }, [mode, selected.getTime()]); // eslint-disable-line react-hooks/exhaustive-deps

  const renderTasks = (list: Task[]) =>
    list.map((task) => <TaskCard key={task.id} task={task} onToggle={handleToggle} onPress={handlePress} onDelete={handleDelete} />);

  const dayView = () => {
    const list = dueOn(tasks, selected);
    const done = list.filter((x) => x.completed).length;
    const overdue = dayKey(selected) === dayKey(today) ? overdueTasks(tasks) : [];
    return (
      <View>
        <ScrollView ref={stripScroll} horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -space.xl }} contentContainerStyle={{ paddingHorizontal: space.xl, paddingBottom: space.sm, gap: STRIP_GAP }}>
          {stripDays.map((d) => {
            const isSel = dayKey(d) === dayKey(selected);
            const dayTasks = dueOn(tasks, d);
            const open = dayTasks.filter((x) => !x.completed).length;
            const allDone = dayTasks.length > 0 && open === 0;
            const fill = isSel ? palette.primary : palette.card;
            const fg = isSel ? palette.onPrimary : palette.text;
            return (
              <Sticker
                key={dayKey(d)}
                fill={fill}
                borderRadius={18}
                offset={isSel ? 4 : 2}
                onPress={() => setSelected(d)}
                accessibilityLabel={fmt(d, { weekday: 'long', month: 'long', day: 'numeric' })}
                accessibilityState={{ selected: isSel }}
                faceStyle={{ width: STRIP_ITEM - 4, paddingVertical: space.sm, alignItems: 'center', gap: 2 }}
              >
                <Text variant="caption" color={fg}>{fmt(d, { weekday: 'short' })}</Text>
                <Text variant="h2" color={fg}>{d.getDate()}</Text>
                <View style={{ height: 8, width: 8, borderRadius: 4, backgroundColor: dayTasks.length === 0 ? 'transparent' : allDone ? palette.mint : fg, borderWidth: dayTasks.length === 0 ? 0 : 1.5, borderColor: palette.ink }} />
              </Sticker>
            );
          })}
        </ScrollView>

        <View style={{ marginTop: space.xl, marginBottom: space.lg }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space.sm }}>
            <Text variant="h2" style={{ flex: 1 }}>{fmt(selected, { weekday: 'long', month: 'long', day: 'numeric' })}</Text>
            {dayKey(selected) !== dayKey(today) && <Chip label={t('today')} onPress={() => setSelected(today)} />}
          </View>
          {list.length > 0 && (
            <>
              <ProgressBar value={done / list.length} color={palette.mint} />
              <Text variant="caption" tone="muted" style={{ marginTop: space.xs }}>{t('doneOfTotal').replace('{done}', String(done)).replace('{total}', String(list.length))}</Text>
            </>
          )}
        </View>

        {overdue.length > 0 && (
          <View style={{ marginBottom: space.lg }}>
            <Text variant="label" tone="muted" style={{ marginBottom: space.md }}>{t('overdue')} · {overdue.length}</Text>
            {renderTasks(overdue)}
          </View>
        )}
        {(list.length > 0 || overdue.length > 0) && selected >= today && (
          <View style={{ flexDirection: 'row', marginBottom: space.md }}>
            <Chip label={`+ ${t('addTask')}`} onPress={() => navigation.navigate('AddEditTask', { dueDate: dueForDay(selected) })} />
          </View>
        )}

        {loading ? <Skeleton /> : list.length === 0 && overdue.length === 0 ? (
          <EmptyState icon="calendar" title={t('planNothingDay')} body={t('planNothingDayBody')} actionLabel={t('addTask')} onAction={() => navigation.navigate('AddEditTask', selected >= today ? { dueDate: dueForDay(selected) } : undefined)} color={palette.sky} />
        ) : renderTasks(list)}
      </View>
    );
  };

  // ---------- WEEK ----------
  const weekView = () => {
    const start = startOfWeek(selected, language);
    const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
    const end = days[6];
    const weekTasks = days.flatMap((d) => dueOn(tasks, d));
    return (
      <View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: space.lg }}>
          <IconButton icon="chevronLeft" label={t('previous')} onPress={() => setSelected(addDays(selected, -7))} />
          <Text variant="h3">{fmt(start, { month: 'short', day: 'numeric' })} – {fmt(end, { month: 'short', day: 'numeric' })}</Text>
          <IconButton icon="chevronRight" label={t('next')} onPress={() => setSelected(addDays(selected, 7))} />
        </View>

        {weekTasks.length > 0 && (
          <Text variant="caption" tone="muted" style={{ marginBottom: space.md }}>{t('doneOfTotal').replace('{done}', String(weekTasks.filter((x) => x.completed).length)).replace('{total}', String(weekTasks.length))}</Text>
        )}

        <View style={{ flexDirection: 'row', gap: 4, marginBottom: space.xl }}>
          {days.map((d) => {
            const list = dueOn(tasks, d);
            const done = list.filter((x) => x.completed).length;
            const isToday = dayKey(d) === dayKey(today);
            return (
              <Sticker
                key={dayKey(d)}
                fill={isToday ? palette.primary : palette.card}
                borderRadius={14}
                offset={2}
                onPress={() => jumpTo(d)}
                accessibilityLabel={`${fmt(d, { weekday: 'long', month: 'long', day: 'numeric' })}, ${done}/${list.length}`}
                style={{ flex: 1 }}
                faceStyle={{ alignItems: 'center', paddingVertical: space.sm, gap: 2, minHeight: 84 }}
              >
                <Text variant="caption" color={isToday ? palette.onPrimary : palette.textSecondary}>{fmt(d, { weekday: 'narrow' })}</Text>
                <Text variant="h3" color={isToday ? palette.onPrimary : palette.text}>{d.getDate()}</Text>
                <Text variant="caption" color={isToday ? palette.onPrimary : palette.textSecondary}>{list.length ? `${done}/${list.length}` : '·'}</Text>
              </Sticker>
            );
          })}
        </View>

        {loading ? <Skeleton /> : days.every((d) => dueOn(tasks, d).length === 0) ? (
          <EmptyState icon="calendar" title={t('planNothingDay')} body={t('planNothingDayBody')} color={palette.sky} />
        ) : days.map((d) => {
          const list = dueOn(tasks, d);
          if (list.length === 0) return null;
          return (
            <View key={dayKey(d)} style={{ marginBottom: space.md }}>
              <Text variant="label" tone="muted" style={{ marginBottom: space.md }}>{fmt(d, { weekday: 'long', month: 'short', day: 'numeric' })}</Text>
              {renderTasks(list)}
            </View>
          );
        })}
      </View>
    );
  };

  // ---------- MONTH ----------
  const monthView = () => {
    const anchor = new Date(selected.getFullYear(), selected.getMonth(), 1);
    const rows = monthGrid(anchor, language);
    const weekHead = Array.from({ length: 7 }, (_, i) => fmt(addDays(startOfWeek(today, language), i), { weekday: 'narrow' }));
    const cellFill = (n: number) => mix(palette.card, palette.mint, Math.min(1, n / 4) * 0.95);
    return (
      <View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: space.lg }}>
          <IconButton icon="chevronLeft" label={t('previous')} onPress={() => setSelected(addMonths(anchor, -1))} />
          <Text variant="h2">{fmt(anchor, { month: 'long', year: 'numeric' })}</Text>
          <IconButton icon="chevronRight" label={t('next')} onPress={() => setSelected(addMonths(anchor, 1))} />
        </View>

        <View style={{ flexDirection: 'row', marginBottom: space.sm }}>
          {weekHead.map((h, i) => <Text key={i} variant="caption" tone="muted" style={{ flex: 1, textAlign: 'center' }}>{h}</Text>)}
        </View>

        {rows.map((row, ri) => (
          <View key={ri} style={{ flexDirection: 'row', gap: 4, marginBottom: 4 }}>
            {row.map((d, ci) => {
              if (!d) return <View key={ci} style={{ flex: 1, aspectRatio: 1 }} />;
              const n = countOn(doneByDay, d);
              const open = dueOn(tasks, d).filter((x) => !x.completed).length;
              const isToday = dayKey(d) === dayKey(today);
              const bg = cellFill(n);
              return (
                <Pressable
                  key={ci}
                  onPress={() => jumpTo(d)}
                  accessibilityRole="button"
                  accessibilityLabel={`${fmt(d, { weekday: 'long', month: 'long', day: 'numeric' })}, ${n} ${t('tasksDone')}`}
                  style={{ flex: 1, aspectRatio: 1, borderRadius: 10, borderWidth: isToday ? 3 : 1.5, borderColor: isToday ? palette.primary : palette.ink, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}
                >
                  <Text variant="small" color={readableOn(bg)} style={{ fontFamily: 'DMSans_700Bold' }}>{d.getDate()}</Text>
                  {open > 0 && <View style={{ position: 'absolute', bottom: 4, width: 6, height: 6, borderRadius: 3, backgroundColor: palette.coral, borderWidth: 1, borderColor: palette.ink }} />}
                </Pressable>
              );
            })}
          </View>
        ))}

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: space.lg }}>
          <Text variant="caption" tone="muted">{t('less')}</Text>
          {[0, 1, 2, 4].map((n) => <View key={n} style={{ width: 18, height: 18, borderRadius: 5, borderWidth: 1.5, borderColor: palette.ink, backgroundColor: cellFill(n) }} />)}
          <Text variant="caption" tone="muted">{t('more')}</Text>
          <View style={{ flex: 1 }} />
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: palette.coral, borderWidth: 1, borderColor: palette.ink }} />
          <Text variant="caption" tone="muted">{t('filterUpcoming')}</Text>
        </View>
        <Text variant="bodyBold" style={{ marginTop: space.lg }}>{t('completedThisMonth').replace('{n}', String(getCompletedThisMonth(history, anchor)))}</Text>
      </View>
    );
  };

  return (
    <Screen tabbed title={t('plan')}>
      <View style={{ flexDirection: 'row', gap: space.sm, marginBottom: space.xl }}>
        <Chip label={t('planDay')} selected={mode === 'day'} onPress={() => setMode('day')} />
        <Chip label={t('planWeek')} selected={mode === 'week'} onPress={() => setMode('week')} />
        <Chip label={t('planMonth')} selected={mode === 'month'} onPress={() => setMode('month')} />
      </View>
      {mode === 'day' ? dayView() : mode === 'week' ? weekView() : monthView()}
    </Screen>
  );
}
