import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import {
  formatNaira,
  type MarketAssetRow as MarketAssetRowData,
} from '@agrochord/types';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SparklineChart } from '@/components/sparkline-chart';
import { ASSET_IMAGES } from '@/constants/asset-images';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

interface MarketAssetRowProps {
  asset: MarketAssetRowData;
  isLast: boolean;
  onPress: () => void;
}

function createRowStyles(colors: AgrochordThemeColors) {
  return {
    rowWrapper: {
      backgroundColor: colors.surface,
    },
    rowContent: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingVertical: AGROCHORD_SPACING.sm + 2,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    hairlineDivider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
      opacity: 0.45,
      marginHorizontal: AGROCHORD_SPACING.md,
    },
    thumbnail: {
      width: 54,
      height: 54,
      borderRadius: AGROCHORD_RADII.md,
      backgroundColor: colors.surfaceSecondary,
    },
    detailsColumn: {
      flex: 1,
      gap: 2,
    },
    titleLine: {
      flexDirection: 'row' as const,
      alignItems: 'baseline' as const,
      gap: 6,
    },
    assetName: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 21,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
      flexShrink: 1,
    },
    priceRow: {
      flexDirection: 'row' as const,
      alignItems: 'baseline' as const,
      gap: 2,
    },
    assetPrice: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    priceSuffix: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: colors.textMuted,
    },
    landSpecText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    deltaPositive: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    deltaNegative: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.error,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    deltaRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 6,
    },
    regionBadgeText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      color: colors.textMuted,
      flexShrink: 1,
    },
    riskTagPill: {
      paddingHorizontal: 6,
      paddingVertical: 1,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surfaceSecondary,
    },
    riskTagText: {
      fontSize: 10,
      lineHeight: 14,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textSecondary,
    },
    chartColumn: {
      alignItems: 'flex-end' as const,
      gap: 3,
    },
    capacityPill: {
      paddingHorizontal: AGROCHORD_SPACING.sm,
      paddingVertical: 5,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    capacityPillText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 15,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    timeframeCaption: {
      fontSize: 10,
      lineHeight: 12,
      color: colors.textMuted,
    },
  };
}

export function MarketAssetRow({
  asset,
  isLast,
  onPress,
}: MarketAssetRowProps) {
  const { colors } = useAppTheme();
  const rowStyles = useThemedStyles(createRowStyles);

  const isLandPlan = asset.category === 'Land';
  const isPlantation = asset.category === 'Plantations';
  const hasTrend = asset.changePercent !== 0;
  const isPositive = asset.changePercent > 0;
  const chartColor = isPositive ? colors.success : colors.error;
  const formattedDelta = isPositive
    ? `▲ +${asset.changePercent.toFixed(1)}%`
    : `▼ ${asset.changePercent.toFixed(1)}%`;

  return (
    <View style={rowStyles.rowWrapper}>
      <Pressable onPress={onPress} style={rowStyles.rowContent}>
        <Image
          source={ASSET_IMAGES[asset.imageKey]}
          style={rowStyles.thumbnail}
          contentFit="cover"
        />

        <View style={rowStyles.detailsColumn}>
          <View style={rowStyles.titleLine}>
            <Text style={rowStyles.assetName} numberOfLines={1}>
              {asset.name}
            </Text>
          </View>

          <View style={rowStyles.priceRow}>
            <Text selectable style={rowStyles.assetPrice} numberOfLines={1}>
              {formatNaira(asset.unitPriceKobo).replace('.00', '')}
            </Text>
            {asset.priceSuffix ? (
              <Text style={rowStyles.priceSuffix}>{asset.priceSuffix}</Text>
            ) : null}
          </View>

          {isLandPlan && asset.subtitle ? (
            <Text style={rowStyles.landSpecText} numberOfLines={1}>
              {asset.subtitle}
            </Text>
          ) : (
            <View style={rowStyles.deltaRow}>
              {hasTrend ? (
                <Text
                  style={
                    isPositive ? rowStyles.deltaPositive : rowStyles.deltaNegative
                  }
                >
                  {formattedDelta}
                </Text>
              ) : null}
              <View style={rowStyles.riskTagPill}>
                <Text style={rowStyles.riskTagText}>
                  {asset.riskLevel.replace(' Risk', '')}
                </Text>
              </View>
              {asset.regionTag ? (
                <Text style={rowStyles.regionBadgeText} numberOfLines={1}>
                  · {asset.regionTag}
                </Text>
              ) : null}
            </View>
          )}
        </View>

        <View style={rowStyles.chartColumn}>
          {isLandPlan && asset.landCapacityUnits !== undefined ? (
            <View style={rowStyles.capacityPill}>
              <Text style={rowStyles.capacityPillText}>
                {asset.landCapacityUnits} LU
              </Text>
            </View>
          ) : isPlantation && asset.treesPerUnit !== undefined ? (
            <View style={rowStyles.capacityPill}>
              <Text style={rowStyles.capacityPillText}>
                {asset.treesPerUnit} trees
              </Text>
            </View>
          ) : hasTrend ? (
            <SparklineChart
              points={asset.sparklinePoints}
              width={76}
              height={32}
              strokeColor={chartColor}
              strokeWidth={2}
              showAreaFill
              showEndDot
            />
          ) : null}
          <Text style={rowStyles.timeframeCaption}>
            {isPlantation ? '1–3 yr lease' : asset.timeframeCaption}
          </Text>
        </View>
      </Pressable>

      {!isLast ? <View style={rowStyles.hairlineDivider} /> : null}
    </View>
  );
}
