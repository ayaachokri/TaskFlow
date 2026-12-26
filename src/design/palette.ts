import { Theme } from '../constants/theme';

type RGB = [number, number, number];

function toRgb(hex: string): RGB {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function toHex([r, g, b]: RGB): string {
  const p = (n: number) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0');
  return `#${p(r)}${p(g)}${p(b)}`;
}

/** t = 0 returns a, t = 1 returns b. */
export function mix(a: string, b: string, t: number): string {
  const x = toRgb(a);
  const y = toRgb(b);
  return toHex([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]);
}

export function withAlpha(hex: string, alpha: number): string {
  const [r, g, b] = toRgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}

function luminance(hex: string): number {
  const [r, g, b] = toRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Whichever of light/dark text reads better on `bg` (fixes white-on-pale buttons). */
export function readableOn(bg: string, light = '#FFFFFF', dark = '#17132B'): string {
  // Try pure black as well: on mid-tone colours it can be the only option that reaches 4.5:1.
  const candidates = [light, dark, '#000000'];
  return candidates.reduce((best, c) => (contrastRatio(bg, c) > contrastRatio(bg, best) ? c : best), light);
}

/** Moves `fg` toward `toward` until it reaches `min` contrast against every colour in `bgs`. */
export function ensureContrast(fg: string, bgs: string[], min: number, toward: string): string {
  for (let i = 0; i <= 20; i++) {
    const c = i === 0 ? fg : mix(fg, toward, i / 20);
    if (bgs.every((b) => contrastRatio(c, b) >= min)) return c;
  }
  return toward;
}

export interface Palette extends Theme {
  ink: string;        // outlines
  shadow: string;     // hard offset shadow
  onPrimary: string;  // guaranteed-readable text on primary
  onSticker: string;  // text on the bright sticker fills
  primarySoft: string;
  primaryText: string; // theme primary adjusted so it is readable as text/links on the background
  sun: string;
  coral: string;
  mint: string;
  sky: string;
  lilac: string;
  success: string;
  danger: string;
  priority: { high: string; medium: string; low: string };
}

const STICKERS_LIGHT = { sun: '#FFD84D', coral: '#FF7A6B', mint: '#6FD6A5', sky: '#7CC4FF', lilac: '#B79CFF' };
const STICKERS_DARK = { sun: '#F5C518', coral: '#FF6B5E', mint: '#4CC38A', sky: '#5AAEF0', lilac: '#9D84F5' };

const GARDEN_LIGHT = { sun: '#E8CF7A', coral: '#DE9B86', mint: '#A9C79A', sky: '#A8C9C6', lilac: '#C5B5CF' };
const GARDEN_DARK = { sun: '#D4B968', coral: '#CE8872', mint: '#8FB583', sky: '#8AB3B1', lilac: '#AD9CBB' };

/** Derives every extra token from the existing 7-colour theme, so all 20 themes keep working. */
export function buildPalette(theme: Theme): Palette {
  theme = { ...theme, botanical: true };
  const s = theme.botanical
    ? theme.isDark ? GARDEN_DARK : GARDEN_LIGHT
    : theme.isDark ? STICKERS_DARK : STICKERS_LIGHT;
  const ink = theme.botanical
    ? mix(theme.border, theme.text, 0.25) // delicate sage outlines
    : theme.isDark ? mix(theme.text, theme.background, 0.2) : theme.text;
  const primarySoft = mix(theme.primary, theme.background, theme.isDark ? 0.78 : 0.82);
  return {
    ...theme,
    // secondary text is nudged (only when needed) so it stays readable on every surface it sits on
    textSecondary: ensureContrast(theme.textSecondary, [theme.background, theme.card, primarySoft], 4.5, theme.text),
    primaryText: ensureContrast(theme.primary, [theme.background, theme.card], 4.5, theme.text),
    ink,
    shadow: theme.botanical ? 'transparent' : theme.isDark ? mix(theme.primary, theme.background, 0.45) : ink,
    onPrimary: readableOn(theme.primary),
    onSticker: theme.botanical ? '#1F3326' : '#17132B',
    primarySoft,
    ...s,
    success: s.mint,
    danger: s.coral,
    priority: { high: s.coral, medium: s.sun, low: s.mint },
  };
}
