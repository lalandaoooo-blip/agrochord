export interface AgrochordIconPalette {
  readonly primaryLeaf: string;
  readonly secondaryLeaf: string;
  readonly goldAccent: string;
  readonly warmAmber: string;
  readonly creamHighlight: string;
  readonly earthBrown: string;
  readonly earthLight: string;
  readonly coralAccent: string;
  readonly blushTone: string;
  readonly aquaPrimary: string;
  readonly aquaHighlight: string;
  readonly cardSurface: string;
  readonly subtleLine: string;
}

const LIGHT_ICON_PALETTE: AgrochordIconPalette = {
  primaryLeaf: '#103D2B',
  secondaryLeaf: '#278052',
  goldAccent: '#F2B932',
  warmAmber: '#F59E0B',
  creamHighlight: '#FEF3C7',
  earthBrown: '#8C5A3C',
  earthLight: '#C79269',
  coralAccent: '#D95D4B',
  blushTone: '#F4A6A0',
  aquaPrimary: '#1D7484',
  aquaHighlight: '#67C6D4',
  cardSurface: '#193A2B',
  subtleLine: '#DDE8D4',
};

const DARK_ICON_PALETTE: AgrochordIconPalette = {
  primaryLeaf: '#36A86C',
  secondaryLeaf: '#6EE7B7',
  goldAccent: '#F2B932',
  warmAmber: '#FBBF24',
  creamHighlight: '#FEF3C7',
  earthBrown: '#B67F59',
  earthLight: '#DDA87E',
  coralAccent: '#F07B6B',
  blushTone: '#F7B7B2',
  aquaPrimary: '#38A3B8',
  aquaHighlight: '#8FE0EC',
  cardSurface: '#2F8F63',
  subtleLine: '#CFE2D7',
};

export function getAgrochordIconPalette(isDark: boolean): AgrochordIconPalette {
  return isDark ? DARK_ICON_PALETTE : LIGHT_ICON_PALETTE;
}
