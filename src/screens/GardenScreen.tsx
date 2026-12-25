import React, { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';
import { useReduceMotion } from '../hooks/useReduceMotion';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../hooks/useSettings';
import { useTasks } from '../hooks/useTasks';
import { useTranslation } from '../hooks/useTranslation';
import { updateSettings } from '../services/settingsService';
import { getLongestStreak, getTotalCompleted } from '../utils/stats';
import { PLANTS, STAGES, stageFor, unlocked, seasonOf } from '../utils/garden';
import PixelArt from '../components/PixelArt';
import { Card, Chip, ProgressBar, Screen, Text } from '../design';
import { space } from '../design/tokens';

export default function GardenScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'Garden'>) {
  const { user } = useAuth();
  const { settings } = useSettings();
  const { history } = useTasks();
  const { t } = useTranslation();
  const points = getTotalCompleted(history);
  const best = getLongestStreak(history);
  const stage = stageFor(points);
  const reduce = useReduceMotion();
  const grow = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (reduce) return grow.setValue(1);
    grow.setValue(0.6);
    Animated.spring(grow, { toValue: 1, friction: 5, useNativeDriver: true }).start();
  }, [stage, reduce, grow]);
  const seasonal = settings.gardenSeasonal !== false;
  const next = STAGES[stage + 1];
  const planted = settings.gardenItems ?? [];
  const onHome = settings.gardenOnHome !== false;
  const save = (change: { gardenItems?: string[]; gardenOnHome?: boolean; gardenSeasonal?: boolean }) => user && updateSettings(user.uid, change);

  return (
    <Screen title={t('garden')} onBack={() => navigation.goBack()} backLabel={t('back')}>
      <Card style={{ marginBottom: space.xl }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'center', gap: space.md, marginBottom: space.lg }}>
          <Animated.View style={{ transform: [{ scale: grow }] }}>
            <PixelArt name={`stage${stage}`} pixel={10} />
          </Animated.View>
          {seasonal && <PixelArt name={seasonOf(new Date())} pixel={5} />}
          {PLANTS.filter((p) => planted.includes(p.id) && unlocked(p.id, points, best)).map((p) => (
            <PixelArt key={p.id} name={p.id} pixel={6} />
          ))}
        </View>
        <Text variant="h3">{t(`stage${stage}` as 'stage0')}</Text>
        <Text variant="small" tone="muted" style={{ marginBottom: space.sm }}>
          {t('growthPoints')}: {points}{next !== undefined ? ` / ${next}` : ''}
        </Text>
        <ProgressBar value={next === undefined ? 1 : points / next} />
      </Card>

      {PLANTS.map((p) => {
        const open = unlocked(p.id, points, best);
        const on = planted.includes(p.id);
        return (
          <Card key={p.id} padding={space.md} style={{ marginBottom: space.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
              <View style={{ opacity: open ? 1 : 0.25 }}><PixelArt name={p.id} /></View>
              <View style={{ flex: 1 }}>
                <Text variant="bodyBold">{t(p.id)}</Text>
                <Text variant="caption" tone="muted">
                  {t(p.need === 'points' ? 'needPoints' : 'needStreak').replace('{n}', String(p.target))}
                </Text>
              </View>
              {open && (
                <Chip label={t(on ? 'removePlant' : 'plantIt')} selected={on} onPress={() => save({ gardenItems: on ? planted.filter((x) => x !== p.id) : [...planted, p.id] })} />
              )}
            </View>
          </Card>
        );
      })}

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
        <Chip label={t('gardenOnHome')} selected={onHome} onPress={() => save({ gardenOnHome: !onHome })} />
        <Chip label={t('seasonal')} selected={seasonal} onPress={() => save({ gardenSeasonal: !seasonal })} />
      </View>
    </Screen>
  );
}
