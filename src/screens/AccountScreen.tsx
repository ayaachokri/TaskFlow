import React from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useTasks } from '../hooks/useTasks';
import { useRewards } from '../hooks/useRewards';
import { useTranslation } from '../hooks/useTranslation';
import { RootStackParamList } from '../navigation/types';
import { POINTS_PER_TASK } from '../constants/points';
import { getAchievements } from '../utils/achievements';
import { getCurrentStreak, getLongestStreak, getTotalCompleted } from '../utils/stats';
import { Card, Icon, IconName, ProgressBar, Screen, Sticker, Text, space } from '../design';

function LinkRow({ icon, label, detail, onPress, color }: { icon: IconName; label: string; detail?: string; onPress: () => void; color: string }) {
  const { palette } = useTheme();
  return (
    <Card onPress={onPress} accessibilityLabel={label} padding={space.md} style={{ marginBottom: space.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
        <Sticker fill={color} borderRadius={14} offset={2} faceStyle={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={icon} size={22} color={palette.onSticker} />
        </Sticker>
        <View style={{ flex: 1 }}>
          <Text variant="bodyBold">{label}</Text>
          {!!detail && <Text variant="caption" tone="muted">{detail}</Text>}
        </View>
        <Icon name="chevronRight" size={20} color={palette.textSecondary} />
      </View>
    </Card>
  );
}
import GardenPreview from '../components/GardenPreview';

export default function AccountScreen() {
  const { palette } = useTheme();
  const { user } = useAuth();
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { history: tasks } = useTasks();
  const { rewards } = useRewards();

  const totalCompleted = getTotalCompleted(tasks);
  const streak = getCurrentStreak(tasks);
  const best = getLongestStreak(tasks);
  const rewardsRedeemed = rewards.filter((r) => r.redeemed).length;
  const earnedPoints = totalCompleted * POINTS_PER_TASK;
  const level = 1 + Math.floor(earnedPoints / 100);
  const pointsIntoLevel = earnedPoints % 100;
  const achievements = getAchievements(totalCompleted, best, rewardsRedeemed);
  const unlocked = achievements.filter((a) => a.unlocked).length;

  const name = user?.displayName || user?.email?.split('@')[0] || '';
  const initial = (name[0] ?? '?').toUpperCase();

  // "Your story": built from real numbers, same idea as before.
  const story =
    totalCompleted === 0
      ? [t('storyNone')]
      : [
          t('storyDone').replace('{n}', String(totalCompleted)),
          best > 0 ? t('storyStreak').replace('{n}', String(best)) : null,
          rewardsRedeemed > 0 ? t('storyRewards').replace('{n}', String(rewardsRedeemed)) : t('storyNoRewards'),
        ].filter(Boolean) as string[];

  return (
    <Screen tabbed title={t('me')}>
      <Card tone="lilac" padding={space.xl} style={{ marginBottom: space.xl }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.lg }}>
          <Sticker fill={palette.card} borderRadius={36} offset={3} faceStyle={{ width: 72, height: 72, alignItems: 'center', justifyContent: 'center' }}>
            <Text variant="h1">{initial}</Text>
          </Sticker>
          <View style={{ flex: 1 }}>
            <Text variant="h2" tone="onSticker" numberOfLines={1}>{name}</Text>
            {!!user?.email && <Text variant="small" tone="onSticker" numberOfLines={1}>{user.email}</Text>}
          </View>
        </View>
        <View style={{ marginTop: space.xl }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: space.xs }}>
            <Text variant="bodyBold" tone="onSticker">{t('level')} {level}</Text>
            <Text variant="caption" tone="onSticker">{t('levelProgress').replace('{n}', String(pointsIntoLevel))}</Text>
          </View>
          <ProgressBar value={pointsIntoLevel / 100} color={palette.sun} />
        </View>
      </Card>

      <View style={{ flexDirection: 'row', gap: space.md, marginBottom: space.xl }}>
        {[
          { v: totalCompleted, l: t('completedLabel'), c: palette.mint },
          { v: streak, l: t('currentStreak'), c: palette.sun },
          { v: earnedPoints, l: t('pts'), c: palette.sky },
        ].map((s) => (
          <Card key={s.l} style={{ flex: 1 }} padding={space.md}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: s.c, borderWidth: 2, borderColor: palette.ink, marginBottom: space.xs }} />
            <Text variant="h1">{s.v}</Text>
            <Text variant="caption" tone="muted">{s.l}</Text>
          </Card>
        ))}
      </View>

      <GardenPreview tasks={tasks} />
      <LinkRow icon="chart" label={t('statistics')} onPress={() => navigation.navigate('Statistics')} color={palette.sky} />
      <LinkRow icon="gift" label={t('stamps')} detail={t('stampsSummary').replace('{n}', String(unlocked)).replace('{m}', String(achievements.length))} onPress={() => navigation.navigate('Rewards')} color={palette.lilac} />
      <LinkRow icon="sliders" label={t('settings')} onPress={() => navigation.navigate('Settings')} color={palette.sun} />

      <Text variant="h2" style={{ marginTop: space.lg, marginBottom: space.md }}>{t('yourStory')}</Text>
      <Card>
        {story.map((line, i) => (
          <Text key={i} tone={i === 0 ? 'text' : 'muted'} style={{ marginTop: i === 0 ? 0 : space.sm }}>{line}</Text>
        ))}
      </Card>
    </Screen>
  );
}
