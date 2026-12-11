import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useTranslation } from '../hooks/useTranslation';
import { Reward } from '../types/reward';
import { Button, Card, Icon, ProgressBar, Sticker, Text, space } from '../design';

interface Props {
  reward: Reward;
  availablePoints: number;
  onPress: (reward: Reward) => void;
  onRedeem: (reward: Reward) => void;
}

export default function RewardCard({ reward, availablePoints, onPress, onRedeem }: Props) {
  const { palette } = useTheme();
  const { t } = useTranslation();
  const canRedeem = !reward.redeemed && reward.cost <= availablePoints;
  const missing = Math.max(0, reward.cost - availablePoints);

  return (
    <View style={{ marginBottom: space.md, opacity: reward.redeemed ? 0.7 : 1 }}>
      <Card onPress={() => onPress(reward)} accessibilityLabel={reward.title}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space.md }}>
          <View style={{ flex: 1 }}>
            <Text variant="h3" style={{ textDecorationLine: reward.redeemed ? 'line-through' : 'none' }}>{reward.title}</Text>
            {!!reward.description && <Text variant="small" tone="muted" style={{ marginTop: 2 }}>{reward.description}</Text>}
          </View>
          <Sticker
            fill={palette.sun}
            borderRadius={999}
            offset={2}
            faceStyle={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: space.md, paddingVertical: 4 }}
          >
            <Icon name="star" size={14} color={palette.onSticker} filled />
            <Text variant="caption" tone="onSticker" style={{ fontFamily: 'DMSans_700Bold' }}>{reward.cost}</Text>
          </Sticker>
        </View>

        {reward.redeemed ? (
          <View style={{ marginTop: space.md, flexDirection: 'row' }}>
            <View style={{ transform: [{ rotate: '-4deg' }] }}>
              <Sticker fill={palette.mint} borderRadius={8} offset={2} faceStyle={{ paddingHorizontal: space.md, paddingVertical: 4, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Icon name="check" size={14} color={palette.onSticker} strokeWidth={3} />
                <Text variant="label" tone="onSticker">{t('redeemed')}</Text>
              </Sticker>
            </View>
          </View>
        ) : (
          <View style={{ marginTop: space.md }}>
            <ProgressBar value={reward.cost > 0 ? availablePoints / reward.cost : 1} color={canRedeem ? palette.mint : palette.primary} />
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: space.sm }}>
              <Text variant="caption" tone="muted">{canRedeem ? t('redeem') + ' ✓' : t('ptsToGo').replace('{n}', String(missing))}</Text>
              {canRedeem && <Button label={t('redeem')} onPress={() => onRedeem(reward)} size="md" icon="gift" />}
            </View>
          </View>
        )}
      </Card>
    </View>
  );
}
