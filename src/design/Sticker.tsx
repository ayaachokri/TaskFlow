import React, { useRef } from 'react';
import { Animated, Pressable, StyleProp, View, ViewStyle } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { BORDER, radius as R } from './tokens';
import { effects } from '../services/effects';

interface Props {
  children?: React.ReactNode;
  fill?: string;
  borderRadius?: number;
  offset?: number;            // hard-shadow distance in px
  onPress?: () => void;
  onLongPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;      // outer wrapper (layout: flex, margin, width…)
  faceStyle?: StyleProp<ViewStyle>;  // the visible face (padding, alignment…)
  shadowColor?: string;
  accessibilityLabel?: string;
  accessibilityRole?: 'button' | 'checkbox' | 'switch' | 'none';
  accessibilityState?: { checked?: boolean; selected?: boolean; disabled?: boolean };
}

/**
 * The building block of the visual language: an outlined face sitting on a hard offset shadow.
 * When pressable, the face "squishes" down onto its shadow.
 */
export default function Sticker({
  children,
  fill,
  borderRadius = R.md,
  offset: requestedOffset = 4,
  onPress,
  onLongPress,
  disabled,
  style,
  faceStyle,
  shadowColor,
  accessibilityLabel,
  accessibilityRole,
  accessibilityState,
}: Props) {
  const { palette } = useTheme();
  const offset = palette.botanical ? 0 : requestedOffset; // botanical themes are flat
  const press = useRef(new Animated.Value(0)).current;
  const interactive = !!onPress || !!onLongPress;

  const animate = (to: number) =>
    Animated.timing(press, { toValue: to, duration: to ? 70 : 120, useNativeDriver: true }).start();
  const translate = press.interpolate({ inputRange: [0, 1], outputRange: [0, offset] });

  const wrapStyle: StyleProp<ViewStyle> = [
    { paddingRight: offset, paddingBottom: offset, opacity: disabled ? 0.5 : 1 },
    style,
  ];

  const inner = (
    <>
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: offset,
          top: offset,
          right: 0,
          bottom: 0,
          borderRadius,
          backgroundColor: shadowColor ?? palette.shadow,
        }}
      />
      <Animated.View
        style={[
          {
            backgroundColor: fill ?? palette.card,
            borderColor: palette.ink,
            borderWidth: palette.botanical ? 1 : BORDER,
            borderRadius,
            transform: [{ translateX: translate }, { translateY: translate }],
          },
          faceStyle,
        ]}
      >
        {children}
      </Animated.View>
    </>
  );

  if (!interactive) return <View style={wrapStyle}>{inner}</View>;

  return (
    <Pressable
      onPress={onPress ? () => { effects.tap(); onPress(); } : undefined}
      onLongPress={onLongPress}
      disabled={disabled}
      hitSlop={4}
      onPressIn={() => animate(1)}
      onPressOut={() => animate(0)}
      accessibilityRole={accessibilityRole ?? 'button'}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled, ...accessibilityState }}
      style={wrapStyle}
    >
      {inner}
    </Pressable>
  );
}
