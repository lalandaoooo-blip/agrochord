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
  background: '#061F15',
  surface: AGROCHORD_PALETTE.deepGreen,
  surfaceSecondary: AGROCHORD_PALETTE.forestGreen,
  surfaceElevated: '#154B35',
  primary: AGROCHORD_PALETTE.warmGold,
  primarySoft: '#154B35',
  accent: AGROCHORD_PALETTE.warmGold,
  accentSoft: '#2E2610',
  textPrimary: AGROCHORD_PALETTE.sageBackground,
  textSecondary: '#A7B8A9',
  textMuted: AGROCHORD_PALETTE.secondaryText,
  textOnPrimary: AGROCHORD_PALETTE.deepGreen,
  textOnAccent: AGROCHORD_PALETTE.deepGreen,
  textOnDarkSurface: AGROCHORD_PALETTE.sageBackground,
  border: '#1B4A36',
  success: '#36A86C',
  successSoft: '#103824',
  error: '#E6766F',
  errorSoft: '#3B1A19',
  warning: AGROCHORD_PALETTE.warmGold,
  warningSoft: '#2E2610',
} as const;

export function getAgrochordColors(mode: ResolvedTheme): AgrochordThemeColors {
  return mode === 'dark' ? AGROCHORD_DARK_COLORS : AGROCHORD_LIGHT_COLORS;
}
