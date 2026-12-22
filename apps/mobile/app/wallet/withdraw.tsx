import {
  AGROCHORD_PALETTE,
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import { useFocusEffect, useRouter } from 'expo-router';
import { Check, ChevronLeft, ChevronRight, Info, X } from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { BankEmblem } from '@/components/wallet/bank-emblem';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { useWalletStore } from '@/stores/use-wallet-store';
import { formatShopNaira } from '@/utils/format-shop-price';

function createWithdrawStyles(
  colors: AgrochordThemeColors,
  mode: ResolvedTheme,
) {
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
    balanceBanner: {
      backgroundColor: colors.brandForest,
      borderRadius: AGROCHORD_RADII.xl,
      borderCurve: 'continuous' as const,
      paddingHorizontal: AGROCHORD_SPACING.md + 2,
      paddingVertical: AGROCHORD_SPACING.md,
      overflow: 'hidden' as const,
      position: 'relative' as const,
      borderWidth: isDark ? 1 : 0,
      borderColor: colors.border,
    },
    leafWatermark: {
      position: 'absolute' as const,
      right: -8,
      bottom: -8,
    },
    balanceLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      color: 'rgba(241, 245, 235, 0.85)',
    },
    balanceValue: {
      fontSize: 30,
      lineHeight: 36,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: AGROCHORD_PALETTE.white,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
      marginTop: 2,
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
      height: 56,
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
    warningText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      color: colors.error,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
    },
    bankCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: AGROCHORD_SPACING.sm + 2,
      paddingVertical: AGROCHORD_SPACING.sm + 2,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    bankInfo: {
      flex: 1,
      gap: 2,
    },
    bankName: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 21,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    bankAccountNumber: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    bankHolderName: {
      fontSize: 11,
      lineHeight: 15,
      color: colors.textSecondary,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
    },
    summaryCard: {
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderCurve: 'continuous' as const,
      backgroundColor: isDark ? colors.surface : '#E6EFE0',
      borderWidth: 1,
      borderColor: isDark ? colors.border : '#CEE0C1',
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm,
    },
    summaryRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    summaryLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      color: colors.textSecondary,
    },
    summaryValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    summaryValueMuted: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      color: colors.textSecondary,
    },
    summaryDivider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: isDark ? colors.border : '#C2D5B3',
    },
    receiveLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    receiveValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg + 1,
      lineHeight: 24,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    infoRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs + 2,
      paddingHorizontal: 2,
    },
    infoText: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 17,
      color: colors.textSecondary,
    },
    footerSafeArea: {
      backgroundColor: colors.background,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xs,
      paddingBottom: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.xs + 2,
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
    disclaimerText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      color: colors.textSecondary,
      textAlign: 'center' as const,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: isDark
        ? 'rgba(0, 0, 0, 0.72)'
        : 'rgba(9, 47, 32, 0.45)',
      justifyContent: 'center' as const,
      paddingHorizontal: AGROCHORD_SPACING.lg,
    },
    modalCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.xl,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.lg,
      gap: AGROCHORD_SPACING.sm,
    },
    modalHeader: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      marginBottom: 4,
    },
    modalTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    modalAccountRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
      padding: AGROCHORD_SPACING.sm,
      borderRadius: AGROCHORD_RADII.md,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
    },
    modalAccountRowSelected: {
      borderColor: colors.primary,
    },
  };
}

