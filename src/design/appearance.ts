export interface Appearance {
  font: 'modern' | 'serif' | 'system';
  corners: 'soft' | 'classic' | 'square';
  density: 'comfortable' | 'compact';
}
export const DEFAULT_APPEARANCE: Appearance = { font: 'modern', corners: 'soft', density: 'comfortable' };
export const CARD_RADIUS = { soft: 22, classic: 12, square: 4 } as const;
export const DENSITY = { comfortable: 1, compact: 0.7 } as const;
