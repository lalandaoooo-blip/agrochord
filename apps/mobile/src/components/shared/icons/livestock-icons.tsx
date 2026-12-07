import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import type { AgrochordIconPalette } from '@/components/shared/icons/icon-palette';

export type LivestockIconKind =
  | 'cattle'
  | 'goat'
  | 'pig'
  | 'poultry'
  | 'egg'
  | 'fish'
  | 'shrimp'
  | 'honey_bee'
  | 'snail'
  | 'rabbit'
  | 'camel';

interface LivestockGlyphProps {
  kind: LivestockIconKind;
  size: number;
  palette: AgrochordIconPalette;
}

export function renderLivestockGlyph({
  kind,
  size,
  palette,
}: LivestockGlyphProps) {
  switch (kind) {
    case 'cattle':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M4.5 6.5C3.8 4.4 5.2 3.2 7.2 4.6L8.4 6.2M19.5 6.5C20.2 4.4 18.8 3.2 16.8 4.6L15.6 6.2"
            fill="none"
            stroke={palette.goldAccent}
            strokeWidth={2}
            strokeLinecap="round"
          />
          <Path
            d="M6.5 8.5C6.5 6.8 8.2 6 12 6C15.8 6 17.5 6.8 17.5 8.5L16.8 15.2C16.5 17.8 14.6 19.5 12 19.5C9.4 19.5 7.5 17.8 7.2 15.2L6.5 8.5Z"
            fill={palette.earthBrown}
          />
          <Rect
            x={7.8}
            y={13.5}
            width={8.4}
            height={5.6}
            rx={2.8}
            fill={palette.earthLight}
          />
          <Circle cx={9.8} cy={11} r={1} fill="#FFFFFF" />
          <Circle cx={14.2} cy={11} r={1} fill="#FFFFFF" />
          <Circle cx={10.3} cy={16.3} r={0.9} fill={palette.earthBrown} />
          <Circle cx={13.7} cy={16.3} r={0.9} fill={palette.earthBrown} />
        </Svg>
      );

    case 'goat':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M8.5 7.2C7.4 4.8 5.5 3.8 4.2 4.8M15.5 7.2C16.6 4.8 18.5 3.8 19.8 4.8"
            fill="none"
            stroke={palette.goldAccent}
            strokeWidth={2}
            strokeLinecap="round"
          />
          <Path
            d="M7.5 9C7.5 7.2 9.4 6.5 12 6.5C14.6 6.5 16.5 7.2 16.5 9L15.4 16.4C15.1 18.4 13.7 19.8 12 19.8C10.3 19.8 8.9 18.4 8.6 16.4L7.5 9Z"
            fill={palette.primaryLeaf}
          />
          <Path d="M10.4 18.6L12 21.2L13.6 18.6Z" fill={palette.secondaryLeaf} />
          <Circle cx={10} cy={11.5} r={1} fill="#FFFFFF" />
          <Circle cx={14} cy={11.5} r={1} fill="#FFFFFF" />
        </Svg>
      );

    case 'pig':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M5.5 8.5L7.5 5.2L10 7.2M18.5 8.5L16.5 5.2L14 7.2"
            fill={palette.coralAccent}
          />
          <Circle cx={12} cy={13} r={7.2} fill={palette.blushTone} />
          <Ellipse cx={12} cy={14.8} rx={3.8} ry={2.6} fill={palette.coralAccent} />
          <Circle cx={10.7} cy={14.8} r={0.8} fill="#FFFFFF" />
          <Circle cx={13.3} cy={14.8} r={0.8} fill="#FFFFFF" />
          <Circle cx={9.4} cy={11.2} r={0.9} fill={palette.primaryLeaf} />
          <Circle cx={14.6} cy={11.2} r={0.9} fill={palette.primaryLeaf} />
        </Svg>
      );

    case 'poultry':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M9.5 6.8C9.5 5 11.2 4.4 12 5.6C12.8 4.2 14.8 4.8 14.5 6.8"
            fill={palette.coralAccent}
          />
          <Path
            d="M6 14.2C6 10 8.8 7 12.2 7C15.6 7 18.2 9.6 18.2 13.4C18.2 17.2 15.5 19.6 11.8 19.6C8.4 19.6 6 17.5 6 14.2Z"
            fill={palette.goldAccent}
          />
          <Path d="M17.8 11.4L20.8 12.6L17.8 14Z" fill={palette.coralAccent} />
          <Path
            d="M8.5 14.4C9.8 12.8 12.6 12.8 14.2 14.5C12.8 16.4 10 16.6 8.5 14.4Z"
            fill={palette.warmAmber}
          />
          <Circle cx={14.5} cy={10.6} r={1} fill={palette.primaryLeaf} />
        </Svg>
      );

    case 'egg':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M12 3C8.5 3 5.5 9.2 5.5 14C5.5 18 8.3 21 12 21C15.7 21 18.5 18 18.5 14C18.5 9.2 15.5 3 12 3Z"
            fill={palette.warmAmber}
          />
          <Path
            d="M12 4.4C9.7 4.4 7.6 8.2 7.2 12.2C9 10.2 12 9 15.2 9.4C14.3 6.4 13.2 4.4 12 4.4Z"
            fill="#FDE047"
          />
          <Circle cx={9.4} cy={10.2} r={1.3} fill="#FFFFFF" opacity={0.85} />
        </Svg>
      );

    case 'fish':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M7.2 12L3.5 8.2V15.8L7.2 12Z"
            fill={palette.aquaHighlight}
          />
          <Path
            d="M6.5 12C8.4 8.2 12.4 6.8 16.2 7.8C18.4 8.4 20 10.2 20.8 12C20 13.8 18.4 15.6 16.2 16.2C12.4 17.2 8.4 15.8 6.5 12Z"
            fill={palette.aquaPrimary}
          />
          <Path
            d="M12.5 8.4C14.2 10.5 14.2 13.5 12.5 15.6"
            fill="none"
            stroke={palette.aquaHighlight}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
          <Circle cx={17.2} cy={11.2} r={1} fill="#FFFFFF" />
        </Svg>
      );

    case 'shrimp':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M17.5 10.5C17.5 6.8 14.4 4.5 10.8 5C7.4 5.5 5.2 8.4 5.5 12C5.8 15.4 8.4 18 11.8 18.4L14.5 16.2C11.8 16.2 9.6 14.4 9.5 12C9.4 9.8 11 8.4 13 8.6C14.8 8.8 15.6 10.2 15.6 11.5L17.5 10.5Z"
            fill={palette.coralAccent}
          />
          <Path
            d="M14.5 16.2L17.8 18.5L15.4 19.6L12.6 17.8Z"
            fill={palette.goldAccent}
          />
          <Circle cx={14.5} cy={7.6} r={0.9} fill="#FFFFFF" />
        </Svg>
      );

    case 'honey_bee':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Ellipse cx={9.4} cy={7.6} rx={3.2} ry={2.2} fill={palette.subtleLine} />
          <Ellipse cx={14.6} cy={7.6} rx={3.2} ry={2.2} fill={palette.subtleLine} />
          <Ellipse cx={12} cy={13.5} rx={6.4} ry={4.6} fill={palette.goldAccent} />
          <Rect x={8.6} y={9.4} width={2.1} height={8.2} rx={1} fill={palette.primaryLeaf} />
          <Rect x={12.8} y={9.4} width={2.1} height={8.2} rx={1} fill={palette.primaryLeaf} />
        </Svg>
      );

    case 'snail':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M4.5 17.2H18.2C19.4 17.2 20.2 16.4 20.2 15.4C20.2 14.2 19 13.6 17.6 14.2L15.4 15.2H6.5C5.2 15.2 4.5 16 4.5 17.2Z"
            fill={palette.secondaryLeaf}
          />
          <Circle cx={10.5} cy={12} r={5} fill={palette.earthBrown} />
          <Path
            d="M10.5 9.2C12 9.2 13.2 10.4 13.2 12C13.2 13.4 12 14.4 10.6 14.4C9.5 14.4 8.7 13.6 8.7 12.5C8.7 11.7 9.4 11 10.2 11"
            fill="none"
            stroke={palette.goldAccent}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'rabbit':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x={7.6} y={3.4} width={3} height={7.8} rx={1.5} fill={palette.earthLight} />
          <Rect x={13.4} y={3.4} width={3} height={7.8} rx={1.5} fill={palette.earthLight} />
          <Circle cx={12} cy={14.5} r={5.8} fill={palette.earthBrown} />
          <Circle cx={10} cy={13.4} r={0.9} fill="#FFFFFF" />
          <Circle cx={14} cy={13.4} r={0.9} fill="#FFFFFF" />
          <Circle cx={12} cy={15.6} r={1.1} fill={palette.blushTone} />
        </Svg>
      );

    case 'camel':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M5 16.5V12.2C5 9.8 6.8 8.2 8.8 8.2C10.5 8.2 11.6 9.6 12.6 11.2H15.2L16.8 7.6C17.2 6.8 18 6.4 19 6.6L20.4 7V9L18.6 9.4L17.4 13.8V18.8H15.4V15.4H9.4V18.8H7.4V15.4L5 16.5Z"
            fill={palette.earthLight}
          />
          <Circle cx={10.2} cy={11.5} r={2.2} fill={palette.goldAccent} opacity={0.55} />
        </Svg>
      );
  }
}
