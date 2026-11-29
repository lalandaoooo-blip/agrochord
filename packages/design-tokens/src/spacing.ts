import type { ResolvedTheme } from './colors';

export const AGROCHORD_SPACING = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
} as const;

export const AGROCHORD_RADII = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 9999,
} as const;

export interface AgrochordThemeShadows {
  readonly card: string;
  readonly elevated: string;
}

export const AGROCHORD_LIGHT_SHADOWS: AgrochordThemeShadows = {
  card: '0 2px 8px rgba(16, 61, 43, 0.06)',
  elevated: '0 6px 16px rgba(9, 47, 32, 0.14)',
} as const;

export const AGROCHORD_DARK_SHADOWS: AgrochordThemeShadows = {
  card: '0 2px 10px rgba(0, 0, 0, 0.28)',
  elevated: '0 8px 20px rgba(0, 0, 0, 0.42)',
} as const;

export const AGROCHORD_SHADOWS = AGROCHORD_LIGHT_SHADOWS;

export function getAgrochordShadows(mode: ResolvedTheme): AgrochordThemeShadows {
  return mode === 'dark' ? AGROCHORD_DARK_SHADOWS : AGROCHORD_LIGHT_SHADOWS;
}

export type AgrochordSpacing = typeof AGROCHORD_SPACING;
export type AgrochordRadii = typeof AGROCHORD_RADII;
export type AgrochordShadows = AgrochordThemeShadows;
