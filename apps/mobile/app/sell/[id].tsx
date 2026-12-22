import {
  AGROCHORD_PALETTE,
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { formatNaira } from '@agrochord/types';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Info } from 'lucide-react-native';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import {
  SELL_METHOD_OPTIONS,
  useSellHolding,
} from '@/hooks/use-sell-holding';

function createSellScreenStyles(colors: AgrochordThemeColors) {
  return {
    screenContainer: {
      flex: 1,
      backgroundColor: colors.brandForest,
    },
    topSafeArea: {
      backgroundColor: colors.brandForest,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingBottom: AGROCHORD_SPACING.sm + 2,
    },
    topBarRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
      paddingTop: AGROCHORD_SPACING.xs,
    },
    backButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    topTitles: {
      flex: 1,
      gap: 1,
    },
    topTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: AGROCHORD_PALETTE.white,
    },
    topSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      color: AGROCHORD_PALETTE.sageBackground,
    },
    sheetBody: {
      flex: 1,
      backgroundColor: colors.background,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      overflow: 'hidden' as const,
    },
    scrollContent: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.md,
      paddingBottom: AGROCHORD_SPACING.xl,
      gap: AGROCHORD_SPACING.md,
    },
    summaryCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    summaryTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    summaryCaption: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      color: colors.textSecondary,
    },
    summaryValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    sectionHeading: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    optionsList: {
      gap: AGROCHORD_SPACING.xs + 2,
    },
    optionCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderWidth: 1.5,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    optionCardSelected: {
      borderColor: colors.brandForest,
    },
    radioOuter: {
      width: 22,
      height: 22,
      borderRadius: 11,
      borderWidth: 2,
      borderColor: colors.border,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    radioOuterSelected: {
      borderColor: colors.brandForest,
    },
    radioInner: {
      width: 11,
      height: 11,
      borderRadius: 6,
      backgroundColor: colors.brandForest,
    },
    optionCopy: {
      flex: 1,
      gap: 2,
    },
    optionTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    optionSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      color: colors.textSecondary,
    },
    feePill: {
      backgroundColor: colors.surfaceSecondary,
      borderRadius: AGROCHORD_RADII.pill,
      paddingHorizontal: AGROCHORD_SPACING.sm,
      paddingVertical: 4,
    },
    feePillSelected: {
      backgroundColor: colors.brandForest,
    },
    feePillText: {
      fontSize: 11,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    feePillTextSelected: {
      color: AGROCHORD_PALETTE.white,
    },
    configCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.xs + 2,
    },
    configLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    priceInputRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      backgroundColor: colors.surfaceSecondary,
      borderRadius: AGROCHORD_RADII.md,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: AGROCHORD_SPACING.sm + 2,
      height: 44,
      gap: 6,
    },
    currencySymbol: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    priceInput: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
      paddingVertical: 0,
    },
    tierRow: {
      flexDirection: 'row' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    tierPill: {
      flex: 1,
      paddingVertical: AGROCHORD_SPACING.sm,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center' as const,
    },
    tierPillActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    tierText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    tierTextActive: {
      color: colors.textOnPrimary,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
    },
    payoutCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.xs + 4,
    },
    payoutRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    payoutLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      color: colors.textSecondary,
    },
    payoutValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    payoutDeduction: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.error,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    payoutDivider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
    },
    payoutTotalLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    payoutTotalValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.success,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    earlyExitBanner: {
      flexDirection: 'row' as const,
      alignItems: 'flex-start' as const,
      gap: AGROCHORD_SPACING.xs + 2,
      backgroundColor: colors.warningSoft,
      borderRadius: AGROCHORD_RADII.lg,
      padding: AGROCHORD_SPACING.md,
    },
    earlyExitText: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      color: colors.textPrimary,
    },
    bottomSafeArea: {
      backgroundColor: colors.background,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xs,
      paddingBottom: AGROCHORD_SPACING.md,
    },
    ctaButton: {
      backgroundColor: colors.primary,
      borderRadius: AGROCHORD_RADII.pill,
      paddingVertical: AGROCHORD_SPACING.sm + 5,
      alignItems: 'center' as const,
    },
    ctaDisabled: {
      opacity: 0.45,
    },
    ctaText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
  };
}

