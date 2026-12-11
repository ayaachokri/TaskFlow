import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Icon, Sticker } from '../design';

/** Theme-aware sticker logo: a checkmark tile with a little sun. */
export default function Logo({ size = 96 }: { size?: number }) {
  const { palette } = useTheme();
  const sun = size * 0.3;
  return (
    <View style={{ width: size + size * 0.12, height: size + size * 0.12 }}>
      <Sticker
        fill={palette.primary}
        borderRadius={size * 0.3}
        offset={Math.max(3, size * 0.07)}
        faceStyle={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
      >
        <Icon name="check" size={size * 0.5} color={palette.onPrimary} strokeWidth={3.2} />
      </Sticker>
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: -sun * 0.3,
          right: -sun * 0.1,
          width: sun,
          height: sun,
          borderRadius: sun / 2,
          backgroundColor: palette.sun,
          borderWidth: 2,
          borderColor: palette.ink,
        }}
      />
    </View>
  );
}
