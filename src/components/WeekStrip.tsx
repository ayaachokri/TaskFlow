import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useTranslation } from '../hooks/useTranslation';
import { Task } from '../types/task';
import { completionDate } from '../utils/stats';
import { localeFor } from '../utils/dates';
import { Card, Text } from '../design';
import { space } from '../design/tokens';

/** Completions for each of the last seven days. */
export default function WeekStrip({ tasks }: { tasks: Task[] }) {
  const { palette } = useTheme();
  const { language } = useTranslation();
  const done = tasks.map(completionDate).map((d) => d?.toDateString());
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return { d, count: done.filter((x) => x === d.toDateString()).length };
  });
  return (
    <Card padding={space.md} style={{ marginBottom: space.xl }}>
      <View style={{ flexDirection: 'row' }}>
        {days.map(({ d, count }) => (
          <View key={d.toDateString()} accessible accessibilityLabel={`${d.toLocaleDateString(localeFor(language), { weekday: 'long' })}: ${count}`} style={{ flex: 1, alignItems: 'center', gap: space.xs }}>
            <Text variant="caption" tone="muted">{d.toLocaleDateString(localeFor(language), { weekday: 'narrow' })}</Text>
            <View style={{ width: 28, height: 28, borderRadius: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: count ? palette.mint : palette.primarySoft }}>
              <Text variant="caption" tone={count ? 'onSticker' : 'muted'}>{count || '·'}</Text>
            </View>
          </View>
        ))}
      </View>
    </Card>
  );
}
