import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { useTheme } from '../context/ThemeContext';
import { useTranslation } from '../hooks/useTranslation';
import { useReduceMotion } from '../hooks/useReduceMotion';
import { Task } from '../types/task';
import { TranslationKey } from '../constants/translations';
import { dayLabel, formatTime } from '../utils/dates';
import { BORDER, Icon, Text, radius, space } from '../design';

interface Props {
  task: Task;
  onToggle: (task: Task) => void;
  onPress: (task: Task) => void;
  onDelete: (task: Task) => void;
}

const FREQ_KEYS: Record<Task['frequency'], TranslationKey> = {
  once: 'freqOnce',
  daily: 'freqDaily',
  weekly: 'freqWeekly',
  monthly: 'freqMonthly',
};import { CATEGORIES } from '../constants/categories';
import { DENSITY } from '../design/appearance';

const PRIO_KEYS: Record<Task['priority'], TranslationKey> = {
  low: 'prioLow',
  medium: 'prioMedium',
  high: 'prioHigh',
};

export default function TaskCard({ task, onToggle, onPress, onDelete }: Props) {
  const { palette, appearance } = useTheme();
  const { t, language } = useTranslation();
  const reduce = useReduceMotion();

  // The "stamp": the checkbox fills and pops when the task is completed.
  const stamp = useRef(new Animated.Value(task.completed ? 1 : 0)).current;
  useEffect(() => {
    const target = task.completed ? 1 : 0;
    if (reduce) stamp.setValue(target);
    else Animated.spring(stamp, { toValue: target, friction: 5, tension: 160, useNativeDriver: true }).start();
  }, [task.completed, stamp, reduce]);
  const stampScale = stamp.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] });
  const stampOpacity = stamp.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' });

  const due = task.dueDate ? new Date(task.dueDate) : null;
  const isOverdue = !!due && !task.completed && due.getTime() < Date.now();
  const dueText = due
    ? `${dayLabel(due, language, { today: t('today'), tomorrow: t('dueTomorrow') })} · ${formatTime(due, language)}`
    : null;

  function renderRightAction(progress: Animated.AnimatedInterpolation<number>) {
    const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [24, 0] });
    return (
      <Pressable
        onPress={() => onDelete(task)}
        accessibilityRole="button"
        accessibilityLabel={t('delete')}
        style={{
          width: 84,
          marginBottom: 4,
          marginLeft: space.sm,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: palette.coral,
          borderRadius: radius.lg,
          borderWidth: BORDER,
          borderColor: palette.ink,
        }}
      >
        <Animated.View style={{ transform: [{ translateX }] }}>
          <Icon name="trash" size={22} color={palette.onSticker} />
        </Animated.View>
      </Pressable>
    );
  }

  return (
    <View style={{ borderBottomWidth: 1, borderBottomColor: palette.border }}>
      <Swipeable renderRightActions={renderRightAction} overshootRight={false}>
        <Pressable
          accessibilityRole="button"
          onPress={() => onPress(task)}
          accessibilityLabel={`${task.title}, ${t(PRIO_KEYS[task.priority])}${dueText ? `, ${dueText}` : ''}`}
          style={{ flexDirection: 'row', alignItems: 'stretch', backgroundColor: palette.background, opacity: task.completed ? 0.55 : 1 }}
        >
          {/* priority ribbon */}
          <View style={{ width: 4, marginVertical: space.md, borderRadius: 2, backgroundColor: palette.priority[task.priority] }} />

          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingVertical: space.md * DENSITY[appearance.density], paddingLeft: space.md, gap: space.md }}>
            <Pressable
              onPress={() => onToggle(task)}
              hitSlop={8}
              accessibilityRole="checkbox"
              accessibilityLabel={task.completed ? t('markDone') : task.title}
              accessibilityState={{ checked: task.completed }}
              style={{ width: 28, height: 28, borderTopLeftRadius: 14, borderBottomRightRadius: 14, borderTopRightRadius: 3, borderBottomLeftRadius: 3, borderWidth: 1.5, borderColor: palette.primary }}
            >
              <Animated.View
                style={{
                  position: 'absolute',
                  top: -BORDER,
                  left: -BORDER,
                  right: -BORDER,
                  bottom: -BORDER,
                  borderTopLeftRadius: 14, borderBottomRightRadius: 14, borderTopRightRadius: 3, borderBottomLeftRadius: 3,
                  backgroundColor: palette.mint,
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: stampOpacity,
                  transform: [{ scale: stampScale }],
                }}
              >
                <Icon name="check" size={18} color={palette.onSticker} strokeWidth={3} />
              </Animated.View>
            </Pressable>

            <View style={{ flex: 1 }}>
              <Text
                variant="bodyBold"
                numberOfLines={2}
                style={{ textDecorationLine: task.completed ? 'line-through' : 'none' }}
              >
                {task.title}
              </Text>

              <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: space.sm, marginTop: space.xs }}>
                {dueText && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Icon name="clock" size={14} color={isOverdue ? palette.ink : palette.textSecondary} />
                    <Text
                      variant="caption"
                      tone={isOverdue ? 'text' : 'muted'}
                      style={isOverdue ? { backgroundColor: palette.coral, color: palette.onSticker, paddingHorizontal: 6, borderRadius: 6, overflow: 'hidden' } : undefined}
                    >
                      {isOverdue ? `${t('overdue')} · ` : ''}{dueText}
                    </Text>
                  </View>
                )}
                {CATEGORIES.filter((c) => c.id === task.category).map((c) => (
                  <Text key={c.id} variant="caption" tone="muted"># {t(c.label)}</Text>
                ))}
                {task.frequency !== 'once' && (
                  <Text variant="caption" tone="muted">↻ {t(FREQ_KEYS[task.frequency])}</Text>
                )}
                {task.priority === 'high' && !task.completed && (
                  <Text variant="caption" tone="onSticker" style={{ backgroundColor: palette.coral, paddingHorizontal: 6, borderRadius: 6, overflow: 'hidden' }}>
                    {t('prioHigh')}
                  </Text>
                )}
              </View>
            </View>
          </View>
        </Pressable>
      </Swipeable>
    </View>
  );
}
