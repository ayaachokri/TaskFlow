import React from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import IconButton from './IconButton';
import Text from './Text';
import { space } from './tokens';

interface Props {
  title: string;
  onClose: () => void;
  closeLabel: string;
  children: React.ReactNode;
}

/**
 * Content of a native form sheet (see RootNavigator, presentation: 'formSheet').
 *
 * Deliberately NOT built on flex: 1: native sheets only partly support it. The sheet sizes itself to
 * its contents (`sheetAllowedDetents: 'fitToContents'`); the ScrollView is capped with maxHeight so a
 * long form scrolls instead of growing past the screen.
 */
export default function Sheet({ title, onClose, closeLabel, children }: Props) {
  const { palette } = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();

  return (
    <View style={{ backgroundColor: palette.background }}>
      <View style={{ alignItems: 'center', paddingTop: 10 }}>
        <View style={{ width: 44, height: 5, borderRadius: 3, backgroundColor: palette.ink, opacity: 0.35 }} />
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md, paddingHorizontal: space.xl, paddingTop: space.md, paddingBottom: space.lg }}>
        <Text variant="h1" accessibilityRole="header" style={{ flex: 1 }}>{title}</Text>
        <IconButton icon="close" label={closeLabel} onPress={onClose} />
      </View>

      <ScrollView
        style={{ maxHeight: height * 0.8 }}
        contentContainerStyle={{ paddingHorizontal: space.xl, paddingBottom: Math.max(insets.bottom, space.lg) + space.xl }}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </View>
  );
}
