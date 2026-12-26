import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useTranslation } from '../hooks/useTranslation';
import { Task } from '../types/task';
import { getTotalCompleted } from '../utils/stats';
import { stageFor } from '../utils/garden';
import GardenScene from './GardenScene';
import { useSettings } from '../hooks/useSettings';
import { Card, Text } from '../design';
import { space } from '../design/tokens';

export default function GardenPreview({ tasks }: { tasks: Task[] }) {
  const { t } = useTranslation();
  const { settings } = useSettings();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const stage = stageFor(getTotalCompleted(tasks));
  return (
    <Card tone="soft" style={{ marginBottom: space.xl }} onPress={() => navigation.navigate('Garden')} accessibilityLabel={t('garden')}>
      <GardenScene stage={stage} planted={settings.gardenItems ?? []} />
      <Text variant="h3" style={{ marginTop: space.md }}>{t('garden')}</Text>
      <Text variant="small" tone="muted">{t(`stage${stage}` as 'stage0')}</Text>
    </Card>
  );
}
