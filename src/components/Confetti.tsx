import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

/** A one-shot burst of confetti from the centre of its parent. Native-driven, ~1.5s. */
export default function Confetti({ count = 24 }: { count?: number }) {
  const { palette } = useTheme();
  const pieces = useRef(
    Array.from({ length: count }, (_, i) => {
      const colors = [palette.sun, palette.coral, palette.mint, palette.sky, palette.lilac, palette.primary];
      return {
        angle: Math.random() * Math.PI * 2,
        dist: 110 + Math.random() * 150,
        size: 8 + Math.random() * 8,
        color: colors[i % colors.length],
        round: i % 3 === 0,
        spin: (Math.random() * 2 - 1) * 540,
        delay: Math.random() * 120,
        dur: 1100 + Math.random() * 700,
        v: new Animated.Value(0),
      };
    })
  ).current;

  useEffect(() => {
    Animated.parallel(
      pieces.map((p) => Animated.timing(p.v, { toValue: 1, duration: p.dur, delay: p.delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }))
    ).start();
  }, [pieces]);

  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
      {pieces.map((p, i) => {
        const x = Math.cos(p.angle) * p.dist;
        const y = Math.sin(p.angle) * p.dist;
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              width: p.size,
              height: p.size,
              borderRadius: p.round ? p.size / 2 : 3,
              backgroundColor: p.color,
              borderWidth: 1.5,
              borderColor: palette.ink,
              opacity: p.v.interpolate({ inputRange: [0, 0.1, 0.8, 1], outputRange: [0, 1, 1, 0] }),
              transform: [
                { translateX: p.v.interpolate({ inputRange: [0, 1], outputRange: [0, x] }) },
                { translateY: p.v.interpolate({ inputRange: [0, 0.55, 1], outputRange: [0, y, y + 120] }) },
                { rotate: p.v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${p.spin}deg`] }) },
              ],
            }}
          />
        );
      })}
    </View>
  );
}
