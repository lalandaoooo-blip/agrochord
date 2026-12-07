import type { AgrochordIconKind } from '@agrochord/types';
import { memo } from 'react';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import {
  renderCropPlantationGlyph,
} from '@/components/shared/icons/crop-plantation-icons';
import { getAgrochordIconPalette } from '@/components/shared/icons/icon-palette';
import {
  renderLivestockGlyph,
} from '@/components/shared/icons/livestock-icons';
import { resolveProductIconKind } from '@/components/shared/icons/product-icon-map';
import { useAppTheme } from '@/hooks/use-app-theme';

interface AgrochordIconProps {
  kind: AgrochordIconKind;
  size?: number;
}

interface ProductIconProps {
  assetId: string;
  size?: number;
}

export const AgrochordIcon = memo(function AgrochordIcon({
  kind,
  size = 24,
}: AgrochordIconProps) {
  const { isDark } = useAppTheme();
  const palette = getAgrochordIconPalette(isDark);

  switch (kind) {
    case 'cattle':
    case 'goat':
    case 'pig':
    case 'poultry':
    case 'egg':
    case 'fish':
    case 'shrimp':
    case 'honey_bee':
    case 'snail':
    case 'rabbit':
    case 'camel':
      return renderLivestockGlyph({ kind, size, palette });

    case 'maize':
    case 'grain':
    case 'legume':
    case 'tuber':
    case 'vegetable':
    case 'fruit':
    case 'palm_tree':
    case 'tree_nut':
    case 'leaf_crop':
    case 'land_plot':
      return renderCropPlantationGlyph({ kind, size, palette });

    case 'breeding_bonus':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect
            x={4}
            y={10}
            width={16}
            height={10}
            rx={2}
            fill={palette.primaryLeaf}
          />
          <Rect
            x={3}
            y={7.5}
            width={18}
            height={3.5}
            rx={1.2}
            fill={palette.secondaryLeaf}
          />
          <Rect
            x={10.8}
            y={7.5}
            width={2.4}
            height={12.5}
            fill={palette.goldAccent}
          />
          <Path
            d="M12 7.5C12 5.4 9.5 4 8.2 5.2C7.2 6.2 8.8 7.5 12 7.5Z"
            fill={palette.goldAccent}
          />
          <Path
            d="M12 7.5C12 5.4 14.5 4 15.8 5.2C16.8 6.2 15.2 7.5 12 7.5Z"
            fill={palette.goldAccent}
          />
        </Svg>
      );

    case 'land_crop':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect
            x={5}
            y={6.5}
            width={7}
            height={6}
            rx={1.2}
            fill={palette.secondaryLeaf}
          />
          <Rect
            x={15.5}
            y={7.5}
            width={2}
            height={4}
            rx={0.8}
            fill={palette.primaryLeaf}
          />
          <Path
            d="M4 11.5H17.5C18.9 11.5 20 12.6 20 14V16H4V11.5Z"
            fill={palette.primaryLeaf}
          />
          <Circle
            cx={7.8}
            cy={17}
            r={3.6}
            fill={palette.primaryLeaf}
            stroke="#FFFFFF"
            strokeWidth={1.2}
          />
          <Circle cx={7.8} cy={17} r={1.3} fill={palette.goldAccent} />
          <Circle
            cx={17.2}
            cy={17.8}
            r={2.6}
            fill={palette.primaryLeaf}
            stroke="#FFFFFF"
            strokeWidth={1.2}
          />
          <Circle cx={17.2} cy={17.8} r={0.9} fill={palette.goldAccent} />
        </Svg>
      );

    case 'top_up':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect
            x={3}
            y={5.5}
            width={18}
            height={13}
            rx={2.5}
            fill={palette.cardSurface}
          />
          <Rect x={3} y={8.5} width={18} height={3} fill={palette.secondaryLeaf} />
          <Rect
            x={5.5}
            y={13.5}
            width={4.2}
            height={2.8}
            rx={0.7}
            fill={palette.goldAccent}
          />
          <Line
            x1={12.5}
            y1={15}
            x2={18.5}
            y2={15}
            stroke={palette.subtleLine}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'withdrawal':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx={12} cy={12} r={9} fill={palette.primaryLeaf} />
          <Path
            d="M8.5 15.5L15.5 8.5M15.5 8.5H10M15.5 8.5V14"
            stroke="#FFFFFF"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'shop_order':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M4.5 10H19.5L18 18.5C17.8 19.4 17.1 20 16.2 20H7.8C6.9 20 6.2 19.4 6 18.5L4.5 10Z"
            fill={palette.primaryLeaf}
          />
          <Path
            d="M8.5 10L10.5 5.5M15.5 10L13.5 5.5"
            stroke={palette.goldAccent}
            strokeWidth={2}
            strokeLinecap="round"
          />
          <Rect
            x={3.5}
            y={9.5}
            width={17}
            height={2.5}
            rx={1.2}
            fill={palette.secondaryLeaf}
          />
        </Svg>
      );

    case 'capital_protection':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M12 2.8L4.5 5.8V11.6C4.5 16.3 7.7 20.1 12 21.4C16.3 20.1 19.5 16.3 19.5 11.6V5.8L12 2.8Z"
            fill={palette.secondaryLeaf}
          />
          <Path
            d="M9 12.2L11.2 14.4L15.6 9.8"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'price_alert':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M12 3.2C8.6 3.2 6.2 5.8 6.2 9.2V13.4L4.6 15.6C4.2 16.2 4.6 17 5.4 17H18.6C19.4 17 19.8 16.2 19.4 15.6L17.8 13.4V9.2C17.8 5.8 15.4 3.2 12 3.2Z"
            fill={palette.primaryLeaf}
          />
          <Circle cx={12} cy={19} r={2} fill={palette.goldAccent} />
          <Circle cx={17.2} cy={6.2} r={2.4} fill={palette.goldAccent} />
        </Svg>
      );

    case 'farm_update':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect
            x={3.8}
            y={5.5}
            width={16.4}
            height={14.5}
            rx={2.8}
            fill={palette.warmAmber}
          />
          <Rect
            x={3.8}
            y={5.5}
            width={16.4}
            height={4.4}
            rx={2.2}
            fill={palette.primaryLeaf}
          />
          <Line
            x1={8.2}
            y1={3.5}
            x2={8.2}
            y2={7}
            stroke={palette.goldAccent}
            strokeWidth={2}
            strokeLinecap="round"
          />
          <Line
            x1={15.8}
            y1={3.5}
            x2={15.8}
            y2={7}
            stroke={palette.goldAccent}
            strokeWidth={2}
            strokeLinecap="round"
          />
          <Path
            d="M9.4 14.6L11.2 16.4L15 12.6"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
  }
});

export const ProductIcon = memo(function ProductIcon({
  assetId,
  size = 24,
}: ProductIconProps) {
  const iconKind = resolveProductIconKind(assetId);
  return <AgrochordIcon kind={iconKind} size={size} />;
});
