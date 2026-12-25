import React from 'react';
import { Alert, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../context/ThemeContext';
import { useTasks } from '../hooks/useTasks';
import { useRewards } from '../hooks/useRewards';
import { localize } from '../utils/messages';
import { useTranslation } from '../hooks/useTranslation';
import { redeemReward } from '../services/rewardService';
import { Reward } from '../types/reward';
import { RootStackParamList } from '../navigation/types';
import { POINTS_PER_TASK } from '../constants/points';
import { getAchievements } from '../utils/achievements';
import { effects } from '../services/effects';
import { getLongestStreak } from '../utils/stats';
import RewardCard from '../components/RewardCard';
import Stamp from '../components/Stamp';
import { Card, EmptyState, Icon, IconButton, ProgressBar, Screen, Skeleton, Text, space } from '../design';

export default function RewardsScreen() {
  const { palette } = useTheme();
  const { t, language } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { history: tasks, loading: tasksLoading } = useTasks();
  const { rewards, loading: rewardsLoading, error } = useRewards();

  // Same rules as before: points are earned per completed task and spent on redeemed rewards.
  const totalCompleted = tasks.filter((x) => x.completed).length;
  const earnedPoints = totalCompleted * POINTS_PER_TASK;
  const spentPoints = rewards.filter((r) => r.redeemed).reduce((sum, r) => sum + r.cost, 0);
  const availablePoints = earnedPoints - spentPoints;
  const level = 1 + Math.floor(earnedPoints / 100);
  const pointsIntoLevel = earnedPoints % 100;
  const loading = tasksLoading || rewardsLoading;

  const achievements = getAchievements(totalCompleted, getLongestStreak(tasks), rewards.filter((r) => r.redeemed).length);
  const unlocked = achievements.filter((a) => a.unlocked).length;

  const recent = tasks
    .filter((x) => x.completed)
    .map((x) => ({ id: x.id, title: x.title, at: new Date(x.completedAt ?? x.updatedAt) }))
    .sort((a, b) => b.at.getTime() - a.at.getTime())
    .slice(0, 10);

  async function handleRedeem(reward: Reward) {
    if (reward.cost > availablePoints) return;
    Alert.alert(t('redeemQ'), t('redeemBody').replace('{cost}', String(reward.cost)).replace('{title}', reward.title), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('redeem'),
        onPress: async () => {
          const { error: redeemError } = await redeemReward(reward.id);
          if (redeemError) Alert.alert(t('error'), localize(redeemError, t));
          else effects.complete();
        },
      },
    ]);
  }

  const ordered = [...rewards].sort((a, b) => Number(a.redeemed) - Number(b.redeemed) || a.cost - b.cost);

  return (
    <Screen tabbed title={t('rewards')} right={<IconButton icon="plus" label={t('newReward')} onPress={() => navigation.navigate('AddEditReward')} fill={palette.primary} iconColor={palette.onPrimary} />}>
      <Card tone="sun" padding={space.xl} style={{ marginBottom: space.xxl }}>
        <Text variant="label" tone="onSticker">{t('availablePoints')}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, marginVertical: space.xs }}>
          <Icon name="star" size={36} color={palette.onSticker} filled />
          <Text variant="display" tone="onSticker">{loading ? '–' : availablePoints}</Text>
        </View>
        <Text variant="small" tone="onSticker">{t('ptsPerTask').replace('{n}', String(POINTS_PER_TASK))}</Text>
        <View style={{ marginTop: space.lg }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: space.xs }}>
            <Text variant="caption" tone="onSticker" style={{ fontFamily: 'DMSans_700Bold' }}>{t('level')} {level}</Text>
            <Text variant="caption" tone="onSticker">{t('levelProgress').replace('{n}', String(pointsIntoLevel))}</Text>
          </View>
          <ProgressBar value={pointsIntoLevel / 100} color={palette.coral} />
        </View>
      </Card>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: space.lg }}>
        <Text variant="h2">{t('stamps')}</Text>
        <Text variant="caption" tone="muted">{t('stampsUnlocked').replace('{n}', String(unlocked)).replace('{m}', String(achievements.length))}</Text>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: space.lg }}>
        {achievements.map((a, i) => <Stamp key={a.id} achievement={a} index={i} />)}
      </View>

      <Text variant="h2" style={{ marginBottom: space.lg }}>{t('wishlist')}</Text>
      {loading ? (
        <View style={{ gap: space.md }}><Skeleton height={110} /><Skeleton height={110} /></View>
      ) : error ? (
        <Card tone="coral"><Text tone="onSticker">{error}</Text></Card>
      ) : ordered.length === 0 ? (
        <EmptyState icon="gift" title={t('rewardsEmptyTitle')} body={t('rewardsEmptyBody')} actionLabel={t('newReward')} onAction={() => navigation.navigate('AddEditReward')} color={palette.lilac} />
      ) : (
        ordered.map((r) => (
          <RewardCard key={r.id} reward={r} availablePoints={availablePoints} onPress={(x) => navigation.navigate('AddEditReward', { rewardId: x.id })} onRedeem={handleRedeem} />
        ))
      )}

      {recent.length > 0 && (
        <View style={{ marginTop: space.xl }}>
          <Text variant="h2" style={{ marginBottom: space.md }}>{t('pointsHistory')}</Text>
          {recent.map((x) => (
            <View key={x.id} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.md, paddingVertical: space.sm }}>
              <View style={{ flex: 1 }}>
                <Text>{x.title}</Text>
                <Text variant="caption" tone="muted">{x.at.toLocaleDateString(language)}</Text>
              </View>
              <Text style={{ fontFamily: 'DMSans_700Bold' }}>+{POINTS_PER_TASK}</Text>
            </View>
          ))}
        </View>
      )}
    </Screen>
  );
}
