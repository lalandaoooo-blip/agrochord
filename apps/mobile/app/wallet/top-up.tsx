import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import type { WalletTopUpMethod } from '@agrochord/types';
import { useRouter } from 'expo-router';
import {
  Check,
  ChevronLeft,
  Copy,
  CreditCard,
  Info,
  Landmark,
  Smartphone,
} from 'lucide-react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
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
import { WALLET_VIRTUAL_ACCOUNT } from '@/data/wallet-seed';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { useWalletStore } from '@/stores/use-wallet-store';
import { formatShopNaira } from '@/utils/format-shop-price';

const QUICK_TOP_UP_AMOUNTS = [5_000, 10_000, 25_000, 50_000] as const;

function createTopUpStyles(colors: AgrochordThemeColors, mode: ResolvedTheme) {
  const isDark = mode === 'dark';

  return {
    screenContainer: {
      flex: 1,
      backgroundColor: colors.background,
    },
    topSafeArea: {
      backgroundColor: colors.background,
    },
    headerBar: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingVertical: AGROCHORD_SPACING.xs + 2,
    },
    backButton: {
      width: 38,
      height: 38,
      borderRadius: 19,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    headerTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg + 2,
      lineHeight: 26,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    headerSpacer: {
      width: 38,
    },
    flexBody: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xs,
      paddingBottom: AGROCHORD_SPACING.xl,
      gap: AGROCHORD_SPACING.md,
    },
    sectionBlock: {
      gap: AGROCHORD_SPACING.xs + 2,
    },
    sectionHeading: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    amountInputBox: {
      height: 58,
      borderRadius: AGROCHORD_RADII.lg,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: AGROCHORD_SPACING.md,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
    },
    currencyPrefix: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xxl - 2,
      lineHeight: 32,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    amountInput: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xxl - 2,
      lineHeight: 32,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
      paddingVertical: 0,
    },
    quickAmountRow: {
      flexDirection: 'row' as const,
      gap: AGROCHORD_SPACING.xs,
      flexWrap: 'wrap' as const,
    },
    quickChip: {
      paddingHorizontal: AGROCHORD_SPACING.sm,
      paddingVertical: 6,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    quickChipSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    quickChipText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    quickChipTextSelected: {
      color: colors.textOnPrimary,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden' as const,
    },
    methodRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      paddingHorizontal: AGROCHORD_SPACING.sm + 2,
      paddingVertical: AGROCHORD_SPACING.sm + 2,
      gap: AGROCHORD_SPACING.sm,
    },
    rowDivider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
      marginHorizontal: AGROCHORD_SPACING.sm + 2,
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
      borderColor: colors.success,
    },
    radioInner: {
      width: 11,
      height: 11,
      borderRadius: 6,
      backgroundColor: colors.success,
    },
    methodIconWrap: {
      width: 34,
      height: 34,
      borderRadius: 10,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    methodTextWrap: {
      flex: 1,
      gap: 2,
    },
    methodTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    methodSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 16,
      color: colors.textSecondary,
    },
    instructionsCard: {
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderCurve: 'continuous' as const,
      backgroundColor: isDark ? colors.surface : '#E6EFE0',
      borderWidth: 1,
      borderColor: isDark ? colors.border : '#CEE0C1',
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm,
    },
    instructionsHeader: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs + 2,
    },
    instructionsTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 21,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    detailRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    detailLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      color: colors.textSecondary,
    },
    detailValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    copyValueRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    copiedPill: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.successSoft,
    },
    copiedText: {
      fontSize: 11,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
    },
    narrationNote: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
      paddingTop: 2,
    },
    narrationNoteText: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 17,
      color: colors.textSecondary,
    },
    footerSafeArea: {
      backgroundColor: colors.background,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.sm,
      paddingBottom: AGROCHORD_SPACING.md,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      gap: AGROCHORD_SPACING.sm,
    },
    addingSummaryWrap: {
      alignItems: 'center' as const,
      gap: 2,
    },
    addingLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      color: colors.textSecondary,
    },
    addingAmount: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xxl - 2,
      lineHeight: 32,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    continueButton: {
      height: 52,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    continueButtonDisabled: {
      backgroundColor: colors.surfaceSecondary,
    },
    continueButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
    continueButtonTextDisabled: {
      color: colors.textMuted,
    },
  };
}

