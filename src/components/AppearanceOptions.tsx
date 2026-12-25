import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useTranslation } from '../hooks/useTranslation';
import { Chip, Text } from '../design';
import { space } from '../design/tokens';

const OPTIONS = {
  font: [['modern', 'fontModern'], ['serif', 'fontSerif'], ['system', 'fontSystem']],
  corners: [['soft', 'cornersSoft'], ['classic', 'cornersClassic'], ['square', 'cornersSquare']],
  density: [['comfortable', 'densityComfortable'], ['compact', 'densityCompact']],
} as const;

export default function AppearanceOptions() {
  const { appearance, setAppearance } = useTheme();
  const { t } = useTranslation();
  return (
    <View style={{ marginBottom: space.xl, gap: space.md }}>
      {(Object.keys(OPTIONS) as (keyof typeof OPTIONS)[]).map((key) => (
        <View key={key} style={{ gap: space.sm }}>
          <Text variant="label" tone="muted">{t(key)}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
            {OPTIONS[key].map(([value, label]) => (
              <Chip key={value} label={t(label)} selected={appearance[key] === value} onPress={() => setAppearance({ [key]: value })} />
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}
