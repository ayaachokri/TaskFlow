// Design tokens for "Sticker Studio": chunky outlines, hard offset shadows,
// bright flat fills, expressive display type.

export const FONT = {
  display: 'BricolageGrotesque_800ExtraBold',
  displayBold: 'BricolageGrotesque_700Bold',
  body: 'DMSans_400Regular',
  bodyMedium: 'DMSans_500Medium',
  bodyBold: 'DMSans_700Bold',
} as const;

export const TYPE = {
  display: { fontFamily: FONT.display, fontSize: 40, lineHeight: 44, letterSpacing: -1 },
  h1: { fontFamily: FONT.display, fontSize: 30, lineHeight: 34, letterSpacing: -0.6 },
  h2: { fontFamily: FONT.displayBold, fontSize: 22, lineHeight: 28, letterSpacing: -0.3 },
  h3: { fontFamily: FONT.displayBold, fontSize: 18, lineHeight: 24, letterSpacing: -0.2 },
  body: { fontFamily: FONT.body, fontSize: 16, lineHeight: 23 },
  bodyBold: { fontFamily: FONT.bodyBold, fontSize: 16, lineHeight: 23 },
  small: { fontFamily: FONT.bodyMedium, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: FONT.bodyMedium, fontSize: 12, lineHeight: 16 },
  label: { fontFamily: FONT.bodyBold, fontSize: 11, lineHeight: 14, letterSpacing: 1.1 },
} as const;

export type TypeVariant = keyof typeof TYPE;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, huge: 48 } as const;
export const radius = { sm: 10, md: 16, lg: 22, xl: 28, pill: 999 } as const;
export const BORDER = 2;
export const HIT = 44; // minimum touch target
