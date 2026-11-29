export const AGROCHORD_TYPOGRAPHY = {
  sizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 22,
    xxl: 28,
    display: 34,
  },
  lineHeights: {
    xs: 16,
    sm: 20,
    md: 22,
    lg: 26,
    xl: 28,
    xxl: 34,
    display: 40,
  },
  weights: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
  tabularNums: ['tabular-nums'] as const,
} as const;

export type AgrochordTypography = typeof AGROCHORD_TYPOGRAPHY;