export default function WalletWithdrawScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createWithdrawStyles);

  const balanceKobo = useWalletStore((state) => state.balanceKobo);
  const bankAccounts = useWalletStore((state) => state.bankAccounts);
  const selectedBankAccountId = useWalletStore(
    (state) => state.selectedBankAccountId,
  );
  const selectBankAccount = useWalletStore((state) => state.selectBankAccount);
  const syncAll = useWalletStore((state) => state.syncAll);

  useFocusEffect(
    useCallback(() => {
      void syncAll();
    }, [syncAll]),
  );

  const [amountInputText, setAmountInputText] = useState('20000');
  const [accountNumberInput, setAccountNumberInput] = useState('');
  const [bankPickerVisible, setBankPickerVisible] = useState(false);

  const selectedAccount = useMemo(
    () =>
      bankAccounts.find((account) => account.id === selectedBankAccountId) ??
      bankAccounts[0],
    [bankAccounts, selectedBankAccountId],
  );

  const parsedAmountNaira = useMemo(() => {
    const digitsOnly = amountInputText.replace(/[^0-9]/g, '');
    return digitsOnly ? Number(digitsOnly) : 0;
  }, [amountInputText]);

  const amountKobo = parsedAmountNaira * 100;
  const exceedsBalance = amountKobo > balanceKobo;
  const canContinue =
    amountKobo > 0 &&
    !exceedsBalance &&
    (Boolean(selectedAccount) || accountNumberInput.trim().length >= 10);

  const handleContinue = () => {
    if (!canContinue) {
      return;
    }
    Alert.alert(
      'Paystack Transfers Coming Next',
      'Live Nigerian bank account verification and instant Paystack payout transfers will be enabled once payment integration is connected.',
    );
  };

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
          <Text style={styles.headerTitle}>Withdraw</Text>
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
          <View style={styles.balanceBanner}>
            <View style={styles.leafWatermark} pointerEvents="none">
              <Svg width={96} height={96} viewBox="0 0 96 96">
                <Path
                  d="M84 10C60 14 42 32 38 60C62 56 80 38 84 10Z"
                  fill="rgba(255, 255, 255, 0.06)"
                />
              </Svg>
            </View>
            <Text style={styles.balanceLabel}>Available balance</Text>
            <Text style={styles.balanceValue}>
              {formatShopNaira(balanceKobo)}
            </Text>
          </View>

          <View style={styles.sectionBlock}>
            <Text style={styles.sectionHeading}>Amount to withdraw</Text>
            <View style={styles.amountInputBox}>
              <Text style={styles.currencyPrefix}>₦</Text>
              <TextInput
                value={amountInputText}
                onChangeText={setAmountInputText}
                placeholder="20000"
                placeholderTextColor={colors.textMuted}
                keyboardType="number-pad"
                style={styles.amountInput}
              />
            </View>
            {exceedsBalance ? (
              <Text style={styles.warningText}>
                Amount exceeds your available balance (
                {formatShopNaira(balanceKobo)}).
              </Text>
            ) : null}
          </View>

          {selectedAccount ? (
            <View style={styles.sectionBlock}>
              <Text style={styles.sectionHeading}>Bank account</Text>
              <Pressable
                onPress={() => setBankPickerVisible(true)}
                style={styles.bankCard}
              >
                <BankEmblem accentColor={selectedAccount.accentColor} />
                <View style={styles.bankInfo}>
                  <Text style={styles.bankName}>
                    {selectedAccount.bankName}
                  </Text>
                  <Text style={styles.bankAccountNumber}>
                    {selectedAccount.maskedAccountNumber}
                  </Text>
                  <Text style={styles.bankHolderName}>
                    {selectedAccount.accountHolderName}
                  </Text>
                </View>
                <ChevronRight color={colors.textSecondary} size={20} />
              </Pressable>
            </View>
          ) : (
            <View style={styles.sectionBlock}>
              <Text style={styles.sectionHeading}>Account number</Text>
              <View style={styles.amountInputBox}>
                <TextInput
                  value={accountNumberInput}
                  onChangeText={setAccountNumberInput}
                  placeholder="Enter 10-digit account number"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="number-pad"
                  maxLength={10}
                  style={styles.amountInput}
                />
              </View>
              <Text style={styles.infoText}>
                Matching Nigerian banks will be looked up automatically via
                Paystack when live payouts are enabled.
              </Text>
            </View>
          )}

          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Withdrawal amount</Text>
              <Text style={styles.summaryValue}>
                {formatShopNaira(amountKobo)}
              </Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Withdrawal fee</Text>
              <Text style={styles.summaryValueMuted}>To be confirmed</Text>
            </View>

            <View style={styles.summaryDivider} />

            <View style={styles.summaryRow}>
              <Text style={styles.receiveLabel}>You&apos;ll receive</Text>
              <Text style={styles.receiveValue}>
                {formatShopNaira(amountKobo)}
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Info color={colors.textSecondary} size={17} />
            <Text style={styles.infoText}>
              Final amount shown before confirmation if a fee applies.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <SafeAreaView edges={['bottom']} style={styles.footerSafeArea}>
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

        <Text style={styles.disclaimerText}>
          Withdrawals are subject to account verification and processing.
        </Text>
      </SafeAreaView>

      <Modal
        visible={bankPickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setBankPickerVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Bank Account</Text>
              <Pressable
                onPress={() => setBankPickerVisible(false)}
                hitSlop={8}
                accessibilityLabel="Close bank picker"
              >
                <X color={colors.textSecondary} size={20} />
              </Pressable>
            </View>

            {bankAccounts.map((account) => {
              const isSelected = account.id === selectedAccount?.id;
              return (
                <Pressable
                  key={account.id}
                  onPress={() => {
                    selectBankAccount(account.id);
                    setBankPickerVisible(false);
                  }}
                  style={[
                    styles.modalAccountRow,
                    isSelected ? styles.modalAccountRowSelected : null,
                  ]}
                >
                  <BankEmblem accentColor={account.accentColor} />
                  <View style={styles.bankInfo}>
                    <Text style={styles.bankName}>{account.bankName}</Text>
                    <Text style={styles.bankAccountNumber}>
                      {account.maskedAccountNumber} ·{' '}
                      {account.accountHolderName}
                    </Text>
                  </View>
                  {isSelected ? (
                    <Check color={colors.primary} size={18} strokeWidth={2.5} />
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        </View>
      </Modal>
    </View>
  );
}
