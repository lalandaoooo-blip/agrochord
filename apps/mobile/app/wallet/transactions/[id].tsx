import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Check,
  ChevronLeft,
  CircleAlert,
  CircleCheck,
  Clock,
  Copy,
  Headphones,
  X,
} from 'lucide-react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { agrochordApiClient } from '@/services/api-client';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { useWalletStore } from '@/stores/use-wallet-store';
import { mapWalletLedgerTxToUi } from '@/utils/api-mappers';
import { formatShopNaira } from '@/utils/format-shop-price';

function createTransactionDetailsStyles(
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
    scrollContent: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.md,
      paddingBottom: AGROCHORD_SPACING.xxl,
      gap: AGROCHORD_SPACING.md + 2,
    },
    heroCenter: {
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs + 2,
      paddingVertical: AGROCHORD_SPACING.xs,
    },
    heroAmount: {
      fontSize: 38,
      lineHeight: 44,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
      letterSpacing: -0.6,
    },
    heroCreditAmount: {
      color: colors.textPrimary,
    },
    heroDebitAmount: {
      color: colors.error,
    },
    heroTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg + 1,
      lineHeight: 24,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    statusPill: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 6,
      borderRadius: AGROCHORD_RADII.pill,
      paddingHorizontal: AGROCHORD_SPACING.sm + 2,
      paddingVertical: 6,
      marginTop: 2,
    },
    statusSuccessBg: {
      backgroundColor: colors.successSoft,
    },
    statusPendingBg: {
      backgroundColor: colors.surfaceSecondary,
    },
    statusFailedBg: {
      backgroundColor: colors.errorSoft,
    },
    statusLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
    },
    statusSuccessText: {
      color: colors.success,
    },
    statusPendingText: {
      color: colors.textSecondary,
    },
    statusFailedText: {
      color: colors.error,
    },
    timestampRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 6,
      marginTop: 2,
    },
    timestampText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      color: colors.textSecondary,
    },
    detailsCard: {
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderCurve: 'continuous' as const,
      backgroundColor: isDark ? colors.surface : '#E6EFE0',
      borderWidth: 1,
      borderColor: isDark ? colors.border : '#CEE0C1',
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm + 2,
    },
    metaRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    metaLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      color: colors.textSecondary,
    },
    metaValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
      textAlign: 'right' as const,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    metaValueError: {
      color: colors.error,
    },
    metaValueSuccess: {
      color: colors.success,
    },
    cardDivider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: isDark ? colors.border : '#C2D5B3',
    },
    finalLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    finalAmount: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xl,
      lineHeight: 26,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    referenceCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    referenceTextWrap: {
      flex: 1,
      gap: 3,
    },
    referenceLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      color: colors.textSecondary,
    },
    referenceCode: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    copiedBadge: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.successSoft,
    },
    copiedText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
    },
    copyIconBox: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    supportFooter: {
      alignItems: 'center' as const,
      gap: 4,
      paddingTop: AGROCHORD_SPACING.sm,
    },
    supportPrompt: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      color: colors.textSecondary,
    },
    supportLink: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 21,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.success,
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
      gap: AGROCHORD_SPACING.md,
    },
    modalHeader: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    modalTitleGroup: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    modalTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    modalBodyText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 21,
      color: colors.textSecondary,
    },
    modalReferenceBox: {
      borderRadius: AGROCHORD_RADII.md,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.sm + 2,
      gap: 2,
    },
    modalButton: {
      height: 46,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    modalButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
  };
}

