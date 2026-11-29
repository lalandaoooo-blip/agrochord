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

export const AGROCHORD_SHADOWS = {
  card: '0 2px 8px rgba(15, 28, 22, 0.06)',
  elevated: '0 6px 16px rgba(15, 28, 22, 0.1)',
} as const;

export type AgrochordSpacing = typeof AGROCHORD_SPACING;
export type AgrochordRadii = typeof AGROCHORD_RADII;
export type AgrochordShadows = typeof AGROCHORD_SHADOWS;

