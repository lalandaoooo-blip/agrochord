import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import {
  formatNaira,
  type PortfolioSnapshot,
  type PortfolioTimeframe,
} from '@agrochord/types';
import { ArrowDown, ArrowUp, ChevronDown, Eye, EyeOff } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { SparklineChart } from '@/components/sparkline-chart';
import { useThemedStyles } from '@/hooks/use-app-theme';

interface PortfolioValueCardProps {
  snapshot: PortfolioSnapshot;
  selectedTimeframe: PortfolioTimeframe;
  isBalanceHidden: boolean;
  onToggleBalance: () => void;
  onCycleTimeframe: () => void;
}

const SPARKLINE_COLOR = '#35C96B';
const NEGATIVE_TREND_COLOR = '#F87171';

function createPortfolioValueCardStyles(colors: AgrochordThemeColors) {
  return {
    portfolioCard: {
      position: 'relative' as const,
      backgroundColor: colors.brandDeep,
      borderRadius: AGROCHORD_RADII.xl,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.12)',
      paddingHorizontal: AGROCHORD_SPACING.md + 2,
      paddingVertical: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.xs,
      overflow: 'hidden' as const,
      boxShadow: '0 8px 20px rgba(9, 47, 32, 0.24)',
    },
    cardTopRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    labelWithEye: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    portfolioLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: '#D5E2DA',
    },
    timeframePill: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
      paddingHorizontal: AGROCHORD_SPACING.sm,
      paddingVertical: 4,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.14)',
    },
    timeframeText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: '#FFFFFF',
    },
    portfolioAmount: {
      fontSize: 28,
      lineHeight: 34,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: '#FFFFFF',
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
      letterSpacing: -0.5,
    },
    deltaRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
      paddingRight: 126,
    },
    deltaPercentText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: SPARKLINE_COLOR,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    deltaPercentNegativeText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: NEGATIVE_TREND_COLOR,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    deltaAmountText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: '#E5EFE8',
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    chartOverlay: {
      position: 'absolute' as const,
      right: 12,
      bottom: 10,
    },
  };
}

export function PortfolioValueCard({
  snapshot,
  selectedTimeframe,
  isBalanceHidden,
  onToggleBalance,
  onCycleTimeframe,
}: PortfolioValueCardProps) {
  const cardStyles = useThemedStyles(createPortfolioValueCardStyles);

  const formattedTotal = isBalanceHidden
    ? '••••••••'
    : formatNaira(snapshot.totalValueKobo).replace('.00', '');
  const hasTrend =
    snapshot.changeAmountKobo !== 0 || snapshot.changePercent !== 0;
  const isPositive =
    snapshot.changeAmountKobo >= 0 && snapshot.changePercent >= 0;
  const trendColor = isPositive ? SPARKLINE_COLOR : NEGATIVE_TREND_COLOR;
  const formattedGain = isBalanceHidden
    ? '(••••)'
    : `(${isPositive ? '+' : '-'}${formatNaira(Math.abs(snapshot.changeAmountKobo)).replace('.00', '')})`;
  const formattedPercent = `${isPositive ? '+' : ''}${snapshot.changePercent.toFixed(1)}%`;

  return (
    <View style={cardStyles.portfolioCard}>
      <View style={cardStyles.cardTopRow}>
        <Pressable
          onPress={onToggleBalance}
          style={cardStyles.labelWithEye}
          accessibilityLabel="Toggle portfolio balance visibility"
        >
          <Text style={cardStyles.portfolioLabel}>Total Portfolio Value</Text>
          {isBalanceHidden ? (
            <EyeOff color="#B5C8BC" size={15} />
          ) : (
            <Eye color="#B5C8BC" size={15} />
          )}
        </Pressable>

        <Pressable
          onPress={onCycleTimeframe}
          style={cardStyles.timeframePill}
          accessibilityLabel="Switch portfolio timeframe"
        >
          <Text style={cardStyles.timeframeText}>{selectedTimeframe}</Text>
          <ChevronDown color="#FFFFFF" size={14} />
        </Pressable>
      </View>

      <Text
        selectable
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.75}
        style={cardStyles.portfolioAmount}
      >
        {formattedTotal}
      </Text>

      {hasTrend ? (
        <View style={cardStyles.deltaRow}>
          {isPositive ? (
            <ArrowUp color={trendColor} size={14} strokeWidth={2.6} />
          ) : (
            <ArrowDown color={trendColor} size={14} strokeWidth={2.6} />
          )}
          <Text
            numberOfLines={1}
            style={
              isPositive
                ? cardStyles.deltaPercentText
                : cardStyles.deltaPercentNegativeText
            }
          >
            {formattedPercent}
          </Text>
          <Text numberOfLines={1} style={cardStyles.deltaAmountText}>
            {formattedGain}
          </Text>
        </View>
      ) : null}

      {hasTrend && snapshot.sparklinePoints.length >= 2 ? (
        <View style={cardStyles.chartOverlay} pointerEvents="none">
          <SparklineChart
            points={snapshot.sparklinePoints}
            width={122}
            height={54}
            strokeColor={trendColor}
            strokeWidth={2.5}
            showAreaFill
            showEndDot
          />
        </View>
      ) : null}
    </View>
  );
}
