export interface AgrochordThemeColors {
  readonly primary: string;
  readonly primaryLight: string;
  readonly primarySoft: string;
  readonly accent: string;
  readonly accentSoft: string;
  readonly gain: string;
  readonly gainSoft: string;
  readonly loss: string;
  readonly lossSoft: string;
  readonly warning: string;
  readonly warningSoft: string;
  readonly info: string;
  readonly infoSoft: string;
  readonly background: string;
  readonly surface: string;
  readonly surfaceElevated: string;
  readonly border: string;
  readonly textPrimary: string;
  readonly textSecondary: string;
  readonly textMuted: string;
  readonly textOnPrimary: string;
}

export const AGROCHORD_LIGHT_COLORS: AgrochordThemeColors = {
  primary: '#0F5132',
  primaryLight: '#198754',
  primarySoft: '#E8F5EE',
  accent: '#D49A2A',
  accentSoft: '#FDF5E6',
  gain: '#16A34A',
  gainSoft: '#DCFCE7',
  loss: '#DC2626',
  lossSoft: '#FEE2E2',
  warning: '#D97706',
  warningSoft: '#FEF3C7',
  info: '#0284C7',
  infoSoft: '#E0F2FE',
  background: '#F6F8F7',
  surface: '#FFFFFF',
  surfaceElevated: '#F0F4F2',
  border: '#E2E8E5',
  textPrimary: '#0F1C16',
  textSecondary: '#44564D',
  textMuted: '#72827A',
  textOnPrimary: '#FFFFFF',
} as const;

export const AGROCHORD_DARK_COLORS: AgrochordThemeColors = {
  primary: '#1E8A57',
  primaryLight: '#2FB373',
  primarySoft: '#132C20',
  accent: '#E0A83A',
  accentSoft: '#2D2411',
  gain: '#22C55E',
  gainSoft: '#122E1E',
  loss: '#EF4444',
  lossSoft: '#321616',
  warning: '#F59E0B',
  warningSoft: '#2E2310',
  info: '#38BDF8',
  infoSoft: '#0E2838',
  background: '#0B120F',
  surface: '#121C17',
  surfaceElevated: '#1A2720',
  border: '#24352C',
  textPrimary: '#F3F7F5',
  textSecondary: '#B3C2BA',
  textMuted: '#7E9187',
  textOnPrimary: '#FFFFFF',
} as const;

