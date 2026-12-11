import React, { useState } from 'react';
import { StyleProp, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import Sticker from './Sticker';
import Text from './Text';
import { FONT, radius, space } from './tokens';

interface Props extends TextInputProps {
  label: string;
  error?: string;
  hint?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

export default function Input({ label, error, hint, containerStyle, multiline, style, onFocus, onBlur, ...rest }: Props) {
  const { palette } = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View style={containerStyle}>
      <Text variant="label" tone="muted" style={{ marginBottom: space.sm }}>{label}</Text>
      <Sticker
        fill={palette.card}
        borderRadius={radius.md}
        offset={3}
        // the shadow only appears while focused, so focus is visible without relying on colour alone
        shadowColor={focused ? palette.primary : 'transparent'}
        faceStyle={error ? { borderColor: palette.danger } : undefined}
      >
        <TextInput
          {...rest}
          multiline={multiline}
          accessibilityLabel={label}
          placeholderTextColor={palette.textSecondary}
          onFocus={(e) => { setFocused(true); onFocus?.(e); }}
          onBlur={(e) => { setFocused(false); onBlur?.(e); }}
          style={[
            {
              fontFamily: FONT.body,
              fontSize: 16,
              color: palette.text,
              paddingHorizontal: space.lg,
              paddingVertical: space.md,
              minHeight: multiline ? 96 : 48,
              textAlignVertical: multiline ? 'top' : 'center',
            },
            style,
          ]}
        />
      </Sticker>
      {!!error && <Text variant="caption" tone="danger" style={{ marginTop: space.xs }}>{error}</Text>}
      {!error && !!hint && <Text variant="caption" tone="muted" style={{ marginTop: space.xs }}>{hint}</Text>}
    </View>
  );
}
