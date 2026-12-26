import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Pattern, Rect } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { withAlpha } from './palette';
import IconButton from './IconButton';
import { IconName } from './Icon';
import Text from './Text';
import { space } from './tokens';

function DotGrid({ color }: { color: string }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 300 }}>
      <Svg style={StyleSheet.absoluteFill}>
        <Defs>
          <Pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse">
            <Circle cx="2" cy="2" r="1.3" fill={color} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#dots)" />
      </Svg>
    </View>
  );
}

interface Props {
  title?: string;
  subtitle?: string;
  onBack?: () => void;
  backLabel?: string;
  backIcon?: IconName; // e.g. 'close' for modals
  right?: React.ReactNode;
  scroll?: boolean;
  tabbed?: boolean; // screen sits above the tab bar, which already handles the bottom inset
  children: React.ReactNode;
}

/** Shared page frame: themed background, dot-grid, safe-area-aware header with optional back button. */import PixelArt from '../components/PixelArt';

export default function Screen({ title, subtitle, onBack, backLabel = 'Back', backIcon = 'chevronLeft', right, scroll = true, tabbed, children }: Props) {
  const { palette } = useTheme();
  const insets = useSafeAreaInsets();

  const header = (title || onBack || right) && (
    <View style={{ marginBottom: space.xl }}>
      {(onBack || right) && (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space.md }}>
          {onBack ? <IconButton icon={backIcon} label={backLabel} onPress={onBack} /> : <View />}
          {right}
        </View>
      )}
      {!!title && <Text variant="h1" accessibilityRole="header">{title}</Text>}
      {!!subtitle && <Text variant="small" tone="muted" style={{ marginTop: space.xs }}>{subtitle}</Text>}
    </View>
  );

  const padding = { paddingTop: insets.top + space.lg, paddingHorizontal: space.xl, paddingBottom: tabbed ? space.lg : insets.bottom + space.huge };

  return (
    <View style={{ flex: 1, backgroundColor: palette.background }}>
      {!palette.botanical && <DotGrid color={withAlpha(palette.ink, 0.13)} />}
      {/* faint pressed-flower sprig in the page corner */}
      <View pointerEvents="none" style={{ position: 'absolute', top: 36, right: -14, opacity: 0.14 }}>
        <PixelArt name="stage3" pixel={14} />
      </View>
      {scroll ? (
        <ScrollView
          contentContainerStyle={[padding, { flexGrow: 1 }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {header}
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, padding]}>
          {header}
          {children}
        </View>
      )}
    </View>
  );
}
