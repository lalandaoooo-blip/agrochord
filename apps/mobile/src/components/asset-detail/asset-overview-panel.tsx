import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import {
  type AssetChartTimeframe,
  type AssetDetailData,
  type AssetTimeframeSeries,
  formatNaira,
  type PriceSourceWeight,
} from '@agrochord/types';
import { useRouter } from 'expo-router';
import { ArrowRight, Info, Sprout, Trees } from 'lucide-react-native';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import { PriceCompositionDonut } from '@/components/asset-detail/price-composition-donut';
import { SparklineChart } from '@/components/sparkline-chart';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { ASSET_CHART_TIMEFRAMES } from '@/hooks/use-asset-detail';

interface AssetOverviewPanelProps {
  asset: AssetDetailData;
  activeSeries: AssetTimeframeSeries;
  selectedTimeframe: AssetChartTimeframe;
  onSelectTimeframe: (timeframe: AssetChartTimeframe) => void;
  onPressSeeChartDetails: () => void;
}

function createOverviewStyles(colors: AgrochordThemeColors) {
  return {
    container: {
      gap: AGROCHORD_SPACING.md,
    },
    performanceSection: {
      gap: AGROCHORD_SPACING.xs,
    },
    sectionHeaderRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    sectionTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    seeDetailsButton: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
    },
    seeDetailsText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
    },
    priceHeadline: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xxl - 2,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xxl - 2,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
      letterSpacing: -0.4,
    },
    deltaPositive: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs + 2,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    deltaNegative: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs + 2,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.error,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    chartContainer: {
      marginTop: AGROCHORD_SPACING.xs,
      alignItems: 'center' as const,
    },
    timeframeRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.xxs + 2,
      marginTop: AGROCHORD_SPACING.xxs,
    },
    timeframePill: {
      flex: 1,
      paddingVertical: AGROCHORD_SPACING.xxs + 3,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    timeframePillActive: {
      backgroundColor: colors.primary,
    },
    timeframeLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: colors.textSecondary,
    },
    timeframeLabelActive: {
      color: colors.textOnPrimary,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
    },
    landNoticeCard: {
      backgroundColor: colors.surfaceSecondary,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.sm + 2,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    landNoticeTextWrap: {
      flex: 1,
      gap: 2,
    },
    landNoticeTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    landNoticeSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      color: colors.textSecondary,
    },
    compositionCard: {
      width: '100%' as const,
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.md,
    },
    compositionHeaderRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    cardHeaderInline: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 6,
    },
    cardTitleSmall: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      flexShrink: 1,
    },
    compositionBody: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.md,
    },
    legendColumn: {
      flex: 1,
      gap: 6,
    },
    legendRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: 8,
    },
    legendLeft: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 6,
      flex: 1,
    },
    dotForest: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.brandForest,
    },
    dotSuccess: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.success,
    },
    dotAccent: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.accent,
    },
    dotMuted: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.textMuted,
    },
    legendLabel: {
      fontSize: 13,
      lineHeight: 17,
      color: colors.textSecondary,
      flexShrink: 1,
    },
    legendPercent: {
      fontSize: 13,
      lineHeight: 17,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    compositionFooterText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      color: colors.textMuted,
    },
    landGuideCard: {
      backgroundColor: colors.surfaceSecondary,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm,
    },
    tagListRow: {
      flexDirection: 'row' as const,
      flexWrap: 'wrap' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    plantableTag: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.pill,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: AGROCHORD_SPACING.sm,
      paddingVertical: 5,
    },
    plantableTagText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 15,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    graceCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: 4,
    },
    policyRowsCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.xs + 4,
    },
    policyRow: {
      flexDirection: 'row' as const,
      alignItems: 'flex-start' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    policyLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      color: colors.textSecondary,
    },
    policyValue: {
      flex: 1,
      textAlign: 'right' as const,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
  };
}

function getDotStyle(
  tone: PriceSourceWeight['tone'],
  styles: ReturnType<typeof createOverviewStyles>,
) {
  switch (tone) {
    case 'forest':
      return styles.dotForest;
    case 'success':
      return styles.dotSuccess;
    case 'accent':
      return styles.dotAccent;
    case 'muted':
      return styles.dotMuted;
  }
}

