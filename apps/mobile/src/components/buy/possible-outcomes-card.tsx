import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { AlertTriangle, BarChart3, Info, Trophy } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

interface PossibleOutcomesCardProps {
  onPressInfo: () => void;
}

function createOutcomesStyles(colors: AgrochordThemeColors) {
  return {
    card: {
      backgroundColor: colors.surfaceSecondary,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm,
    },
    headerRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    title: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    columnsRow: {
      flexDirection: 'row' as const,
      alignItems: 'flex-start' as const,
    },
    outcomeCell: {
      flex: 1,
      alignItems: 'center' as const,
      gap: 3,
      paddingHorizontal: AGROCHORD_SPACING.xxs,
    },
    divider: {
      width: StyleSheet.hairlineWidth,
      height: 46,
      backgroundColor: colors.border,
    },
    percentRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
    },
    percentValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    outcomeLabel: {
      fontSize: 11,
      lineHeight: 15,
      color: colors.textSecondary,
      textAlign: 'center' as const,
    },
    slaFooter: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      color: colors.textSecondary,
      paddingTop: AGROCHORD_SPACING.xxs,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },
  };
}

export function PossibleOutcomesCard({
  onPressInfo,
}: PossibleOutcomesCardProps) {
  const { colors } = useAppTheme();
  const outcomeStyles = useThemedStyles(createOutcomesStyles);

  return (
    <View style={outcomeStyles.card}>
      <View style={outcomeStyles.headerRow}>
        <Text style={outcomeStyles.title}>Possible Outcomes</Text>
        <Pressable onPress={onPressInfo} accessibilityLabel="Outcome details">
          <Info color={colors.textMuted} size={17} />
        </Pressable>
      </View>

      <View style={outcomeStyles.columnsRow}>
        <View style={outcomeStyles.outcomeCell}>
          <View style={outcomeStyles.percentRow}>
            <Trophy color={colors.success} size={15} />
            <Text style={outcomeStyles.percentValue}>75%</Text>
          </View>
          <Text style={outcomeStyles.outcomeLabel}>
            Full Success{'\n'}(Expected)
          </Text>
        </View>

        <View style={outcomeStyles.divider} />

        <View style={outcomeStyles.outcomeCell}>
          <View style={outcomeStyles.percentRow}>
            <BarChart3 color={colors.warning} size={15} />
            <Text style={outcomeStyles.percentValue}>20%</Text>
          </View>
          <Text style={outcomeStyles.outcomeLabel}>Partial Return</Text>
        </View>

        <View style={outcomeStyles.divider} />

        <View style={outcomeStyles.outcomeCell}>
          <View style={outcomeStyles.percentRow}>
            <AlertTriangle color={colors.error} size={15} />
            <Text style={outcomeStyles.percentValue}>5%</Text>
          </View>
          <Text style={outcomeStyles.outcomeLabel}>Loss Event</Text>
        </View>
      </View>

      <Text style={outcomeStyles.slaFooter}>
        Loss events are refunded to your wallet within 7 business days via
        insurance and the Agrochord reserve fund.
      </Text>
    </View>
  );
}
