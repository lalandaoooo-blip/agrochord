import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { formatNaira, type KoboAmount } from '@agrochord/types';
import {
  AlertTriangle,
  ArrowRight,
  Minus,
  Plus,
  Sprout,
} from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

interface CropAmountSectionProps {
  assetName: string;
  quantity: number;
  baseCostKobo: KoboAmount;
  estimatedSellValueKobo: KoboAmount;
  requiredLandUnits: number;
  usedLandUnits: number;
  totalLandUnits: number;
  projectedUsedLandUnits: number;
  freeLandUnits: number;
  hasInsufficientLand: boolean;
  onDecrement: () => void;
  onIncrement: () => void;
  onPressManageLand: () => void;
}

function createCropUnitStyles(colors: AgrochordThemeColors) {
  return {
    container: {
      gap: AGROCHORD_SPACING.md,
    },
    capacityCard: {
      backgroundColor: colors.surfaceSecondary,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.xs + 2,
    },
    capacityHeaderRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    capacityTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    capacityProjectedText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textSecondary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    capacityProjectedWarn: {
      color: colors.error,
    },
    trackBar: {
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.surface,
      overflow: 'hidden' as const,
      flexDirection: 'row' as const,
    },
    usedSegment: {
      height: 8,
      backgroundColor: colors.success,
    },
    orderSegmentOk: {
      height: 8,
      backgroundColor: colors.accent,
    },
    orderSegmentWarn: {
      height: 8,
      backgroundColor: colors.error,
    },
    capacityFooterRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    capacityCaption: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      color: colors.textSecondary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    capacityOrderDelta: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.success,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    landWarnBanner: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      backgroundColor: colors.errorSoft,
      borderRadius: AGROCHORD_RADII.md,
      paddingHorizontal: AGROCHORD_SPACING.sm,
      paddingVertical: AGROCHORD_SPACING.xs + 2,
      gap: AGROCHORD_SPACING.xs,
      marginTop: 2,
    },
    landWarnTextWrap: {
      flex: 1,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 6,
    },
    landWarnText: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.error,
    },
    manageLandLink: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 3,
      backgroundColor: colors.surface,
      paddingHorizontal: AGROCHORD_SPACING.xs + 4,
      paddingVertical: 5,
      borderRadius: AGROCHORD_RADII.pill,
    },
    manageLandText: {
      fontSize: 11,
      lineHeight: 14,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.primary,
    },
    stepperBlock: {
      gap: AGROCHORD_SPACING.xs + 2,
    },
    sectionLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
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
    quantityValue: {
      minWidth: 52,
      textAlign: 'center' as const,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xxl + 2,
      lineHeight: 34,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    summaryStrip: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      backgroundColor: colors.surfaceSecondary,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingVertical: AGROCHORD_SPACING.sm + 2,
    },
    summaryLeft: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    summaryTextBlock: {
      gap: 1,
    },
    summaryTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    summarySubtitle: {
      fontSize: 11,
      lineHeight: 15,
      color: colors.textSecondary,
    },
    summaryRight: {
      alignItems: 'flex-end' as const,
      gap: 1,
    },
    estSellLabel: {
      fontSize: 11,
      lineHeight: 15,
      color: colors.textSecondary,
    },
    estSellValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.success,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
  };
}

