import React from 'react';
import { Platform, Text as RNText, TextProps, TextStyle } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useSettings } from '../hooks/useSettings';
import { TYPE, TypeVariant } from './tokens';

export type Tone = 'text' | 'muted' | 'primary' | 'onPrimary' | 'onSticker' | 'danger';

interface Props extends TextProps {
  variant?: TypeVariant;
  tone?: Tone;
  color?: string; // explicit override
}

export default function Text({ variant = 'body', tone = 'text', color, style, ...rest }: Props) {
  const { palette, appearance } = useTheme();
  const { settings } = useSettings();
  const scale = settings.largeTextEnabled ? 1.15 : 1; // wires up the "Large text" setting
  const base = TYPE[variant];
  // Non-default fonts use the phone's own typefaces, so weight has to be set explicitly.
  // Botanical themes use journal-style serif headings with the default font.
  const serifHeading = !!palette.botanical && /^(display|h1|h2|h3)$/.test(variant);
  const face: TextStyle | null = appearance.font === 'modern' && !serifHeading ? null : {
    fontFamily: appearance.font === 'serif' || (serifHeading && appearance.font === 'modern') ? Platform.select({ ios: 'Georgia', default: 'serif' }) : undefined,
    fontWeight: /Bold/.test(base.fontFamily) ? '700' : '400',
  };

  const toneColor: Record<Tone, string> = {
    text: palette.text,
    muted: palette.textSecondary,
    primary: palette.primaryText,
    onPrimary: palette.onPrimary,
    onSticker: palette.onSticker,
    danger: palette.danger,
  };

  return (
    <RNText
      maxFontSizeMultiplier={1.4}
      {...rest}
      style={[
        { ...base, fontSize: base.fontSize * scale, lineHeight: base.lineHeight * scale },
        variant === 'label' ? { textTransform: 'uppercase' } : null,
        { color: color ?? toneColor[tone] },
        style,
        face,
      ]}
    />
  );
}
