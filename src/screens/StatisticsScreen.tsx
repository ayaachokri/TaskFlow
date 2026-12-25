import React from 'react';
import { View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '../context/ThemeContext';
import { useTasks } from '../hooks/useTasks';
import { useTranslation } from '../hooks/useTranslation';
import { AppStackParamList } from '../navigation/types';
import { TranslationKey } from '../constants/translations';
import { localeFor } from '../utils/dates';
import {
  getCompletionRate, getCurrentStreak, getLongestStreak, getTotalCompleted, getPriorityBreakdown,
  getDailyCounts, getWeeklyTotals, getCompletedThisMonth, completionDate,
} from '../utils/stats';
import { BarChart, StackedBar } from '../components/charts';
import { useRewards } from '../hooks/useRewards';
import { getAchievements } from '../utils/achievements';
import { weekStreak } from '../utils/streaks';
import { startOfWeek } from '../utils/dates';
import { Card, EmptyState, Icon, ProgressBar, ProgressRing, Screen, Skeleton, Text, space } from '../design';

type Props = NativeStackScreenProps<AppStackParamList, 'Statistics'>;

const PRIO_LABEL: Record<string, TranslationKey> = { high: 'prioHigh', medium: 'prioMedium', low: 'prioLow' };

export default function StatisticsScreen({ navigation }: Props) {
  const { palette } = useTheme();
  const { t, language } = useTranslation();
  const { history: tasks, loading } = useTasks();
  const locale = localeFor(language);
  const { rewards } = useRewards();

  const back = { onBack: () => navigation.goBack(), backLabel: t('back') };

  if (loading) {
    return <Screen title={t('statistics')} {...back}><View style={{ gap: space.lg }}><Skeleton height={150} /><Skeleton height={200} /></View></Screen>;
  }
  if (tasks.length === 0) {
    return <Screen title={t('statistics')} {...back}><EmptyState icon="chart" title={t('emptyTitle')} body={t('statsEmpty')} color={palette.sky} /></Screen>;
  }

  const rate = getCompletionRate(tasks);
  const total = getTotalCompleted(tasks);
  const streak = getCurrentStreak(tasks);
  const best = getLongestStreak(tasks);

  const daily = getDailyCounts(tasks, 7);
  const weekly = getWeeklyTotals(tasks, 4);
  const thisWeek = weekly[3].count;
  const delta = thisWeek - weekly[2].count;
  const trend = delta > 0 ? t('trendUp').replace('{n}', String(delta)) : delta < 0 ? t('trendDown').replace('{n}', String(delta)) : t('trendSame');

  const priority = getPriorityBreakdown(tasks);
  const done = tasks.map(completionDate).filter((d): d is Date => d !== null);
  const weekStart = startOfWeek(new Date(), language);
  const periods = [
    { label: t('today'), value: daily[6].count },
    { label: t('thisWeek'), value: done.filter((d) => d >= weekStart).length },
    { label: t('thisMonth'), value: getCompletedThisMonth(tasks) },
  ];
  const achievements = getAchievements(total, best, rewards.filter((r) => r.redeemed).length);
  const prioColor: Record<string, string> = { high: palette.coral, medium: palette.sun, low: palette.mint };

  return (
    <Screen title={t('statistics')} {...back}>
      {/* headline: completion ring + last 7 days */}
      <Card tone="primary" padding={space.xl} style={{ marginBottom: space.xl }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xl }}>
          <ProgressRing size={110} stroke={13} progress={rate / 100} color={palette.onPrimary} trackColor="rgba(255,255,255,0.25)">
            <Text variant="h1" tone="onPrimary">{rate}%</Text>
          </ProgressRing>
          <View style={{ flex: 1 }}>
            <Text variant="label" tone="onPrimary">{t('completionRate')}</Text>
            <Text variant="h2" tone="onPrimary" style={{ marginTop: space.xs }}>{total} {t('tasksDone')}</Text>
            <Text variant="small" tone="onPrimary" style={{ marginTop: space.xs }}>{trend}</Text>
          </View>
        </View>
      </Card>

      <Card style={{ marginBottom: space.xl }}>
        <View style={{ flexDirection: 'row' }}>
          {periods.map((p) => (
            <View key={p.label} style={{ flex: 1, alignItems: 'center' }}>
              <Text variant="h1">{p.value}</Text>
              <Text variant="caption" tone="muted">{p.label}</Text>
            </View>
          ))}
        </View>
        <Text variant="caption" tone="muted" style={{ textAlign: 'center', marginTop: space.md }}>{t('weekStreak').replace('{n}', String(weekStreak(done)))}</Text>
      </Card>

      <Card style={{ marginBottom: space.xl }}>
        <Text variant="h3" style={{ marginBottom: space.lg }}>{t('completedVsPending')}</Text>
        <StackedBar segments={[{ label: t('filterDone'), value: total, color: palette.mint }, { label: t('pending'), value: tasks.length - total, color: palette.coral }]} />
      </Card>

      <View style={{ flexDirection: 'row', gap: space.lg, marginBottom: space.xl }}>
        <Card tone="sun" style={{ flex: 1 }}>
          <Icon name="flame" size={22} color={palette.onSticker} filled />
          <Text variant="display" tone="onSticker" style={{ marginTop: space.xs }}>{streak}</Text>
          <Text variant="caption" tone="onSticker">{t('currentStreak')}</Text>
        </Card>
        <Card tone="lilac" style={{ flex: 1 }}>
          <Icon name="star" size={22} color={palette.onSticker} filled />
          <Text variant="display" tone="onSticker" style={{ marginTop: space.xs }}>{best}</Text>
          <Text variant="caption" tone="onSticker">{t('bestStreak')}</Text>
        </Card>
      </View>

      <Card style={{ marginBottom: space.xl }}>
        <Text variant="h3" style={{ marginBottom: space.md }}>{t('last7Days')}</Text>
        <BarChart data={daily.map((d) => ({ label: d.date.toLocaleDateString(locale, { weekday: 'short' }), value: d.count }))} />
      </Card>

      <Card style={{ marginBottom: space.xl }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: space.md }}>
          <Text variant="h3">{t('last4Weeks')}</Text>
          <Text variant="caption" tone="muted">{t('thisMonth')}: {getCompletedThisMonth(tasks)}</Text>
        </View>
        <BarChart height={150} data={weekly.map((w) => ({ label: w.start.toLocaleDateString(locale, { month: 'short', day: 'numeric' }), value: w.count }))} />
      </Card>

      <Card>
        <Text variant="h3" style={{ marginBottom: space.lg }}>{t('byPriority')}</Text>
        <StackedBar segments={priority.map((p) => ({ label: t(PRIO_LABEL[p.priority]), value: p.count, color: prioColor[p.priority] }))} />
      </Card>

      <Card style={{ marginTop: space.xl }}>
        <Text variant="h3" style={{ marginBottom: space.md }}>{t('stamps')}</Text>
        {achievements.map((a) => (
          <View key={a.id} style={{ marginBottom: space.md }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.md, marginBottom: space.xs }}>
              <Text variant="small" style={{ flex: 1 }}>{t(a.titleKey)}</Text>
              <Text variant="caption" tone="muted">{a.current}/{a.target}</Text>
            </View>
            <ProgressBar value={a.current / a.target} color={palette.mint} />
          </View>
        ))}
      </Card>
    </Screen>
  );
}
