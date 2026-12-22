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
  type PriceAlertDirection,
} from '@agrochord/types';
import { BellRing } from 'lucide-react-native';
import {
  Pressable,
  Switch,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { SparklineChart } from '@/components/sparkline-chart';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { ASSET_CHART_TIMEFRAMES } from '@/hooks/use-asset-detail';

interface AssetPriceChartPanelProps {
  asset: AssetDetailData;
  activeSeries: AssetTimeframeSeries;
  selectedTimeframe: AssetChartTimeframe;
  onSelectTimeframe: (timeframe: AssetChartTimeframe) => void;
  isPriceAlertEnabled: boolean;
  onTogglePriceAlert: () => void;
  priceAlertTargetNaira: string;
  onChangePriceAlertTarget: (rawText: string) => void;
  priceAlertDirection: PriceAlertDirection;
  onSelectPriceAlertDirection: (direction: PriceAlertDirection) => void;
}

function createPriceChartStyles(colors: AgrochordThemeColors) {
  return {
    container: {
      gap: AGROCHORD_SPACING.md,
    },
    chartCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm,
    },
    chartHeader: {
      flexDirection: 'row' as const,
      alignItems: 'baseline' as const,
      justifyContent: 'space-between' as const,
    },
    priceHeadline: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xxl - 2,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xxl - 2,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    deltaPositive: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    deltaNegative: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.error,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    timeframeRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.xxs + 2,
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
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: colors.textSecondary,
    },
    timeframeLabelActive: {
      color: colors.textOnPrimary,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
    },
    statsCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      flexDirection: 'row' as const,
      justifyContent: 'space-between' as const,
    },
    statCell: {
      flex: 1,
      gap: 4,
      alignItems: 'center' as const,
    },
    statLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      color: colors.textMuted,
    },
    statValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    alertCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm,
    },
    alertTopRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    alertTextWrap: {
      flex: 1,
      gap: 2,
    },
    alertTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    alertSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      color: colors.textSecondary,
    },
    alertConfigRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
      paddingTop: AGROCHORD_SPACING.xxs,
    },
    directionPill: {
      paddingHorizontal: AGROCHORD_SPACING.sm,
      paddingVertical: 7,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    directionPillActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    directionText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textSecondary,
    },
    directionTextActive: {
      color: colors.textOnPrimary,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
    },
    targetInputWrap: {
      flex: 1,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      backgroundColor: colors.surfaceSecondary,
      borderRadius: AGROCHORD_RADII.md,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: AGROCHORD_SPACING.sm,
      height: 36,
      gap: 4,
    },
    targetCurrency: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textSecondary,
    },
    targetInput: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
      paddingVertical: 0,
    },
  };
}