export default function WalletTopUpScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createTopUpStyles);

  const topUpWallet = useWalletStore((state) => state.topUpWallet);

  const [amountInputText, setAmountInputText] = useState('10000');
  const [selectedMethod, setSelectedMethod] =
    useState<WalletTopUpMethod>('bank_transfer');
  const [hasCopiedCode, setHasCopiedCode] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const parsedAmountNaira = useMemo(() => {
    const digitsOnly = amountInputText.replace(/[^0-9]/g, '');
    return digitsOnly ? Number(digitsOnly) : 0;
  }, [amountInputText]);

  const amountKobo = parsedAmountNaira * 100;
  const canContinue = amountKobo > 0;

  const triggerCopyFeedback = () => {
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
    }
    setHasCopiedCode(true);
    copyTimerRef.current = setTimeout(() => {
      copyTimerRef.current = null;
      setHasCopiedCode(false);
    }, 1800);
  };

  const handleContinue = () => {
    if (!canContinue) {
      return;
    }
    const createdTransaction = topUpWallet({
      amountKobo,
      method: selectedMethod,
    });
    if (createdTransaction) {
      router.replace({
        pathname: '/wallet/transactions/[id]',
        params: { id: createdTransaction.id },
      });
    }
  };

  const ussdDialCode = `*945*000*${Math.max(100, parsedAmountNaira)}#`;

  return (
    <View style={styles.screenContainer}>
      <SafeAreaView edges={['top']} style={styles.topSafeArea}>
        <View style={styles.headerBar}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
            hitSlop={8}
            accessibilityLabel="Back"
          >
            <ChevronLeft
              color={colors.textPrimary}
              size={22}
              strokeWidth={2.2}
            />
          </Pressable>
          <Text style={styles.headerTitle}>Top up</Text>
          <View style={styles.headerSpacer} />
        </View>
      </SafeAreaView>

      <KeyboardAvoidingView
        style={styles.flexBody}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.sectionBlock}>
            <Text style={styles.sectionHeading}>Amount to add</Text>
            <View style={styles.amountInputBox}>
              <Text style={styles.currencyPrefix}>₦</Text>
              <TextInput
                value={amountInputText}
                onChangeText={setAmountInputText}
                placeholder="10000"
                placeholderTextColor={colors.textMuted}
                keyboardType="number-pad"
                style={styles.amountInput}
              />
            </View>

            <View style={styles.quickAmountRow}>
              {QUICK_TOP_UP_AMOUNTS.map((presetAmount) => {
                const isSelected = parsedAmountNaira === presetAmount;
                return (
                  <Pressable
                    key={presetAmount}
                    onPress={() => setAmountInputText(String(presetAmount))}
                    style={[
                      styles.quickChip,
                      isSelected ? styles.quickChipSelected : null,
                    ]}
                  >
                    <Text
                      style={[
                        styles.quickChipText,
                        isSelected ? styles.quickChipTextSelected : null,
                      ]}
                    >
                      {formatShopNaira(presetAmount * 100)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.sectionBlock}>
            <Text style={styles.sectionHeading}>Payment method</Text>
            <View style={styles.card}>
              <Pressable
                onPress={() => setSelectedMethod('bank_transfer')}
                style={styles.methodRow}
              >
                <View
                  style={[
                    styles.radioOuter,
                    selectedMethod === 'bank_transfer'
                      ? styles.radioOuterSelected
                      : null,
                  ]}
                >
                  {selectedMethod === 'bank_transfer' ? (
                    <View style={styles.radioInner} />
                  ) : null}
                </View>
                <View style={styles.methodIconWrap}>
                  <Landmark
                    color={colors.textPrimary}
                    size={18}
                    strokeWidth={2}
                  />
                </View>
                <View style={styles.methodTextWrap}>
                  <Text style={styles.methodTitle}>Bank transfer</Text>
                  <Text style={styles.methodSubtitle}>
                    Transfer to your unique Agrochord account
                  </Text>
                </View>
              </Pressable>

              <View style={styles.rowDivider} />

              <Pressable
                onPress={() => setSelectedMethod('debit_card')}
                style={styles.methodRow}
              >
                <View
                  style={[
                    styles.radioOuter,
                    selectedMethod === 'debit_card'
                      ? styles.radioOuterSelected
                      : null,
                  ]}
                >
                  {selectedMethod === 'debit_card' ? (
                    <View style={styles.radioInner} />
                  ) : null}
                </View>
                <View style={styles.methodIconWrap}>
                  <CreditCard
                    color={colors.textPrimary}
                    size={18}
                    strokeWidth={2}
                  />
                </View>
                <View style={styles.methodTextWrap}>
                  <Text style={styles.methodTitle}>Debit card</Text>
                  <Text style={styles.methodSubtitle}>
                    Pay securely with your card
                  </Text>
                </View>
              </Pressable>

              <View style={styles.rowDivider} />

              <Pressable
                onPress={() => setSelectedMethod('ussd')}
                style={styles.methodRow}
              >
                <View
                  style={[
                    styles.radioOuter,
                    selectedMethod === 'ussd' ? styles.radioOuterSelected : null,
                  ]}
                >
                  {selectedMethod === 'ussd' ? (
                    <View style={styles.radioInner} />
                  ) : null}
                </View>
                <View style={styles.methodIconWrap}>
                  <Smartphone
                    color={colors.textPrimary}
                    size={18}
                    strokeWidth={2}
                  />
                </View>
                <View style={styles.methodTextWrap}>
                  <Text style={styles.methodTitle}>USSD</Text>
                  <Text style={styles.methodSubtitle}>
                    Complete payment with your bank
                  </Text>
                </View>
              </Pressable>
            </View>
          </View>

          {selectedMethod === 'bank_transfer' ? (
            <View style={styles.instructionsCard}>
              <View style={styles.instructionsHeader}>
                <Landmark color={colors.textPrimary} size={18} strokeWidth={2} />
                <Text style={styles.instructionsTitle}>
                  Bank transfer instructions
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Account name</Text>
                <Text style={styles.detailValue}>
                  {WALLET_VIRTUAL_ACCOUNT.accountName}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Bank</Text>
                <Text style={styles.detailValue}>
                  {WALLET_VIRTUAL_ACCOUNT.bankName}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Account number</Text>
                <Pressable
                  onPress={triggerCopyFeedback}
                  style={styles.copyValueRow}
                  hitSlop={6}
                >
                  <Text selectable style={styles.detailValue}>
                    {WALLET_VIRTUAL_ACCOUNT.accountNumber}
                  </Text>
                  {hasCopiedCode ? (
                    <View style={styles.copiedPill}>
                      <Check color={colors.success} size={12} strokeWidth={2.6} />
                      <Text style={styles.copiedText}>Copied</Text>
                    </View>
                  ) : (
                    <Copy color={colors.textSecondary} size={16} />
                  )}
                </Pressable>
              </View>

              <View style={styles.narrationNote}>
                <Info color={colors.textSecondary} size={16} />
                <Text style={styles.narrationNoteText}>
                  Use your wallet reference as the transfer narration.
                </Text>
              </View>
            </View>
          ) : selectedMethod === 'debit_card' ? (
            <View style={styles.instructionsCard}>
              <View style={styles.instructionsHeader}>
                <CreditCard
                  color={colors.textPrimary}
                  size={18}
                  strokeWidth={2}
                />
                <Text style={styles.instructionsTitle}>
                  Instant card funding
                </Text>
              </View>
              <Text style={styles.narrationNoteText}>
                Mastercard, Visa, and Verve cards are supported. Your Agrochord
                wallet is credited immediately after authorization.
              </Text>
            </View>
          ) : (
            <View style={styles.instructionsCard}>
              <View style={styles.instructionsHeader}>
                <Smartphone
                  color={colors.textPrimary}
                  size={18}
                  strokeWidth={2}
                />
                <Text style={styles.instructionsTitle}>USSD dial code</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Dial on your phone</Text>
                <Pressable
                  onPress={triggerCopyFeedback}
                  style={styles.copyValueRow}
                  hitSlop={6}
                >
                  <Text selectable style={styles.detailValue}>
                    {ussdDialCode}
                  </Text>
                  {hasCopiedCode ? (
                    <View style={styles.copiedPill}>
                      <Check color={colors.success} size={12} strokeWidth={2.6} />
                      <Text style={styles.copiedText}>Copied</Text>
                    </View>
                  ) : (
                    <Copy color={colors.textSecondary} size={16} />
                  )}
                </Pressable>
              </View>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <SafeAreaView edges={['bottom']} style={styles.footerSafeArea}>
        <View style={styles.addingSummaryWrap}>
          <Text style={styles.addingLabel}>You&apos;re adding</Text>
          <Text style={styles.addingAmount}>
            {formatShopNaira(amountKobo)}
          </Text>
        </View>

        <Pressable
          disabled={!canContinue}
          onPress={handleContinue}
          style={[
            styles.continueButton,
            !canContinue ? styles.continueButtonDisabled : null,
          ]}
        >
          <Text
            style={[
              styles.continueButtonText,
              !canContinue ? styles.continueButtonTextDisabled : null,
            ]}
          >
            Continue
          </Text>
        </Pressable>
      </SafeAreaView>
    </View>
  );
}
