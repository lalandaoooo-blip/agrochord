import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import {
  type CostBreakdownIconKey,
  type CostBreakdownLine,
  formatNaira,
  type KoboAmount,
} from '@agrochord/types';
import {
  ChevronDown,
  ChevronUp,
  Percent,
  Settings,
  ShieldCheck,
  Sprout,
  Stethoscope,
  Wheat,
} from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

interface CostBreakdownCardProps {
  lines: readonly CostBreakdownLine[];
  grandTotalKobo: KoboAmount;
  isExpanded: boolean;
  onToggleExpanded: () => void;
}

function createBreakdownStyles(colors: AgrochordThemeColors) {
  return {
    card: {
      backgroundColor: colors.surface,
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
    headerLeft: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    headerTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    includedPill: {
      backgroundColor: colors.successSoft,
      borderRadius: AGROCHORD_RADII.pill,
      paddingHorizontal: AGROCHORD_SPACING.xs + 2,
      paddingVertical: 2,
    },
    includedPillText: {
      fontSize: 10,
      lineHeight: 14,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.success,
    },
    linesContainer: {
      gap: AGROCHORD_SPACING.xs + 3,
      paddingTop: AGROCHORD_SPACING.xxs,
    },
    lineRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    lineLeft: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs + 2,
      flex: 1,
    },
    lineLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      color: colors.textSecondary,
      flexShrink: 1,
    },
    lineAmount: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
      marginVertical: 2,
    },
    totalRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    totalLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    totalValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xl,
      lineHeight: 26,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.success,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
  };
}

function renderBreakdownIcon(iconKey: CostBreakdownIconKey, color: string) {
  switch (iconKey) {
    case 'asset':
      return <Sprout color={color} size={16} />;
    case 'feed':
      return <Wheat color={color} size={16} />;
    case 'veterinary':
      return <Stethoscope color={color} size={16} />;
    case 'management':
    case 'operations':
      return <Settings color={color} size={16} />;
    case 'insurance':
      return <ShieldCheck color={color} size={16} />;
    case 'platform':
      return <Percent color={color} size={16} />;
  }
}

export function CostBreakdownCard({
  lines,
  grandTotalKobo,
  isExpanded,
  onToggleExpanded,
}: CostBreakdownCardProps) {
  const { colors, isDark } = useAppTheme();
  const breakdownStyles = useThemedStyles(createBreakdownStyles);
  const iconColor = isDark ? colors.accent : colors.brandForest;

  return (
    <View style={breakdownStyles.card}>
      <Pressable
        onPress={onToggleExpanded}
        style={breakdownStyles.headerRow}
        accessibilityLabel="Toggle cost breakdown"
      >
        <View style={breakdownStyles.headerLeft}>
          <Text style={breakdownStyles.headerTitle}>Where Your Money Goes</Text>
          <View style={breakdownStyles.includedPill}>
            <Text style={breakdownStyles.includedPillText}>
              All fees included
            </Text>
          </View>
        </View>
        {isExpanded ? (
          <ChevronUp color={colors.textSecondary} size={18} />
        ) : (
          <ChevronDown color={colors.textSecondary} size={18} />
        )}
      </Pressable>

      {isExpanded ? (
        <View style={breakdownStyles.linesContainer}>
          {lines.map((line) => (
            <View key={line.id} style={breakdownStyles.lineRow}>
              <View style={breakdownStyles.lineLeft}>
                {renderBreakdownIcon(line.iconKey, iconColor)}
                <Text style={breakdownStyles.lineLabel} numberOfLines={1}>
                  {line.label}
                </Text>
              </View>
              <Text selectable style={breakdownStyles.lineAmount}>
                {formatNaira(line.amountKobo).replace('.00', '')}
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      <View style={breakdownStyles.divider} />

      <View style={breakdownStyles.totalRow}>
        <Text style={breakdownStyles.totalLabel}>Total</Text>
        <Text selectable style={breakdownStyles.totalValue}>
          {formatNaira(grandTotalKobo).replace('.00', '')}
        </Text>
      </View>
    </View>
  );
}
