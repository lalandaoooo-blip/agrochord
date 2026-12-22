import {
  AGROCHORD_PALETTE,
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import type { MarketCapSummary } from '@agrochord/types';
import { Text, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

interface MarketCapCardProps {
  summary: MarketCapSummary;
}

const CHART_WIDTH = 136;
const CHART_HEIGHT = 54;

function createMarketCapStyles(colors: AgrochordThemeColors) {
  return {
    headerExtension: {
      backgroundColor: colors.brandForest,
      paddingTop: AGROCHORD_SPACING.xxs,
      marginTop: -2,
    },
    cardPaddingWrap: {
      paddingHorizontal: AGROCHORD_SPACING.md,
    },
    capCard: {
      backgroundColor: colors.brandDeep,
      borderRadius: AGROCHORD_RADII.xl,
      borderCurve: 'continuous' as const,
      paddingHorizontal: AGROCHORD_SPACING.md + 2,
      paddingVertical: AGROCHORD_SPACING.md,
      flexDirection: 'row' as const,
      alignItems: 'flex-end' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.sm,
      boxShadow: '0 6px 16px rgba(9, 47, 32, 0.2)',
    },
    leftColumn: {
      gap: AGROCHORD_SPACING.xxs,
    },
    capLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: AGROCHORD_PALETTE.sageBackground,
    },
    capAmount: {
      fontSize: 26,
      lineHeight: 32,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: AGROCHORD_PALETTE.white,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
      letterSpacing: -0.4,
    },
    capDelta: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    capDeltaNegative: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.error,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    rightColumn: {
      alignItems: 'flex-end' as const,
      gap: AGROCHORD_SPACING.xxs,
    },
    timeframeTag: {
      paddingHorizontal: AGROCHORD_SPACING.xs,
      paddingVertical: 2,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.brandForest,
    },
    timeframeText: {
      fontSize: 10,
      lineHeight: 12,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: AGROCHORD_PALETTE.sageBackground,
    },
    sheetTopCurve: {
      height: 20,
      marginTop: AGROCHORD_SPACING.md,
      backgroundColor: colors.surface,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
    },
  };
}

export function MarketCapCard({ summary }: MarketCapCardProps) {
  const { colors } = useAppTheme();
  const capStyles = useThemedStyles(createMarketCapStyles);

  const hasChange = summary.changePercent !== 0;
  const isPositive = summary.changePercent > 0;
  const hasChartData =
    summary.barSeries.length > 0 &&
    summary.barSeries.some((barValue) => barValue > 0);
  const maxValue = hasChartData ? Math.max(...summary.barSeries, 1) : 1;
  const barCount = summary.barSeries.length;
  const barGap = 4;
  const barWidth =
    barCount > 0
      ? (CHART_WIDTH - barGap * Math.max(barCount - 1, 0)) / barCount
      : 8;

  return (
    <View style={capStyles.headerExtension}>
      <View style={capStyles.cardPaddingWrap}>
        <View style={capStyles.capCard}>
          <View style={capStyles.leftColumn}>
            <Text style={capStyles.capLabel}>Market Cap</Text>
            <Text selectable style={capStyles.capAmount}>
              {summary.totalCapLabel}
            </Text>
            {hasChange ? (
              <Text
                style={
                  isPositive ? capStyles.capDelta : capStyles.capDeltaNegative
                }
              >
                {isPositive
                  ? `▲ +${summary.changePercent.toFixed(1)}%`
                  : `▼ ${summary.changePercent.toFixed(1)}%`}
              </Text>
            ) : null}
          </View>

          <View style={capStyles.rightColumn}>
            <View style={capStyles.timeframeTag}>
              <Text style={capStyles.timeframeText}>
                {summary.timeframeLabel}
              </Text>
            </View>

            {hasChartData ? (
              <Svg
                width={CHART_WIDTH}
                height={CHART_HEIGHT}
                viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
              >
                {summary.barSeries.map((barValue, index) => {
                  const normalizedHeight = Math.max(
                    (barValue / maxValue) * (CHART_HEIGHT - 4),
                    6,
                  );
                  const coordinateX = index * (barWidth + barGap);
                  const coordinateY = CHART_HEIGHT - normalizedHeight;
                  const opacity =
                    0.42 + (index / Math.max(barCount - 1, 1)) * 0.58;

                  return (
                    <Rect
                      key={`${index}-${barValue}`}
                      x={coordinateX}
                      y={coordinateY}
                      width={barWidth}
                      height={normalizedHeight}
                      rx={2}
                      fill={isPositive ? colors.success : colors.error}
                      fillOpacity={opacity}
                    />
                  );
                })}
              </Svg>
            ) : null}
          </View>
        </View>
      </View>

      <View style={capStyles.sheetTopCurve} />
    </View>
  );
}
