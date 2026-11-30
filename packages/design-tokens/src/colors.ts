export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

export const AGROCHORD_PALETTE = {
  forestGreen: '#103D2B',
  deepGreen: '#092F20',
  sageBackground: '#F1F5EB',
  softSage: '#DDE8D4',
  warmGold: '#F2B932',
  white: '#FFFFFF',
  primaryText: '#193A2B',
  secondaryText: '#788579',
  border: '#DFE6DA',
  success: '#278052',
  error: '#D65C55',
} as const;

export interface AgrochordThemeColors {
  readonly brandForest: string;
  readonly brandDeep: string;
  readonly background: string;
  readonly surface: string;
  readonly surfaceSecondary: string;
  readonly surfaceElevated: string;
  readonly primary: string;
  readonly primarySoft: string;
  readonly accent: string;
  readonly accentSoft: string;
  readonly textPrimary: string;
  readonly textSecondary: string;
  readonly textMuted: string;
  readonly textOnPrimary: string;
  readonly textOnAccent: string;
  readonly textOnDarkSurface: string;
  readonly border: string;
  readonly success: string;
  readonly successSoft: string;
  readonly error: string;
  readonly errorSoft: string;
  readonly warning: string;
  readonly warningSoft: string;
}

export const AGROCHORD_LIGHT_COLORS: AgrochordThemeColors = {
  brandForest: AGROCHORD_PALETTE.forestGreen,
  brandDeep: AGROCHORD_PALETTE.deepGreen,
  background: AGROCHORD_PALETTE.sageBackground,
  surface: AGROCHORD_PALETTE.white,
  surfaceSecondary: AGROCHORD_PALETTE.softSage,
  surfaceElevated: '#E7EFE0',
  primary: AGROCHORD_PALETTE.forestGreen,
  primarySoft: AGROCHORD_PALETTE.softSage,
  accent: AGROCHORD_PALETTE.warmGold,
  accentSoft: '#FDF5DF',
  textPrimary: AGROCHORD_PALETTE.primaryText,
  textSecondary: AGROCHORD_PALETTE.secondaryText,
  textMuted: AGROCHORD_PALETTE.secondaryText,
  textOnPrimary: AGROCHORD_PALETTE.white,
  textOnAccent: AGROCHORD_PALETTE.deepGreen,
  textOnDarkSurface: AGROCHORD_PALETTE.sageBackground,
  border: AGROCHORD_PALETTE.border,
  success: AGROCHORD_PALETTE.success,
  successSoft: '#E3F2EA',
  error: AGROCHORD_PALETTE.error,
  errorSoft: '#FBEAE9',
  warning: '#C9921A',
  warningSoft: '#FDF5DF',
} as const;

export const AGROCHORD_DARK_COLORS: AgrochordThemeColors = {
  brandForest: AGROCHORD_PALETTE.forestGreen,
  brandDeep: AGROCHORD_PALETTE.deepGreen,
  background: '#0B0F0D',
  surface: '#131A17',
  surfaceSecondary: '#1B2420',
  surfaceElevated: '#232F2A',
  primary: AGROCHORD_PALETTE.warmGold,
  primarySoft: '#1B2420',
  accent: AGROCHORD_PALETTE.warmGold,
  accentSoft: '#292211',
  textPrimary: '#F4F7F5',
  textSecondary: '#9BA8A1',
  textMuted: '#6F7E76',
  textOnPrimary: AGROCHORD_PALETTE.deepGreen,
  textOnAccent: AGROCHORD_PALETTE.deepGreen,
  textOnDarkSurface: AGROCHORD_PALETTE.sageBackground,
  border: '#24302B',
  success: '#36A86C',
  successSoft: '#13291E',
  error: '#E6766F',
  errorSoft: '#2D1615',
  warning: AGROCHORD_PALETTE.warmGold,
  warningSoft: '#292211',
} as const;

export function getAgrochordColors(mode: ResolvedTheme): AgrochordThemeColors {
  return mode === 'dark' ? AGROCHORD_DARK_COLORS : AGROCHORD_LIGHT_COLORS;
}
