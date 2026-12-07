import type { ResolvedTheme } from '@agrochord/design-tokens';

export interface HubOrbIconProps {
  size: number;
  mode: ResolvedTheme;
}

export interface HubOrbBackdropPalette {
  centerColor: string;
  edgeColor: string;
  shadowColor: string;
  shadowPeakOpacity: number;
  shadowMidOpacity: number;
}

const DARK_ORB_BACKDROP: HubOrbBackdropPalette = {
  centerColor: '#1A5B40',
  edgeColor: '#0B2D1F',
  shadowColor: '#04120C',
  shadowPeakOpacity: 0.45,
  shadowMidOpacity: 0.18,
};

const LIGHT_ORB_BACKDROP: HubOrbBackdropPalette = {
  centerColor: '#F8FBF5',
  edgeColor: '#DCEAD0',
  shadowColor: '#103D2B',
  shadowPeakOpacity: 0.22,
  shadowMidOpacity: 0.08,
};

export function getHubOrbBackdrop(mode: ResolvedTheme): HubOrbBackdropPalette {
  return mode === 'dark' ? DARK_ORB_BACKDROP : LIGHT_ORB_BACKDROP;
}