export function CropAmountSection({
  assetName,
  quantity,
  baseCostKobo,
  estimatedSellValueKobo,
  requiredLandUnits,
  usedLandUnits,
  totalLandUnits,
  projectedUsedLandUnits,
  freeLandUnits,
  hasInsufficientLand,
  onDecrement,
  onIncrement,
  onPressManageLand,
}: CropAmountSectionProps) {
  const { colors } = useAppTheme();
  const cropStyles = useThemedStyles(createCropUnitStyles);

  const safeTotalUnits = Math.max(totalLandUnits, 1);
  const usedPercent = Math.min(100, (usedLandUnits / safeTotalUnits) * 100);
  const remainingPercent = Math.max(0, 100 - usedPercent);
  const orderPercent = Math.min(
    remainingPercent,
    (requiredLandUnits / safeTotalUnits) * 100,
  );
  const unitLabel = quantity === 1 ? 'unit' : 'units';
  const hasNoLand = totalLandUnits === 0;

  return (
    <View style={cropStyles.container}>
      <View style={cropStyles.capacityCard}>
        <View style={cropStyles.capacityHeaderRow}>
          <Text style={cropStyles.capacityTitle}>Land Capacity</Text>
          <Text
            style={[
              cropStyles.capacityProjectedText,
              hasInsufficientLand ? cropStyles.capacityProjectedWarn : null,
            ]}
          >
            {hasNoLand
              ? 'No land yet'
              : `${projectedUsedLandUnits} of ${totalLandUnits} LU after this buy`}
          </Text>
        </View>

        <View style={cropStyles.trackBar}>
          <View
            style={[cropStyles.usedSegment, { width: `${usedPercent}%` }]}
          />
          <View
            style={[
              hasInsufficientLand
                ? cropStyles.orderSegmentWarn
                : cropStyles.orderSegmentOk,
              { width: `${orderPercent}%` },
            ]}
          />
        </View>

        <View style={cropStyles.capacityFooterRow}>
          <Text style={cropStyles.capacityCaption}>
            {hasNoLand
              ? 'Requires land to plant'
              : `${usedLandUnits} LU used · ${freeLandUnits} LU free`}
          </Text>
          <Text
            style={[
              cropStyles.capacityOrderDelta,
              hasInsufficientLand ? cropStyles.capacityProjectedWarn : null,
            ]}
          >
            +{requiredLandUnits} LU this order
          </Text>
        </View>

        {hasInsufficientLand ? (
          <View style={cropStyles.landWarnBanner}>
            <View style={cropStyles.landWarnTextWrap}>
              <AlertTriangle color={colors.error} size={15} />
              <Text style={cropStyles.landWarnText}>
                {hasNoLand
                  ? `Needs ${requiredLandUnits} LU`
                  : `Needs ${requiredLandUnits} LU (${freeLandUnits} LU free)`}
              </Text>
            </View>
            <Pressable
              onPress={onPressManageLand}
              style={cropStyles.manageLandLink}
            >
              <Text style={cropStyles.manageLandText}>
                {hasNoLand ? 'Buy Land' : 'Manage Land'}
              </Text>
              <ArrowRight color={colors.primary} size={12} strokeWidth={2.5} />
            </Pressable>
          </View>
        ) : null}
      </View>

      <View style={cropStyles.stepperBlock}>
        <Text style={cropStyles.sectionLabel}>
          How many {assetName.toLowerCase()} units?
        </Text>

        <View style={cropStyles.stepperRow}>
          <Pressable
            onPress={onDecrement}
            style={cropStyles.stepperButton}
            accessibilityLabel="Decrease crop units"
          >
            <Minus color={colors.textPrimary} size={20} strokeWidth={2.5} />
          </Pressable>

          <Text selectable style={cropStyles.quantityValue}>
            {quantity}
          </Text>

          <Pressable
            onPress={onIncrement}
            style={cropStyles.stepperButton}
            accessibilityLabel="Increase crop units"
          >
            <Plus color={colors.textPrimary} size={20} strokeWidth={2.5} />
          </Pressable>
        </View>
      </View>

      <View style={cropStyles.summaryStrip}>
        <View style={cropStyles.summaryLeft}>
          <Sprout color={colors.success} size={18} />
          <View style={cropStyles.summaryTextBlock}>
            <Text style={cropStyles.summaryTitle}>
              {quantity} {unitLabel} of {assetName}
            </Text>
            <Text style={cropStyles.summarySubtitle}>
              {formatNaira(baseCostKobo).replace('.00', '')} · all fees included
            </Text>
          </View>
        </View>

        <View style={cropStyles.summaryRight}>
          <Text style={cropStyles.estSellLabel}>Est. Sell</Text>
          <Text selectable style={cropStyles.estSellValue}>
            {formatNaira(estimatedSellValueKobo).replace('.00', '')}
          </Text>
        </View>
      </View>
    </View>
  );
}
