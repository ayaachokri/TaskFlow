import React from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Palette } from './palette';
import Sticker from './Sticker';
import { space } from './tokens';
import { CARD_RADIUS, DENSITY } from './appearance';

export type CardTone = 'default' | 'primary' | 'soft' | 'sun' | 'coral' | 'mint' | 'sky' | 'lilac';

/** Fill colour for a tone. Text on any tone except default/soft should use tone="onSticker" (or onPrimary for primary). */
export function toneFill(p: Palette, tone: CardTone): string {
  switch (tone) {
    case 'primary': return p.primary;
    case 'soft': return p.primarySoft;
    case 'sun': return p.sun;
    case 'coral': return p.coral;
    case 'mint': return p.mint;
    case 'sky': return p.sky;
    case 'lilac': return p.lilac;
    default: return p.card;
  }
}

interface Props {
  children: React.ReactNode;
  tone?: CardTone;
  onPress?: () => void;
  padding?: number;
  offset?: number;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export default function Card({ children, tone = 'default', onPress, padding = space.lg, offset = 4, style, accessibilityLabel }: Props) {
  const { palette, appearance } = useTheme();
  return (
    <Sticker
      fill={toneFill(palette, tone)}
      borderRadius={CARD_RADIUS[appearance.corners]}
      offset={offset}
      onPress={onPress}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={onPress ? 'button' : 'none'}
      style={style}
      faceStyle={{ padding: padding * DENSITY[appearance.density] }}
    >
      {children}
    </Sticker>
  );
}
