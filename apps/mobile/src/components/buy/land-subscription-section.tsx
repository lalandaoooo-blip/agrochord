import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import {
  formatNaira,
  type KoboAmount,
  type LandPlanPerk,
  type LandSubscriptionPeriodMonths,
} from '@agrochord/types';
import { Clock, Layers, Sprout } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { LAND_SUBSCRIPTION_OPTIONS } from '@/hooks/use-buy-asset';

interface LandSubscriptionSectionProps {
  selectedMonths: LandSubscriptionPeriodMonths;
  onSelectMonths: (months: LandSubscriptionPeriodMonths) => void;
  planPerks: readonly LandPlanPerk[];
  totalAmountKobo: KoboAmount;
}

function createLandSubscriptionStyles(colors: AgrochordThemeColors) {
  return {
    container: {
      gap: AGROCHORD_SPACING.sm + 2,
    },
    sectionLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    periodRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    periodPill: {
      flex: 1,
      paddingVertical: AGROCHORD_SPACING.xs + 4,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    periodPillActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    periodLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textSecondary,
    },
    periodLabelActive: {
      color: colors.textOnPrimary,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
    },
    planDetailsCard: {
      backgroundColor: colors.surfaceSecondary,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm + 2,
    },
    planDetailsHeading: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    perkRow: {
      flexDirection: 'row' as const,
      alignItems: 'flex-start' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    perkIconBox: {
      width: 32,
      height: 32,
      borderRadius: 10,
      backgroundColor: colors.surface,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    perkTextWrap: {
      flex: 1,
      gap: 2,
    },
    perkTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    perkSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      color: colors.textSecondary,
    },
    totalRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      paddingVertical: AGROCHORD_SPACING.xs,
    },
    totalLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 20,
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

function renderPerkIcon(iconKey: LandPlanPerk['iconKey'], color: string) {
  switch (iconKey) {
    case 'capacity':
      return <Layers color={color} size={17} />;
    case 'crops':
      return <Sprout color={color} size={17} />;
    case 'renewal':
      return <Clock color={color} size={17} />;
  }
}

export function LandSubscriptionSection({
  selectedMonths,
  onSelectMonths,
  planPerks,
  totalAmountKobo,
}: LandSubscriptionSectionProps) {
  const { colors, isDark } = useAppTheme();
  const landStyles = useThemedStyles(createLandSubscriptionStyles);
  const iconColor = isDark ? colors.accent : colors.brandForest;

  return (
    <View style={landStyles.container}>
      <Text style={landStyles.sectionLabel}>Subscription Period</Text>

      <View style={landStyles.periodRow}>
        {LAND_SUBSCRIPTION_OPTIONS.map((option) => {
          const isSelected = option.months === selectedMonths;
          return (
            <Pressable
              key={option.months}
              onPress={() => onSelectMonths(option.months)}
              style={[
                landStyles.periodPill,
                isSelected ? landStyles.periodPillActive : null,
              ]}
            >
              <Text
                style={[
                  landStyles.periodLabel,
                  isSelected ? landStyles.periodLabelActive : null,
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={landStyles.planDetailsCard}>
        <Text style={landStyles.planDetailsHeading}>Plan Details</Text>

        {planPerks.map((perk) => (
          <View key={perk.id} style={landStyles.perkRow}>
            <View style={landStyles.perkIconBox}>
              {renderPerkIcon(perk.iconKey, iconColor)}
            </View>
            <View style={landStyles.perkTextWrap}>
              <Text style={landStyles.perkTitle}>{perk.title}</Text>
              <Text style={landStyles.perkSubtitle}>{perk.subtitle}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={landStyles.totalRow}>
        <Text style={landStyles.totalLabel}>Total Amount</Text>
        <Text selectable style={landStyles.totalValue}>
          {formatNaira(totalAmountKobo).replace('.00', '')}
        </Text>
      </View>
    </View>
  );
}