export function AssetOverviewPanel({
  asset,
  activeSeries,
  selectedTimeframe,
  onSelectTimeframe,
  onPressSeeChartDetails,
}: AssetOverviewPanelProps) {
  const router = useRouter();
  const { width: windowWidth } = useWindowDimensions();
  const { colors, isDark } = useAppTheme();
  const overviewStyles = useThemedStyles(createOverviewStyles);

  const chartWidth =
    windowWidth > 0
      ? Math.max(windowWidth - AGROCHORD_SPACING.md * 2, 260)
      : 328;

  if (asset.category === 'Land') {
    return (
      <View style={overviewStyles.container}>
        <View style={overviewStyles.landGuideCard}>
          <Text style={overviewStyles.sectionTitle}>
            Land Capacity & Crop Mixing
          </Text>
          <Text style={overviewStyles.landNoticeSubtitle}>
            Each crop unit consumes Land Units (LU) on your active land. Mix
            different crops anytime within your {asset.landCapacityUnits} LU
            capacity ({asset.landAreaSqm} sqm).
          </Text>

          {asset.plantableExamples && asset.plantableExamples.length > 0 ? (
            <View style={overviewStyles.tagListRow}>
              {asset.plantableExamples.map((example) => (
                <View key={example} style={overviewStyles.plantableTag}>
                  <Text style={overviewStyles.plantableTagText}>{example}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>

        <View style={overviewStyles.graceCard}>
          <Text style={overviewStyles.cardTitleSmall}>
            Monthly Renewal & 60-Day Grace Rule
          </Text>
          <Text style={overviewStyles.landNoticeSubtitle}>
            If a monthly renewal is missed, you have 60 days before the land is
            reassigned, with reminders sent on days 50, 55, and 58.
          </Text>
        </View>
      </View>
    );
  }

  const hasTrend = activeSeries.changePercent !== 0;
  const hasChartVariation =
    activeSeries.points.length >= 2 &&
    Math.max(...activeSeries.points) > Math.min(...activeSeries.points);
  const isPositive = activeSeries.changePercent > 0;
  const chartColor = isPositive ? colors.success : colors.error;
  const formattedDelta = isPositive
    ? `▲ +${activeSeries.changePercent.toFixed(1)}% (${formatNaira(activeSeries.changeAmountKobo).replace('.00', '')})`
    : `▼ ${activeSeries.changePercent.toFixed(1)}% (-${formatNaira(Math.abs(activeSeries.changeAmountKobo)).replace('.00', '')})`;

  return (
    <View style={overviewStyles.container}>
      <View style={overviewStyles.performanceSection}>
        <View style={overviewStyles.sectionHeaderRow}>
          <Text style={overviewStyles.sectionTitle}>Price Performance</Text>
          <Pressable
            onPress={onPressSeeChartDetails}
            style={overviewStyles.seeDetailsButton}
          >
            <Text style={overviewStyles.seeDetailsText}>See Details</Text>
            <ArrowRight color={colors.success} size={14} strokeWidth={2.4} />
          </Pressable>
        </View>

        <Text selectable style={overviewStyles.priceHeadline}>
          {formatNaira(asset.unitPriceKobo).replace('.00', '')}
        </Text>

        {hasTrend ? (
          <Text
            style={
              isPositive
                ? overviewStyles.deltaPositive
                : overviewStyles.deltaNegative
            }
          >
            {formattedDelta}
          </Text>
        ) : null}

        {hasChartVariation ? (
          <View style={overviewStyles.chartContainer}>
            <SparklineChart
              points={activeSeries.points}
              width={chartWidth}
              height={112}
              strokeColor={chartColor}
              strokeWidth={2.5}
              showAreaFill
              showEndDot
            />
          </View>
        ) : null}

        <View style={overviewStyles.timeframeRow}>
          {ASSET_CHART_TIMEFRAMES.map((timeframe) => {
            const isActive = timeframe === selectedTimeframe;
            return (
              <Pressable
                key={timeframe}
                onPress={() => onSelectTimeframe(timeframe)}
                style={[
                  overviewStyles.timeframePill,
                  isActive ? overviewStyles.timeframePillActive : null,
                ]}
              >
                <Text
                  style={[
                    overviewStyles.timeframeLabel,
                    isActive ? overviewStyles.timeframeLabelActive : null,
                  ]}
                >
                  {timeframe}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {asset.category === 'Crops' && asset.requiredLandUnits !== undefined ? (
        <Pressable
          onPress={() => router.push('/land/manage')}
          style={overviewStyles.landNoticeCard}
        >
          <Sprout
            color={isDark ? colors.accent : colors.brandForest}
            size={20}
          />
          <View style={overviewStyles.landNoticeTextWrap}>
            <Text style={overviewStyles.landNoticeTitle}>
              Needs {asset.requiredLandUnits} LU per unit
            </Text>
            <Text style={overviewStyles.landNoticeSubtitle}>
              {(asset.userTotalLandUnits ?? 0) === 0
                ? 'No land yet · Buy Land'
                : `${asset.userFreeLandUnits ?? 0} of ${asset.userTotalLandUnits} LU free · Manage Land`}
            </Text>
          </View>
          <ArrowRight color={colors.textSecondary} size={16} />
        </Pressable>
      ) : null}

      {asset.category === 'Plantations' ? (
        <>
          <View style={overviewStyles.landNoticeCard}>
            <Trees
              color={isDark ? colors.accent : colors.brandForest}
              size={20}
            />
            <View style={overviewStyles.landNoticeTextWrap}>
              <Text style={overviewStyles.landNoticeTitle}>
                Established Plantation Lease · No Land Plan Required
              </Text>
              <Text style={overviewStyles.landNoticeSubtitle}>
                Each unit leases {asset.treesPerUnit ?? 5} mature trees (
                {asset.unitAreaSqm ?? 350} sqm) for 1–3 years. Every harvest from
                your leased trees belongs to you until expiry.
              </Text>
            </View>
          </View>

          <View style={overviewStyles.policyRowsCard}>
            <View style={overviewStyles.policyRow}>
              <Text style={overviewStyles.policyLabel}>Yearly payout</Text>
              <Text style={overviewStyles.policyValue}>
                After each harvest is sold
              </Text>
            </View>
            <View style={overviewStyles.policyRow}>
              <Text style={overviewStyles.policyLabel}>Land use</Text>
              <Text style={overviewStyles.policyValue}>
                Included (No Land Plan needed)
              </Text>
            </View>
            <View style={overviewStyles.policyRow}>
              <Text style={overviewStyles.policyLabel}>Early exit</Text>
              <Text style={overviewStyles.policyValue}>
                {asset.earlyExitPolicy ??
                  'Resell remaining lease to other investors (fee shown first)'}
              </Text>
            </View>
            <View style={overviewStyles.policyRow}>
              <Text style={overviewStyles.policyLabel}>Insurance</Text>
              <Text style={overviewStyles.policyValue}>
                5%, included in lease price
              </Text>
            </View>
          </View>
        </>
      ) : null}

      <View style={overviewStyles.compositionCard}>
        <View style={overviewStyles.compositionHeaderRow}>
          <View style={overviewStyles.cardHeaderInline}>
            <Text style={overviewStyles.cardTitleSmall}>Price Composition</Text>
            <Info color={colors.textMuted} size={14} />
          </View>
        </View>

        <View style={overviewStyles.compositionBody}>
          <PriceCompositionDonut
            items={asset.priceComposition}
            size={76}
            strokeWidth={11}
          />

          <View style={overviewStyles.legendColumn}>
            {asset.priceComposition.map((source) => (
              <View key={source.id} style={overviewStyles.legendRow}>
                <View style={overviewStyles.legendLeft}>
                  <View style={getDotStyle(source.tone, overviewStyles)} />
                  <Text style={overviewStyles.legendLabel} numberOfLines={1}>
                    {source.label}
                  </Text>
                </View>
                <Text style={overviewStyles.legendPercent}>
                  {source.percentage}%
                </Text>
              </View>
            ))}
          </View>
        </View>

        <Text style={overviewStyles.compositionFooterText}>
          Updated {asset.priceUpdatedDate} · {asset.priceUpdatedTime}
        </Text>
      </View>
    </View>
  );
}
