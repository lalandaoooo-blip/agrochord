import Svg, { Circle, Ellipse, Line, Path, Rect } from 'react-native-svg';
import type { AgrochordIconPalette } from '@/components/shared/icons/icon-palette';

export type CropPlantationIconKind =
  | 'maize'
  | 'grain'
  | 'legume'
  | 'tuber'
  | 'vegetable'
  | 'fruit'
  | 'palm_tree'
  | 'tree_nut'
  | 'leaf_crop'
  | 'land_plot';

interface CropPlantationGlyphProps {
  kind: CropPlantationIconKind;
  size: number;
  palette: AgrochordIconPalette;
}

export function renderCropPlantationGlyph({
  kind,
  size,
  palette,
}: CropPlantationGlyphProps) {
  switch (kind) {
    case 'maize':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M12 20V11"
            stroke={palette.primaryLeaf}
            strokeWidth={2.2}
            strokeLinecap="round"
          />
          <Path
            d="M12 13C12 9 8.5 6.2 4.5 6.8C4.5 10.6 7.5 13.4 12 13Z"
            fill={palette.primaryLeaf}
          />
          <Path
            d="M12 11.5C12 7.5 15.5 4.8 19.5 5.4C19.5 9.2 16.5 12 12 11.5Z"
            fill={palette.secondaryLeaf}
          />
          <Path
            d="M12 17C9.6 15.6 8.2 14.2 7.2 12.6"
            stroke={palette.goldAccent}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'grain':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Line
            x1={12}
            y1={20.5}
            x2={12}
            y2={4.5}
            stroke={palette.primaryLeaf}
            strokeWidth={2}
            strokeLinecap="round"
          />
          <Ellipse cx={9.2} cy={7.8} rx={2.2} ry={1.3} fill={palette.goldAccent} />
          <Ellipse cx={14.8} cy={7.8} rx={2.2} ry={1.3} fill={palette.goldAccent} />
          <Ellipse cx={9} cy={11.8} rx={2.4} ry={1.4} fill={palette.warmAmber} />
          <Ellipse cx={15} cy={11.8} rx={2.4} ry={1.4} fill={palette.warmAmber} />
          <Ellipse cx={9.2} cy={15.8} rx={2.2} ry={1.3} fill={palette.goldAccent} />
          <Ellipse cx={14.8} cy={15.8} rx={2.2} ry={1.3} fill={palette.goldAccent} />
        </Svg>
      );

    case 'legume':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M6.2 17.8C4.2 15.6 4.8 11.4 8.2 8.2C11.4 5 15.6 4.4 17.8 6.4C19.8 8.4 19 12.6 15.8 15.8C12.6 19 8.4 19.8 6.2 17.8Z"
            fill={palette.secondaryLeaf}
          />
          <Circle cx={9.2} cy={14.8} r={1.8} fill={palette.goldAccent} />
          <Circle cx={12.4} cy={11.8} r={1.8} fill={palette.goldAccent} />
          <Circle cx={15.2} cy={8.8} r={1.6} fill={palette.goldAccent} />
        </Svg>
      );

    case 'tuber':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M12 4.2C12 6.2 10.6 7.5 9.2 8.2M12 4.2C13.6 5.6 14.8 6.6 15.4 8"
            fill="none"
            stroke={palette.secondaryLeaf}
            strokeWidth={2}
            strokeLinecap="round"
          />
          <Path
            d="M6.8 13.6C6.8 9.6 9.2 7.8 12.4 7.8C15.6 7.8 17.6 10.2 17.4 14C17.2 17.6 14.6 20 11.4 19.8C8.2 19.6 6.8 17 6.8 13.6Z"
            fill={palette.earthBrown}
          />
          <Line
            x1={9.6}
            y1={12}
            x2={13.8}
            y2={12}
            stroke={palette.earthLight}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
          <Line
            x1={10.2}
            y1={15.6}
            x2={14.4}
            y2={15.6}
            stroke={palette.earthLight}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'vegetable':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M12 4.2V8M9 6.6L12 8L15 6.6"
            fill="none"
            stroke={palette.secondaryLeaf}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Circle cx={12} cy={14} r={6.4} fill={palette.coralAccent} />
          <Path
            d="M8.8 11.4C9.5 10.2 10.8 9.6 12 9.6"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={1.6}
            strokeLinecap="round"
            opacity={0.75}
          />
        </Svg>
      );

    case 'fruit':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M12 4.2L10.4 7.6H13.6L12 4.2Z"
            fill={palette.secondaryLeaf}
          />
          <Path
            d="M4.8 13.6C4.8 17.6 8 20.2 12 20.2C16 20.2 19.2 17.6 19.2 13.6H4.8Z"
            fill={palette.primaryLeaf}
          />
          <Path
            d="M6.8 13.6C6.8 16.4 9.1 18.2 12 18.2C14.9 18.2 17.2 16.4 17.2 13.6H6.8Z"
            fill={palette.coralAccent}
          />
          <Circle cx={10.2} cy={15.4} r={0.8} fill="#FFFFFF" />
          <Circle cx={13.8} cy={15.4} r={0.8} fill="#FFFFFF" />
        </Svg>
      );

    case 'palm_tree':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M11.4 20.2C11.4 16.4 11.8 12.8 12.4 9.4"
            fill="none"
            stroke={palette.earthBrown}
            strokeWidth={2.6}
            strokeLinecap="round"
          />
          <Path
            d="M12.2 9.4C9.8 6.4 6.2 6.2 4.2 8.2C6.8 8.4 9.4 9.2 12.2 9.4Z"
            fill={palette.primaryLeaf}
          />
          <Path
            d="M12.2 9.4C14.6 6.4 18.2 6.2 20.2 8.2C17.6 8.4 15 9.2 12.2 9.4Z"
            fill={palette.secondaryLeaf}
          />
          <Path
            d="M12.2 9.4C10.8 5.4 12.4 3.4 15.2 4.4C13.8 6 13 7.6 12.2 9.4Z"
            fill={palette.secondaryLeaf}
          />
          <Circle cx={11} cy={11.4} r={1.4} fill={palette.goldAccent} />
          <Circle cx={13.6} cy={11.4} r={1.4} fill={palette.warmAmber} />
        </Svg>
      );

    case 'tree_nut':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M12 4.5C9.2 4.5 7 6.8 7 9.8C7 14 9.2 18.8 12 19.8C14.8 18.8 17 14 17 9.8C17 6.8 14.8 4.5 12 4.5Z"
            fill={palette.earthBrown}
          />
          <Path
            d="M12 6.6V17.4"
            stroke={palette.goldAccent}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
          <Path
            d="M12 4.5C13.2 3.4 15 3.4 16 4.4"
            fill="none"
            stroke={palette.secondaryLeaf}
            strokeWidth={1.8}
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'leaf_crop':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M5.5 18.5C5.5 11.4 10.4 5.5 18.5 5.5C18.5 13.6 12.6 18.5 5.5 18.5Z"
            fill={palette.secondaryLeaf}
          />
          <Path
            d="M5.5 18.5L14.5 9.5"
            stroke={palette.goldAccent}
            strokeWidth={1.8}
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'land_plot':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M4 17.5L8.2 7.5H15.8L20 17.5H4Z"
            fill={palette.primaryLeaf}
          />
          <Rect x={8.2} y={10.2} width={7.6} height={1.8} rx={0.9} fill={palette.goldAccent} />
          <Rect x={6.8} y={13.6} width={10.4} height={1.8} rx={0.9} fill={palette.secondaryLeaf} />
        </Svg>
      );
  }
}
