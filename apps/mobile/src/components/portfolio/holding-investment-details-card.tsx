import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import type { HoldingRiskLevel, PortfolioHolding } from '@agrochord/types';
import { Calendar, Clock, Shield } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

interface HoldingInvestmentDetailsCardProps {
  holding: PortfolioHolding;
}

function createInvestmentDetailsStyles(colors: AgrochordThemeColors) {
  return {
    card: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.xl,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm + 4,
      boxShadow: '0 2px 10px rgba(16, 61, 43, 0.05)',
    },
    cardTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    rowsList: {
      gap: AGROCHORD_SPACING.sm + 2,
    },
    detailRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    labelWrap: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    labelText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.sm,
      color: colors.textSecondary,
    },
    valueText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    riskPillLow: {
      backgroundColor: colors.successSoft,
      paddingHorizontal: AGROCHORD_SPACING.sm + 2,
      paddingVertical: 4,
      borderRadius: AGROCHORD_RADII.pill,
    },
    riskPillMedium: {
      backgroundColor: colors.warningSoft,
      paddingHorizontal: AGROCHORD_SPACING.sm + 2,
      paddingVertical: 4,
      borderRadius: AGROCHORD_RADII.pill,
    },
    riskPillHigh: {
      backgroundColor: colors.errorSoft,
      paddingHorizontal: AGROCHORD_SPACING.sm + 2,
      paddingVertical: 4,
      borderRadius: AGROCHORD_RADII.pill,
    },
    riskTextLow: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.success,
    },
    riskTextMedium: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.warning,
    },
    riskTextHigh: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.error,
    },
  };
}

function getRiskStyleKeys(riskLevel: HoldingRiskLevel): {
  pillKey: 'riskPillLow' | 'riskPillMedium' | 'riskPillHigh';
  textKey: 'riskTextLow' | 'riskTextMedium' | 'riskTextHigh';
} {
  if (riskLevel === 'Low') {
    return { pillKey: 'riskPillLow', textKey: 'riskTextLow' };
  }
  if (riskLevel === 'High') {
    return { pillKey: 'riskPillHigh', textKey: 'riskTextHigh' };
  }
  return { pillKey: 'riskPillMedium', textKey: 'riskTextMedium' };
}

export function HoldingInvestmentDetailsCard({
  holding,
}: HoldingInvestmentDetailsCardProps) {
  const { colors } = useAppTheme();
  const detailStyles = useThemedStyles(createInvestmentDetailsStyles);
  const { pillKey, textKey } = getRiskStyleKeys(holding.riskLevel);

  return (
    <View style={detailStyles.card}>
      <Text style={detailStyles.cardTitle}>Investment Details</Text>

      <View style={detailStyles.rowsList}>
        <View style={detailStyles.detailRow}>
          <View style={detailStyles.labelWrap}>
            <Calendar
              color={colors.textPrimary}
              size={17}
              strokeWidth={2}
            />
            <Text style={detailStyles.labelText}>Purchase Date</Text>
          </View>
          <Text style={detailStyles.valueText}>{holding.purchaseDateLabel}</Text>
        </View>

        <View style={detailStyles.detailRow}>
          <View style={detailStyles.labelWrap}>
            <Clock color={colors.textPrimary} size={17} strokeWidth={2} />
            <Text style={detailStyles.labelText}>Expected Maturity</Text>
          </View>
          <Text style={detailStyles.valueText}>
            {holding.expectedMaturityDateLabel}
          </Text>
        </View>

        <View style={detailStyles.detailRow}>
          <View style={detailStyles.labelWrap}>
            <Shield color={colors.textPrimary} size={17} strokeWidth={2} />
            <Text style={detailStyles.labelText}>Risk Level</Text>
          </View>
          <View style={detailStyles[pillKey]}>
            <Text style={detailStyles[textKey]}>{holding.riskLevel}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}
