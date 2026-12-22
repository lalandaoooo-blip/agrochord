import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import {
  formatNaira,
  type HoldingPerformanceSeries,
  type HoldingPerformanceTimeframe,
} from '@agrochord/types';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react-native';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import { SparklineChart } from '@/components/sparkline-chart';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { HOLDING_PERFORMANCE_TIMEFRAMES } from '@/hooks/use-holding-detail';

interface HoldingPerformanceCardProps {
  activePerformance: HoldingPerformanceSeries;
  selectedTimeframe: HoldingPerformanceTimeframe;
  onSelectTimeframe: (timeframe: HoldingPerformanceTimeframe) => void;
}

function createPerformanceCardStyles(colors: AgrochordThemeColors) {
  return {
    card: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.xl,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.md,
      boxShadow: '0 2px 10px rgba(16, 61, 43, 0.05)',
    },
    cardTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    middleRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    statsColumn: {
      flex: 1,
      gap: 2,
    },
    percentRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
    },
    percentValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xxl + 2,
      lineHeight: 32,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.success,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
      letterSpacing: -0.4,
    },
    percentValueNegative: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xxl + 2,
      lineHeight: 32,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.error,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
      letterSpacing: -0.4,
    },
    percentValueNeutral: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xxl + 2,
      lineHeight: 32,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textSecondary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
      letterSpacing: -0.4,
    },
    amountGain: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
      paddingLeft: 26,
    },
    amountGainNegative: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.error,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
      paddingLeft: 26,
    },
    subtitleCaption: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs + 2,
      color: colors.textSecondary,
      paddingLeft: 26,
    },
    subtitleCaptionFlush: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs + 2,
      color: colors.textSecondary,
    },
    chartContainer: {
      alignItems: 'flex-end' as const,
      justifyContent: 'center' as const,
    },
    timeframeRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    timeframePill: {
      flex: 1,
      paddingVertical: AGROCHORD_SPACING.xs + 2,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    timeframePillActive: {
      backgroundColor: colors.primary,
    },
    timeframeLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    timeframeLabelActive: {
      color: colors.textOnPrimary,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
    },
  };
}

export function HoldingPerformanceCard({
  activePerformance,
  selectedTimeframe,
  onSelectTimeframe,
}: HoldingPerformanceCardProps) {
  const { width: windowWidth } = useWindowDimensions();
  const { colors } = useAppTheme();
  const perfStyles = useThemedStyles(createPerformanceCardStyles);

  const chartWidth =
    windowWidth > 0
      ? Math.min(168, Math.max(120, Math.round(windowWidth * 0.38)))
      : 146;

  const hasTrend =
    activePerformance.changePercent !== 0 ||
    activePerformance.changeAmountKobo !== 0;
  const isPositive = activePerformance.changePercent >= 0;
  const trendColor = isPositive ? colors.success : colors.error;
  const formattedGain = `${isPositive ? '+' : '-'}${formatNaira(Math.abs(activePerformance.changeAmountKobo)).replace('.00', '')}`;

  return (
    <View style={perfStyles.card}>
      <Text style={perfStyles.cardTitle}>Performance</Text>

      <View style={perfStyles.middleRow}>
        <View style={perfStyles.statsColumn}>
          {hasTrend ? (
            <>
              <View style={perfStyles.percentRow}>
                {isPositive ? (
                  <ArrowUpRight
                    color={trendColor}
                    size={22}
                    strokeWidth={2.6}
                  />
                ) : (
                  <ArrowDownRight
                    color={trendColor}
                    size={22}
                    strokeWidth={2.6}
                  />
                )}
                <Text
                  style={
                    isPositive
                      ? perfStyles.percentValue
                      : perfStyles.percentValueNegative
                  }
                >
                  {isPositive ? '+' : ''}
                  {activePerformance.changePercent.toFixed(1)}%
                </Text>
              </View>
              <Text
                style={
                  isPositive
                    ? perfStyles.amountGain
                    : perfStyles.amountGainNegative
                }
              >
                ({formattedGain})
              </Text>
              <Text style={perfStyles.subtitleCaption}>vs purchase price</Text>
            </>
          ) : (
            <>
              <Text style={perfStyles.percentValueNeutral}>0.0%</Text>
              <Text style={perfStyles.subtitleCaptionFlush}>No change yet</Text>
            </>
          )}
        </View>

        {hasTrend ? (
          <View style={perfStyles.chartContainer}>
            <SparklineChart
              points={activePerformance.points}
              width={chartWidth}
              height={74}
              strokeColor={trendColor}
              strokeWidth={2.6}
              showAreaFill
              showEndDot
            />
          </View>
        ) : null}
      </View>

      <View style={perfStyles.timeframeRow}>
        {HOLDING_PERFORMANCE_TIMEFRAMES.map((timeframe) => {
          const isActive = timeframe === selectedTimeframe;
          return (
            <Pressable
              key={timeframe}
              onPress={() => onSelectTimeframe(timeframe)}
              style={[
                perfStyles.timeframePill,
                isActive ? perfStyles.timeframePillActive : null,
              ]}
            >
              <Text
                style={[
                  perfStyles.timeframeLabel,
                  isActive ? perfStyles.timeframeLabelActive : null,
                ]}
              >
                {timeframe}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
