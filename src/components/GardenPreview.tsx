import React from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useTranslation } from '../hooks/useTranslation';
import { Task } from '../types/task';
import { getTotalCompleted } from '../utils/stats';
import { stageFor } from '../utils/garden';
import PixelArt from './PixelArt';
import { Card, Text } from '../design';
import { space } from '../design/tokens';

export default function GardenPreview({ tasks }: { tasks: Task[] }) {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const stage = stageFor(getTotalCompleted(tasks));
  return (
    <Card tone="soft" style={{ marginBottom: space.xl }} onPress={() => navigation.navigate('Garden')} accessibilityLabel={t('garden')}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: space.lg }}>
        <PixelArt name={`stage${stage}`} pixel={6} />
        <View style={{ flex: 1 }}>
          <Text variant="h3">{t('garden')}</Text>
          <Text variant="small" tone="muted">{t(`stage${stage}` as 'stage0')}</Text>
        </View>
      </View>
    </Card>
  );
}