export default function WalletTransactionDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createTransactionDetailsStyles);

  const transactions = useWalletStore((state) => state.transactions);
  const [fetchedTransaction, setFetchedTransaction] = useState<ReturnType<
    typeof mapWalletLedgerTxToUi
  > | null>(null);
  const [hasCopiedRef, setHasCopiedRef] = useState(false);
  const [supportModalVisible, setSupportModalVisible] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let isMounted = true;
    if (!id || transactions.some((entry) => entry.id === id)) {
      return undefined;
    }
    void agrochordApiClient
      .getWalletTransactionById(id)
      .then((tx) => {
        if (isMounted) {
          setFetchedTransaction(mapWalletLedgerTxToUi(tx));
        }
      })
      .catch(() => undefined);

    return () => {
      isMounted = false;
    };
  }, [id, transactions]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const transaction = useMemo(() => {
    const matched = transactions.find((entry) => entry.id === id);
    if (matched) {
      return matched;
    }
    return fetchedTransaction ?? null;
  }, [fetchedTransaction, id, transactions]);

  if (!transaction) {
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
            <Text style={styles.headerTitle}>Receipt</Text>
            <View style={styles.headerSpacer} />
          </View>
        </SafeAreaView>
      </View>
    );
  }

  const isCredit = transaction.direction === 'credit';
  const signedHeroAmount = `${isCredit ? '+' : '-'}${formatShopNaira(transaction.amountKobo)}`;

  const statusBgStyle =
    transaction.status === 'Successful'
      ? styles.statusSuccessBg
      : transaction.status === 'Pending'
        ? styles.statusPendingBg
        : styles.statusFailedBg;

  const statusTextStyle =
    transaction.status === 'Successful'
      ? styles.statusSuccessText
      : transaction.status === 'Pending'
        ? styles.statusPendingText
        : styles.statusFailedText;

  const statusIconColor =
    transaction.status === 'Successful'
      ? colors.success
      : transaction.status === 'Pending'
        ? colors.textSecondary
        : colors.error;

  const handleCopyReference = () => {
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
    }
    setHasCopiedRef(true);
    copyTimerRef.current = setTimeout(() => {
      copyTimerRef.current = null;
      setHasCopiedRef(false);
    }, 1800);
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
          <Text style={styles.headerTitle}>Transaction details</Text>
          <View style={styles.headerSpacer} />
        </View>
      </SafeAreaView>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.heroCenter}>
          <Text
            style={[
              styles.heroAmount,
              isCredit ? styles.heroCreditAmount : styles.heroDebitAmount,
            ]}
          >
            {signedHeroAmount}
          </Text>

          <Text style={styles.heroTitle}>{transaction.title}</Text>

          <View style={[styles.statusPill, statusBgStyle]}>
            {transaction.status === 'Successful' ? (
              <CircleCheck
                color={statusIconColor}
                size={16}
                strokeWidth={2.3}
              />
            ) : transaction.status === 'Pending' ? (
              <Clock color={statusIconColor} size={16} strokeWidth={2.3} />
            ) : (
              <CircleAlert
                color={statusIconColor}
                size={16}
                strokeWidth={2.3}
              />
            )}
            <Text style={[styles.statusLabel, statusTextStyle]}>
              {transaction.status}
            </Text>
          </View>

          <View style={styles.timestampRow}>
            <Clock color={colors.textSecondary} size={15} />
            <Text style={styles.timestampText}>
              {transaction.fullTimestampLabel}
            </Text>
          </View>
        </View>

        <View style={styles.detailsCard}>
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Transaction type</Text>
            <Text style={styles.metaValue}>
              {transaction.transactionTypeLabel}
            </Text>
          </View>

          {transaction.assetLabel ? (
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Asset</Text>
              <Text style={styles.metaValue}>{transaction.assetLabel}</Text>
            </View>
          ) : null}

          {transaction.breakdownRows.map((row) => (
            <View key={row.label} style={styles.metaRow}>
              <Text style={styles.metaLabel}>{row.label}</Text>
              <Text
                style={[
                  styles.metaValue,
                  row.tone === 'error' ? styles.metaValueError : null,
                  row.tone === 'success' ? styles.metaValueSuccess : null,
                ]}
              >
                {row.value}
              </Text>
            </View>
          ))}

          <View style={styles.cardDivider} />

          <View style={styles.metaRow}>
            <Text style={styles.finalLabel}>{transaction.finalAmountLabel}</Text>
            <Text style={styles.finalAmount}>
              {formatShopNaira(transaction.finalAmountKobo)}
            </Text>
          </View>
        </View>

        <View style={styles.referenceCard}>
          <View style={styles.referenceTextWrap}>
            <Text style={styles.referenceLabel}>Transaction reference</Text>
            <Text selectable style={styles.referenceCode}>
              {transaction.referenceCode}
            </Text>
          </View>

          <Pressable
            onPress={handleCopyReference}
            hitSlop={8}
            accessibilityLabel="Copy transaction reference"
          >
            {hasCopiedRef ? (
              <View style={styles.copiedBadge}>
                <Check color={colors.success} size={14} strokeWidth={2.6} />
                <Text style={styles.copiedText}>Copied</Text>
              </View>
            ) : (
              <View style={styles.copyIconBox}>
                <Copy color={colors.textPrimary} size={17} strokeWidth={2} />
              </View>
            )}
          </Pressable>
        </View>

        <View style={styles.supportFooter}>
          <Text style={styles.supportPrompt}>
            Need help with this transaction?
          </Text>
          <Pressable
            onPress={() => setSupportModalVisible(true)}
            hitSlop={8}
          >
            <Text style={styles.supportLink}>Contact support</Text>
          </Pressable>
        </View>
      </ScrollView>

      <Modal
        visible={supportModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setSupportModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleGroup}>
                <Headphones color={colors.success} size={20} />
                <Text style={styles.modalTitle}>Wallet Support</Text>
              </View>
              <Pressable
                onPress={() => setSupportModalVisible(false)}
                hitSlop={8}
                accessibilityLabel="Close support dialog"
              >
                <X color={colors.textSecondary} size={20} />
              </Pressable>
            </View>

            <Text style={styles.modalBodyText}>
              Share the reference below with Agrochord Support (support@agrochord.com)
              for rapid assistance on this transaction.
            </Text>

            <View style={styles.modalReferenceBox}>
              <Text style={styles.referenceLabel}>Reference</Text>
              <Text selectable style={styles.referenceCode}>
                {transaction.referenceCode}
              </Text>
            </View>

            <Pressable
              onPress={() => setSupportModalVisible(false)}
              style={styles.modalButton}
            >
              <Text style={styles.modalButtonText}>Done</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}
