import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

// Little Sprout: each letter is one pixel (L leaf, S stem, P pot, . empty).
const ART = ['.LL...LL.', 'LLLL.LLLL', '.LLLSLLL.', '....S....', '....S....', '.PPPPPPP.', '..PPPPP..', '..PPPPP..'];

export default function PixelSprout({ pixel = 5 }: { pixel?: number }) {
  const { palette } = useTheme();
  const colors: Record<string, string> = { L: palette.mint, S: palette.primary, P: palette.coral };
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {ART.map((row, y) => (
        <View key={y} style={{ flexDirection: 'row' }}>
          {row.split('').map((c, x) => (
            <View key={x} style={{ width: pixel, height: pixel, backgroundColor: colors[c] }} />
          ))}
        </View>
      ))}
    </View>
  );
}
