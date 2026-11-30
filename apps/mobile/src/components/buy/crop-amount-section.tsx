import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { formatNaira, type KoboAmount } from '@agrochord/types';
import { AlertTriangle, ArrowRight, Sprout, X } from 'lucide-react-native';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { CROP_AMOUNT_PRESETS_NAIRA } from '@/hooks/use-buy-asset';

interface CropAmountSectionProps {
  assetName: string;
  amountNairaText: string;
  safeCropNaira: number;
  estimatedUnitsLabel: string;
  expectedReturnMinKobo: KoboAmount;
  expectedReturnMaxKobo: KoboAmount;
  requiredLandUnits: number;
  freeLandUnits: number;
  hasInsufficientLand: boolean;
  onChangeAmountText: (rawText: string) => void;
  onSelectPreset: (presetNaira: number) => void;
  onClearAmount: () => void;
  onPressSubscribeLand: () => void;
}

function createCropAmountStyles(colors: AgrochordThemeColors) {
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
    inputBox: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      backgroundColor: colors.surfaceSecondary,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingVertical: AGROCHORD_SPACING.sm + 2,
      gap: AGROCHORD_SPACING.xs,
    },
    currencyPrefix: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xl + 2,
      lineHeight: 28,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    amountInput: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xl + 2,
      lineHeight: 28,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
      paddingVertical: 0,
    },
    clearButton: {
      width: 26,
      height: 26,
      borderRadius: 13,
      backgroundColor: colors.border,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    presetRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    presetPill: {
      flex: 1,
      paddingVertical: AGROCHORD_SPACING.xs + 2,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    presetPillActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    presetLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textSecondary,
    },
    presetLabelActive: {
      color: colors.textOnPrimary,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
    },
    receiveTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      marginTop: AGROCHORD_SPACING.xxs,
    },
    receiveCard: {
      backgroundColor: colors.surfaceSecondary,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm,
    },
    receiveTopRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    receiveLeft: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs + 2,
      flex: 1,
    },
    receiveIconCircle: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: colors.surface,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    receiveUnitsText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    receiveCaption: {
      fontSize: 11,
      lineHeight: 15,
      color: colors.textSecondary,
    },
    receiveRight: {
      alignItems: 'flex-end' as const,
      gap: 2,
    },
    expectedReturnRange: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.success,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    landOkBanner: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.md,
      paddingHorizontal: AGROCHORD_SPACING.sm,
      paddingVertical: AGROCHORD_SPACING.xs + 2,
      gap: AGROCHORD_SPACING.xs,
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
    },
    landStatusTextWrap: {
      flex: 1,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 6,
    },
    landOkText: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      color: colors.textSecondary,
    },
    landWarnText: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.error,
    },
    subscribeLandLink: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 3,
      backgroundColor: colors.surface,
      paddingHorizontal: AGROCHORD_SPACING.xs + 4,
      paddingVertical: 5,
      borderRadius: AGROCHORD_RADII.pill,
    },
    subscribeLandText: {
      fontSize: 11,
      lineHeight: 14,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.primary,
    },
  };
}

function formatPresetLabel(presetNaira: number): string {
  const inThousands = Math.round(presetNaira / 1000);
  return `₦${inThousands}k`;
}

export function CropAmountSection({
  assetName,
  amountNairaText,
  safeCropNaira,
  estimatedUnitsLabel,
  expectedReturnMinKobo,
  expectedReturnMaxKobo,
  requiredLandUnits,
  freeLandUnits,
  hasInsufficientLand,
  onChangeAmountText,
  onSelectPreset,
  onClearAmount,
  onPressSubscribeLand,
}: CropAmountSectionProps) {
  const { colors } = useAppTheme();
  const cropStyles = useThemedStyles(createCropAmountStyles);

  const formattedMinReturn = formatNaira(expectedReturnMinKobo).replace(
    '.00',
    '',
  );
  const formattedMaxReturn = formatNaira(expectedReturnMaxKobo).replace(
    '.00',
    '',
  );

  return (
    <View style={cropStyles.container}>
      <Text style={cropStyles.sectionLabel}>Investment Amount</Text>

      <View style={cropStyles.inputBox}>
        <Text style={cropStyles.currencyPrefix}>₦</Text>
        <TextInput
          value={amountNairaText}
          onChangeText={onChangeAmountText}
          keyboardType="number-pad"
          placeholder="0"
          placeholderTextColor={colors.textMuted}
          style={cropStyles.amountInput}
          maxLength={9}
        />
        {amountNairaText.length > 0 ? (
          <Pressable
            onPress={onClearAmount}
            style={cropStyles.clearButton}
            accessibilityLabel="Clear investment amount"
          >
            <X color={colors.textSecondary} size={14} strokeWidth={2.5} />
          </Pressable>
        ) : null}
      </View>

      <View style={cropStyles.presetRow}>
        {CROP_AMOUNT_PRESETS_NAIRA.map((presetNaira) => {
          const isSelected = safeCropNaira === presetNaira;
          return (
            <Pressable
              key={presetNaira}
              onPress={() => onSelectPreset(presetNaira)}
              style={[
                cropStyles.presetPill,
                isSelected ? cropStyles.presetPillActive : null,
              ]}
            >
              <Text
                style={[
                  cropStyles.presetLabel,
                  isSelected ? cropStyles.presetLabelActive : null,
                ]}
              >
                {formatPresetLabel(presetNaira)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={cropStyles.receiveTitle}>You&apos;ll Receive</Text>

      <View style={cropStyles.receiveCard}>
        <View style={cropStyles.receiveTopRow}>
          <View style={cropStyles.receiveLeft}>
            <View style={cropStyles.receiveIconCircle}>
              <Sprout color={colors.success} size={18} />
            </View>
            <View>
              <Text style={cropStyles.receiveUnitsText}>
                ~{estimatedUnitsLabel} of {assetName}
              </Text>
              <Text style={cropStyles.receiveCaption}>
                Based on current price
              </Text>
            </View>
          </View>

          <View style={cropStyles.receiveRight}>
            <Text style={cropStyles.receiveCaption}>Expected Return</Text>
            <Text style={cropStyles.expectedReturnRange}>
              {formattedMinReturn} – {formattedMaxReturn}
            </Text>
          </View>
        </View>

        <View
          style={
            hasInsufficientLand
              ? cropStyles.landWarnBanner
              : cropStyles.landOkBanner
          }
        >
          <View style={cropStyles.landStatusTextWrap}>
            {hasInsufficientLand ? (
              <AlertTriangle color={colors.error} size={15} />
            ) : (
              <Sprout color={colors.success} size={15} />
            )}
            <Text
              style={
                hasInsufficientLand
                  ? cropStyles.landWarnText
                  : cropStyles.landOkText
              }
            >
              {hasInsufficientLand
                ? `Needs ${requiredLandUnits} LU — only ${freeLandUnits} LU free on your plot.`
                : `Reserves ${requiredLandUnits} LU of your ${freeLandUnits} free LU capacity.`}
            </Text>
          </View>

          {hasInsufficientLand ? (
            <Pressable
              onPress={onPressSubscribeLand}
              style={cropStyles.subscribeLandLink}
            >
              <Text style={cropStyles.subscribeLandText}>Subscribe Land</Text>
              <ArrowRight color={colors.primary} size={12} strokeWidth={2.5} />
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}