export function AssetPriceChartPanel({
  asset,
  activeSeries,
  selectedTimeframe,
  onSelectTimeframe,
  isPriceAlertEnabled,
  onTogglePriceAlert,
  priceAlertTargetNaira,
  onChangePriceAlertTarget,
  priceAlertDirection,
  onSelectPriceAlertDirection,
}: AssetPriceChartPanelProps) {
  const { width: windowWidth } = useWindowDimensions();
  const { colors, isDark } = useAppTheme();
  const chartStyles = useThemedStyles(createPriceChartStyles);

  const chartWidth =
    windowWidth > 0
      ? Math.max(windowWidth - AGROCHORD_SPACING.md * 4, 240)
      : 296;

  const hasTrend = activeSeries.changePercent !== 0;
  const hasChartVariation =
    activeSeries.points.length >= 2 &&
    Math.max(...activeSeries.points) > Math.min(...activeSeries.points);
  const isPositive = activeSeries.changePercent > 0;
  const strokeColor = isPositive ? colors.success : colors.error;
  const parsedAlertNumber = Number.parseInt(priceAlertTargetNaira || '0', 10);
  const formattedAlertPreview =
    parsedAlertNumber > 0
      ? formatNaira(parsedAlertNumber * 100).replace('.00', '')
      : '₦0';

  return (
    <View style={chartStyles.container}>
      <View style={chartStyles.chartCard}>
        <View style={chartStyles.chartHeader}>
          <Text selectable style={chartStyles.priceHeadline}>
            {formatNaira(asset.unitPriceKobo).replace('.00', '')}
          </Text>
          {hasTrend ? (
            <Text
              style={
                isPositive ? chartStyles.deltaPositive : chartStyles.deltaNegative
              }
            >
              {isPositive ? '+' : ''}
              {activeSeries.changePercent.toFixed(1)}% ({selectedTimeframe})
            </Text>
          ) : null}
        </View>

        {hasChartVariation ? (
          <SparklineChart
            points={activeSeries.points}
            width={chartWidth}
            height={148}
            strokeColor={strokeColor}
            strokeWidth={2.8}
            showAreaFill
            showEndDot
          />
        ) : null}

        <View style={chartStyles.timeframeRow}>
          {ASSET_CHART_TIMEFRAMES.map((timeframe) => {
            const isActive = timeframe === selectedTimeframe;
            return (
              <Pressable
                key={timeframe}
                onPress={() => onSelectTimeframe(timeframe)}
                style={[
                  chartStyles.timeframePill,
                  isActive ? chartStyles.timeframePillActive : null,
                ]}
              >
                <Text
                  style={[
                    chartStyles.timeframeLabel,
                    isActive ? chartStyles.timeframeLabelActive : null,
                  ]}
                >
                  {timeframe}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={chartStyles.statsCard}>
        <View style={chartStyles.statCell}>
          <Text style={chartStyles.statLabel}>Period High</Text>
          <Text style={chartStyles.statValue}>
            {formatNaira(activeSeries.highKobo).replace('.00', '')}
          </Text>
        </View>
        <View style={chartStyles.statCell}>
          <Text style={chartStyles.statLabel}>Period Low</Text>
          <Text style={chartStyles.statValue}>
            {formatNaira(activeSeries.lowKobo).replace('.00', '')}
          </Text>
        </View>
        <View style={chartStyles.statCell}>
          <Text style={chartStyles.statLabel}>Change</Text>
          <Text style={chartStyles.statValue}>
            {formatNaira(activeSeries.changeAmountKobo).replace('.00', '')}
          </Text>
        </View>
      </View>

      <View style={chartStyles.alertCard}>
        <View style={chartStyles.alertTopRow}>
          <BellRing
            color={isDark ? colors.accent : colors.brandForest}
            size={20}
          />
          <View style={chartStyles.alertTextWrap}>
            <Text style={chartStyles.alertTitle}>Price Alert</Text>
            <Text style={chartStyles.alertSubtitle}>
              Tell me when {asset.name} goes {priceAlertDirection}{' '}
              {formattedAlertPreview}
            </Text>
          </View>
          <Switch
            value={isPriceAlertEnabled}
            onValueChange={onTogglePriceAlert}
            trackColor={{
              false: colors.surfaceSecondary,
              true: colors.success,
            }}
            thumbColor={colors.surface}
          />
        </View>

        <View style={chartStyles.alertConfigRow}>
          <Pressable
            onPress={() => onSelectPriceAlertDirection('above')}
            style={[
              chartStyles.directionPill,
              priceAlertDirection === 'above'
                ? chartStyles.directionPillActive
                : null,
            ]}
          >
            <Text
              style={[
                chartStyles.directionText,
                priceAlertDirection === 'above'
                  ? chartStyles.directionTextActive
                  : null,
              ]}
            >
              Above
            </Text>
          </Pressable>

          <Pressable
            onPress={() => onSelectPriceAlertDirection('below')}
            style={[
              chartStyles.directionPill,
              priceAlertDirection === 'below'
                ? chartStyles.directionPillActive
                : null,
            ]}
          >
            <Text
              style={[
                chartStyles.directionText,
                priceAlertDirection === 'below'
                  ? chartStyles.directionTextActive
                  : null,
              ]}
            >
              Below
            </Text>
          </Pressable>

          <View style={chartStyles.targetInputWrap}>
            <Text style={chartStyles.targetCurrency}>₦</Text>
            <TextInput
              value={priceAlertTargetNaira}
              onChangeText={onChangePriceAlertTarget}
              keyboardType="number-pad"
              placeholder="Target price"
              placeholderTextColor={colors.textMuted}
              style={chartStyles.targetInput}
              maxLength={9}
            />
          </View>
        </View>
      </View>
    </View>
  );
}
