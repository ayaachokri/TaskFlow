import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useReduceMotion } from '../hooks/useReduceMotion';
import { BORDER } from './tokens';

interface Props {
  value: number; // 0..1
  color?: string;
  height?: number;
  trackColor?: string;
}

export default function ProgressBar({ value, color, height = 14, trackColor }: Props) {
  const { palette } = useTheme();
  const reduce = useReduceMotion();
  const anim = useRef(new Animated.Value(0)).current;
  const v = Math.max(0, Math.min(1, value || 0));

  useEffect(() => {
    Animated.timing(anim, { toValue: v, duration: reduce ? 0 : 600, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [v, anim, reduce]);

  const width = anim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(v * 100) }}
      style={{
        height,
        borderRadius: height / 2,
        borderWidth: BORDER,
        borderColor: palette.ink,
        backgroundColor: trackColor ?? palette.card,
        overflow: 'hidden',
      }}
    >
      <Animated.View style={{ width, height: '100%', backgroundColor: color ?? palette.primary }} />
    </View>
  );
}