export default function SellHoldingScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { colors } = useAppTheme();
  const sellStyles = useThemedStyles(createSellScreenStyles);
  const sell = useSellHolding(typeof id === 'string' ? id : undefined);

  const handleConfirmExit = async () => {
    if (sell.selectedMethod === 'process') {
      router.push({
        pathname: '/process/[id]',
        params: { id: sell.holding.id },
      });
      return;
    }

    if (!sell.canSubmit) {
      return;
    }

    try {
      await sell.submitSellOrder();
      router.replace('/buy/success');
    } catch (error) {
      Alert.alert(
        'Action Failed',
        error instanceof Error
          ? error.message
          : 'Could not submit your request. Please try again.',
      );
    }
  };

  const ctaTitle = (() => {
    if (sell.isSubmitting) {
      return 'Submitting...';
    }
    if (sell.selectedMethod === 'process') {
      return 'Choose Product to Process';
    }
    if (sell.selectedMethod === 'deliver') {
      return `Schedule Delivery · ${formatNaira(sell.feeKobo).replace('.00', '')}`;
    }
    return `List to Sell · Est. ${formatNaira(sell.netProceedsKobo).replace('.00', '')}`;
  })();

  return (
    <View style={sellStyles.screenContainer}>
      <StatusBar style="light" />
      <SafeAreaView edges={['top']} style={sellStyles.topSafeArea}>
        <View style={sellStyles.topBarRow}>
          <Pressable
            onPress={() => router.back()}
            style={sellStyles.backButton}
            accessibilityLabel="Go back"
          >
            <ArrowLeft color={AGROCHORD_PALETTE.white} size={20} />
          </Pressable>
          <View style={sellStyles.topTitles}>
            <Text style={sellStyles.topTitle}>Sell {sell.holding.title}</Text>
            <Text style={sellStyles.topSubtitle}>{sell.holding.subtitle}</Text>
          </View>
        </View>
      </SafeAreaView>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={sellStyles.sheetBody}
      >
        <ScrollView
          contentContainerStyle={sellStyles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={sellStyles.summaryCard}>
            <View>
              <Text style={sellStyles.summaryTitle}>{sell.holding.title}</Text>
              <Text style={sellStyles.summaryCaption}>Market value today</Text>
            </View>
            <Text selectable style={sellStyles.summaryValue}>
              {formatNaira(sell.holding.currentValueKobo).replace('.00', '')}
            </Text>
          </View>

          <Text style={sellStyles.sectionHeading}>How do you want to sell?</Text>

          <View style={sellStyles.optionsList}>
            {SELL_METHOD_OPTIONS.map((option) => {
              const isSelected = sell.selectedMethod === option.method;
              return (
                <Pressable
                  key={option.method}
                  onPress={() => sell.setSelectedMethod(option.method)}
                  style={[
                    sellStyles.optionCard,
                    isSelected ? sellStyles.optionCardSelected : null,
                  ]}
                >
                  <View
                    style={[
                      sellStyles.radioOuter,
                      isSelected ? sellStyles.radioOuterSelected : null,
                    ]}
                  >
                    {isSelected ? <View style={sellStyles.radioInner} /> : null}
                  </View>

                  <View style={sellStyles.optionCopy}>
                    <Text style={sellStyles.optionTitle}>{option.title}</Text>
                    <Text style={sellStyles.optionSubtitle}>
                      {option.subtitle}
                    </Text>
                  </View>

                  <View
                    style={[
                      sellStyles.feePill,
                      isSelected ? sellStyles.feePillSelected : null,
                    ]}
                  >
                    <Text
                      style={[
                        sellStyles.feePillText,
                        isSelected ? sellStyles.feePillTextSelected : null,
                      ]}
                    >
                      {option.feeBadge}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          {sell.selectedMethod === 'deliver' ? (
            <View style={sellStyles.configCard}>
              <Text style={sellStyles.configLabel}>Delivery Speed</Text>
              <View style={sellStyles.tierRow}>
                <Pressable
                  onPress={() => sell.setDeliveryTier('standard')}
                  style={[
                    sellStyles.tierPill,
                    sell.deliveryTier === 'standard'
                      ? sellStyles.tierPillActive
                      : null,
                  ]}
                >
                  <Text
                    style={[
                      sellStyles.tierText,
                      sell.deliveryTier === 'standard'
                        ? sellStyles.tierTextActive
                        : null,
                    ]}
                  >
                    Standard · ₦2,500
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => sell.setDeliveryTier('express')}
                  style={[
                    sellStyles.tierPill,
                    sell.deliveryTier === 'express'
                      ? sellStyles.tierPillActive
                      : null,
                  ]}
                >
                  <Text
                    style={[
                      sellStyles.tierText,
                      sell.deliveryTier === 'express'
                        ? sellStyles.tierTextActive
                        : null,
                    ]}
                  >
                    Express · ₦5,000
                  </Text>
                </Pressable>
              </View>

              <Text style={sellStyles.configLabel}>Recipient Name</Text>
              <View style={sellStyles.priceInputRow}>
                <TextInput
                  value={sell.recipientName}
                  onChangeText={sell.setRecipientName}
                  placeholder="Recipient full name"
                  placeholderTextColor={colors.textMuted}
                  style={sellStyles.priceInput}
                />
              </View>

              <Text style={sellStyles.configLabel}>Phone Number</Text>
              <View style={sellStyles.priceInputRow}>
                <TextInput
                  value={sell.recipientPhone}
                  onChangeText={sell.setRecipientPhone}
                  keyboardType="phone-pad"
                  placeholder="08030001122"
                  placeholderTextColor={colors.textMuted}
                  style={sellStyles.priceInput}
                />
              </View>

              <Text style={sellStyles.configLabel}>Street Address</Text>
              <View style={sellStyles.priceInputRow}>
                <TextInput
                  value={sell.deliveryAddress}
                  onChangeText={sell.setDeliveryAddress}
                  placeholder="Street address"
                  placeholderTextColor={colors.textMuted}
                  style={sellStyles.priceInput}
                />
              </View>

              <Text style={sellStyles.configLabel}>State</Text>
              <View style={sellStyles.priceInputRow}>
                <TextInput
                  value={sell.deliveryState}
                  onChangeText={sell.setDeliveryState}
                  placeholder="State"
                  placeholderTextColor={colors.textMuted}
                  style={sellStyles.priceInput}
                />
              </View>
            </View>
          ) : null}

          {sell.selectedMethod !== 'process' ? (
            <View style={sellStyles.payoutCard}>
              <View style={sellStyles.payoutRow}>
                <Text style={sellStyles.payoutLabel}>Market value</Text>
                <Text style={sellStyles.payoutValue}>
                  {formatNaira(sell.grossSaleKobo).replace('.00', '')}
                </Text>
              </View>

              <View style={sellStyles.payoutRow}>
                <Text style={sellStyles.payoutLabel}>
                  {sell.selectedMethod === 'deliver'
                    ? 'Delivery fee'
                    : `Market fee (${Math.round(sell.feeRate * 100)}%)`}
                </Text>
                <Text style={sellStyles.payoutDeduction}>
                  -{formatNaira(sell.feeKobo).replace('.00', '')}
                </Text>
              </View>

              <View style={sellStyles.payoutDivider} />

              <View style={sellStyles.payoutRow}>
                <Text style={sellStyles.payoutTotalLabel}>
                  {sell.selectedMethod === 'deliver'
                    ? 'Delivery Fee'
                    : 'Estimated net'}
                </Text>
                <Text selectable style={sellStyles.payoutTotalValue}>
                  {formatNaira(
                    sell.selectedMethod === 'deliver'
                      ? sell.feeKobo
                      : sell.netProceedsKobo,
                  ).replace('.00', '')}
                </Text>
              </View>
            </View>
          ) : null}

          {sell.isNotMatured ? (
            <View style={sellStyles.earlyExitBanner}>
              <Info color={colors.warning} size={18} />
              <Text style={sellStyles.earlyExitText}>
                This holding is still growing. Sales, processing, and physical
                delivery open once it reaches maturity.
              </Text>
            </View>
          ) : null}
        </ScrollView>

        <SafeAreaView edges={['bottom']} style={sellStyles.bottomSafeArea}>
          <Pressable
            onPress={handleConfirmExit}
            disabled={!sell.canSubmit}
            style={[
              sellStyles.ctaButton,
              !sell.canSubmit ? sellStyles.ctaDisabled : null,
            ]}
          >
            <Text style={sellStyles.ctaText}>{ctaTitle}</Text>
          </Pressable>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  );
}
