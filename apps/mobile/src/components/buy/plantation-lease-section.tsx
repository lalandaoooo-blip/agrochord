import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import {
  formatNaira,
  type KoboAmount,
  type PlantationLeaseOption,
  type PlantationLeasePeriodYears,
  type PlantationLeasePerk,
} from '@agrochord/types';
import { Clock, Minus, Plus, Sprout, Trees } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

interface PlantationLeaseSectionProps {
  assetName: string;
  treesPerUnit: number;
  unitAreaSqm: number;
  unitCount: number;
  selectedYears: PlantationLeasePeriodYears;
  leaseOptions: readonly PlantationLeaseOption[];
  onSelectYears: (years: PlantationLeasePeriodYears) => void;
  onDecrementUnits: () => void;
  onIncrementUnits: () => void;
  leasePerks: readonly PlantationLeasePerk[];
  baseLeaseCostKobo: KoboAmount;
}

function createPlantationLeaseStyles(colors: AgrochordThemeColors) {
  return {
    container: {
      gap: AGROCHORD_SPACING.md,
    },
    blockGroup: {
      gap: AGROCHORD_SPACING.xs + 2,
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
    stepperRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: AGROCHORD_SPACING.xl + 8,
      paddingVertical: AGROCHORD_SPACING.xs,
    },
    stepperButton: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    unitValue: {
      minWidth: 52,
      textAlign: 'center' as const,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xxl + 2,
      lineHeight: 34,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    allocationPill: {
      alignSelf: 'center' as const,
      backgroundColor: colors.surfaceSecondary,
      borderRadius: AGROCHORD_RADII.pill,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: AGROCHORD_SPACING.sm + 4,
      paddingVertical: 5,
    },
    allocationPillText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    baseCostRow: {
      flexDirection: 'row' as const,
      alignItems: 'baseline' as const,
      justifyContent: 'center' as const,
      gap: 6,
    },
    baseCostLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: colors.textSecondary,
    },
    baseCostValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg + 2,
      lineHeight: 24,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    leaseDetailsCard: {
      backgroundColor: colors.surfaceSecondary,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm + 2,
    },
    leaseDetailsHeading: {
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
  };
}

function renderLeasePerkIcon(
  iconKey: PlantationLeasePerk['iconKey'],
  color: string,
) {
  switch (iconKey) {
    case 'trees':
      return <Trees color={color} size={17} />;
    case 'yield':
      return <Sprout color={color} size={17} />;
    case 'renewal':
      return <Clock color={color} size={17} />;
  }
}

export function PlantationLeaseSection({
  assetName,
  treesPerUnit,
  unitAreaSqm,
  unitCount,
  selectedYears,
  leaseOptions,
  onSelectYears,
  onDecrementUnits,
  onIncrementUnits,
  leasePerks,
  baseLeaseCostKobo,
}: PlantationLeaseSectionProps) {
  const { colors, isDark } = useAppTheme();
  const leaseStyles = useThemedStyles(createPlantationLeaseStyles);
  const iconColor = isDark ? colors.accent : colors.brandForest;
  const totalTrees = unitCount * treesPerUnit;
  const totalSqm = unitCount * unitAreaSqm;

  return (
    <View style={leaseStyles.container}>
      <View style={leaseStyles.blockGroup}>
        <Text style={leaseStyles.sectionLabel}>Lease Duration</Text>

        <View style={leaseStyles.periodRow}>
          {leaseOptions.map((option) => {
            const isSelected = option.years === selectedYears;
            return (
              <Pressable
                key={option.years}
                onPress={() => onSelectYears(option.years)}
                style={[
                  leaseStyles.periodPill,
                  isSelected ? leaseStyles.periodPillActive : null,
                ]}
              >
                <Text
                  style={[
                    leaseStyles.periodLabel,
                    isSelected ? leaseStyles.periodLabelActive : null,
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={leaseStyles.blockGroup}>
        <Text style={leaseStyles.sectionLabel}>
          How many {assetName.toLowerCase()} units?
        </Text>

        <View style={leaseStyles.stepperRow}>
          <Pressable
            onPress={onDecrementUnits}
            style={leaseStyles.stepperButton}
            accessibilityLabel="Decrease plantation units"
          >
            <Minus color={colors.textPrimary} size={20} strokeWidth={2.5} />
          </Pressable>

          <Text selectable style={leaseStyles.unitValue}>
            {unitCount}
          </Text>

          <Pressable
            onPress={onIncrementUnits}
            style={leaseStyles.stepperButton}
            accessibilityLabel="Increase plantation units"
          >
            <Plus color={colors.textPrimary} size={20} strokeWidth={2.5} />
          </Pressable>
        </View>

        <View style={leaseStyles.allocationPill}>
          <Text style={leaseStyles.allocationPillText}>
            {totalTrees} mature trees · {totalSqm} sqm
          </Text>
        </View>

        <View style={leaseStyles.baseCostRow}>
          <Text style={leaseStyles.baseCostLabel}>Lease Fee:</Text>
          <Text selectable style={leaseStyles.baseCostValue}>
            {formatNaira(baseLeaseCostKobo).replace('.00', '')}
          </Text>
        </View>
      </View>

      <View style={leaseStyles.leaseDetailsCard}>
        <Text style={leaseStyles.leaseDetailsHeading}>What&apos;s Included</Text>

        {leasePerks.map((perk) => (
          <View key={perk.id} style={leaseStyles.perkRow}>
            <View style={leaseStyles.perkIconBox}>
              {renderLeasePerkIcon(perk.iconKey, iconColor)}
            </View>
            <View style={leaseStyles.perkTextWrap}>
              <Text style={leaseStyles.perkTitle}>{perk.title}</Text>
              <Text style={leaseStyles.perkSubtitle}>{perk.subtitle}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}
