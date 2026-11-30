import {
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { formatNaira, type KoboAmount } from '@agrochord/types';
import { Minus, Plus } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

interface LivestockQuantitySectionProps {
  assetName: string;
  quantity: number;
  baseCostKobo: KoboAmount;
  onDecrement: () => void;
  onIncrement: () => void;
}

function createQuantityStyles(colors: AgrochordThemeColors) {
  return {
    container: {
      gap: AGROCHORD_SPACING.xs + 2,
      paddingTop: AGROCHORD_SPACING.xxs,
    },
    promptLabel: {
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
    totalCostRow: {
      flexDirection: 'row' as const,
      alignItems: 'baseline' as const,
      justifyContent: 'center' as const,
      gap: 6,
    },
    totalCostLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: colors.textSecondary,
    },
    totalCostValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg + 2,
      lineHeight: 24,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
  };
}

export function LivestockQuantitySection({
  assetName,
  quantity,
  baseCostKobo,
  onDecrement,
  onIncrement,
}: LivestockQuantitySectionProps) {
  const { colors } = useAppTheme();
  const quantityStyles = useThemedStyles(createQuantityStyles);
  const shortName = assetName.replace('Premium ', '').toLowerCase();

  return (
    <View style={quantityStyles.container}>
      <Text style={quantityStyles.promptLabel}>How many {shortName}?</Text>

      <View style={quantityStyles.stepperRow}>
        <Pressable
          onPress={onDecrement}
          style={quantityStyles.stepperButton}
          accessibilityLabel="Decrease quantity"
        >
          <Minus color={colors.textPrimary} size={20} strokeWidth={2.5} />
        </Pressable>

        <Text selectable style={quantityStyles.quantityValue}>
          {quantity}
        </Text>

        <Pressable
          onPress={onIncrement}
          style={quantityStyles.stepperButton}
          accessibilityLabel="Increase quantity"
        >
          <Plus color={colors.textPrimary} size={20} strokeWidth={2.5} />
        </Pressable>
      </View>

      <View style={quantityStyles.totalCostRow}>
        <Text style={quantityStyles.totalCostLabel}>Total Cost:</Text>
        <Text selectable style={quantityStyles.totalCostValue}>
          {formatNaira(baseCostKobo).replace('.00', '')}
        </Text>
      </View>
    </View>
  );
}
