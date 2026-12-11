import React, { useState } from 'react';
import { View } from 'react-native';
import Svg, { G, Line, Rect, Text as SvgText } from 'react-native-svg';
import { useTheme } from '../context/ThemeContext';
import { FONT, Text, space } from '../design';

export interface BarDatum {
  label: string;
  value: number;
}

/** Sticker-style bar chart drawn with react-native-svg (replaces react-native-chart-kit). */
export function BarChart({ data, height = 170, highlightIndex }: { data: BarDatum[]; height?: number; highlightIndex?: number }) {
  const { palette } = useTheme();
  const [w, setW] = useState(0);
  const top = 22;
  const bottom = 26;
  const chartH = height - top - bottom;
  const max = Math.max(1, ...data.map((d) => d.value));
  const slot = data.length ? w / data.length : 0;
  const bw = Math.min(38, slot * 0.62);
  const hi = highlightIndex ?? data.length - 1;

  return (
    <View
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      style={{ height }}
      accessible
      accessibilityLabel={data.map((d) => `${d.label}: ${d.value}`).join(', ')}
    >
      {w > 0 && (
        <Svg width={w} height={height}>
          <Line x1={0} x2={w} y1={top + chartH} y2={top + chartH} stroke={palette.ink} strokeWidth={2} />
          {data.map((d, i) => {
            const h = d.value === 0 ? 0 : Math.max(8, (d.value / max) * chartH);
            const x = i * slot + (slot - bw) / 2;
            const y = top + chartH - h;
            return (
              <G key={`${d.label}-${i}`}>
                {h > 0 && (
                  <Rect x={x} y={y} width={bw} height={h} rx={8} fill={i === hi ? palette.primary : palette.primarySoft} stroke={palette.ink} strokeWidth={2} />
                )}
                {d.value > 0 && (
                  <SvgText x={x + bw / 2} y={y - 6} fontSize={12} fontFamily={FONT.bodyBold} fill={palette.text} textAnchor="middle">
                    {d.value}
                  </SvgText>
                )}
                <SvgText x={x + bw / 2} y={height - 8} fontSize={11} fontFamily={FONT.bodyMedium} fill={palette.textSecondary} textAnchor="middle">
                  {d.label}
                </SvgText>
              </G>
            );
          })}
        </Svg>
      )}
    </View>
  );
}

export interface Segment {
  label: string;
  value: number;
  color: string;
}

/** One horizontal bar split into proportional segments, with a legend. */
export function StackedBar({ segments }: { segments: Segment[] }) {
  const { palette } = useTheme();
  const total = segments.reduce((s, x) => s + x.value, 0);
  const active = segments.filter((s) => s.value > 0);

  return (
    <View accessible accessibilityLabel={segments.map((s) => `${s.label}: ${s.value}`).join(', ')}>
      <View style={{ flexDirection: 'row', height: 26, borderRadius: 13, borderWidth: 2, borderColor: palette.ink, overflow: 'hidden', backgroundColor: palette.primarySoft }}>
        {total > 0 &&
          active.map((s, i) => (
            <View
              key={s.label}
              style={{ flex: s.value, backgroundColor: s.color, borderLeftWidth: i === 0 ? 0 : 2, borderLeftColor: palette.ink }}
            />
          ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.lg, marginTop: space.md }}>
        {segments.map((s) => (
          <View key={s.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 12, height: 12, borderRadius: 4, backgroundColor: s.color, borderWidth: 2, borderColor: palette.ink }} />
            <Text variant="small">{s.label} · {s.value}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
