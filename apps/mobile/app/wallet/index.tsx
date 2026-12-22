import {
  AGROCHORD_PALETTE,
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import { useFocusEffect, useRouter } from 'expo-router';
import { ChevronLeft, Info, X } from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { ActivityIcon } from '@/components/shared/activity-icon';
import { WalletTransactionRow } from '@/components/wallet/wallet-transaction-row';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { useWalletStore } from '@/stores/use-wallet-store';
import { formatShopNaira } from '@/utils/format-shop-price';

function createWalletHomeStyles(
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
      height: 38,
      borderRadius: 19,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    scrollContent: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xs,
      paddingBottom: AGROCHORD_SPACING.xxl,
      gap: AGROCHORD_SPACING.md + 2,
    },
    balanceCard: {
      backgroundColor: colors.brandForest,
      borderRadius: AGROCHORD_RADII.xl,
      borderCurve: 'continuous' as const,
      padding: AGROCHORD_SPACING.md + 2,
      gap: AGROCHORD_SPACING.sm + 2,
      overflow: 'hidden' as const,
      position: 'relative' as const,
      borderWidth: isDark ? 1 : 0,
      borderColor: colors.border,
    },
    leafWatermarkWrap: {
      position: 'absolute' as const,
      right: -12,
      bottom: 6,
    },
    balanceCaption: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      color: 'rgba(241, 245, 235, 0.85)',
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
    },
    availableAmount: {
      fontSize: 34,
      lineHeight: 40,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: AGROCHORD_PALETTE.white,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
      letterSpacing: -0.5,
    },
    heroDivider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: 'rgba(255, 255, 255, 0.16)',
    },
    pendingGroup: {
      gap: 2,
    },
    pendingLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 17,
      color: 'rgba(241, 245, 235, 0.78)',
    },
    pendingAmount: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg + 1,
      lineHeight: 24,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: AGROCHORD_PALETTE.white,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    heroActionsRow: {
      flexDirection: 'row' as const,
      gap: AGROCHORD_SPACING.sm,
      marginTop: 2,
    },
    topUpHeroButton: {
      flex: 1,
      height: 44,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.accent,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    topUpHeroText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnAccent,
    },
    withdrawHeroButton: {
      flex: 1,
      height: 44,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: AGROCHORD_PALETTE.white,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    withdrawHeroText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: AGROCHORD_PALETTE.forestGreen,
    },
    sectionHeaderRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    sectionHeading: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg,
      lineHeight: 24,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    seeAllText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
    },
    activitySection: {
      gap: AGROCHORD_SPACING.xs + 2,
    },
    activityCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden' as const,
    },
    rowDivider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
      marginHorizontal: AGROCHORD_SPACING.sm + 2,
    },
    emptyStateWrap: {
      padding: AGROCHORD_SPACING.md,
    },
    modalBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(9, 47, 32, 0.55)',
      justifyContent: 'center' as const,
      paddingHorizontal: AGROCHORD_SPACING.lg,
    },
    modalCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.xl,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.lg,
      gap: AGROCHORD_SPACING.md,
    },
    modalHeaderRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    modalTitleGroup: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs + 2,
      flex: 1,
    },
    modalCloseButton: {
      width: 32,
      height: 32,
      borderRadius: 16,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.surfaceSecondary,
    },
    modalButton: {
      backgroundColor: colors.primary,
      borderRadius: AGROCHORD_RADII.pill,
      paddingVertical: AGROCHORD_SPACING.sm + 2,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    modalButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
    protectionTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    protectionBody: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 20,
      color: colors.textSecondary,
    },
  };
}

export default function WalletHomeScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createWalletHomeStyles);

  const balanceKobo = useWalletStore((state) => state.balanceKobo);
  const pendingFundsKobo = useWalletStore((state) => state.pendingFundsKobo);
  const transactions = useWalletStore((state) => state.transactions);
  const syncAll = useWalletStore((state) => state.syncAll);
  const [isProtectionModalVisible, setIsProtectionModalVisible] =
    useState(false);

  useFocusEffect(
    useCallback(() => {
      void syncAll();
    }, [syncAll]),
  );

  const recentTransactions = useMemo(
    () => transactions.slice(0, 5),
    [transactions],
  );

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
          <Text style={styles.headerTitle}>Wallet</Text>
          <Pressable
            onPress={() => setIsProtectionModalVisible(true)}
            style={styles.headerSpacer}
            hitSlop={8}
            accessibilityLabel="Capital protection information"
          >
            <Info color={colors.textPrimary} size={20} strokeWidth={2.2} />
          </Pressable>
        </View>
      </SafeAreaView>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.balanceCard}>
          <View style={styles.leafWatermarkWrap} pointerEvents="none">
            <Svg width={132} height={132} viewBox="0 0 132 132">
              <Path
                d="M118 14C86 18 62 42 58 76C88 72 114 48 118 14Z"
                fill="rgba(255, 255, 255, 0.06)"
              />
              <Path
                d="M126 68C100 68 80 86 78 112C102 110 122 92 126 68Z"
                fill="rgba(255, 255, 255, 0.05)"
              />
            </Svg>
          </View>

          <View>
            <Text style={styles.balanceCaption}>Available balance</Text>
            <Text style={styles.availableAmount}>
              {formatShopNaira(balanceKobo)}
            </Text>
          </View>

          <View style={styles.heroDivider} />

          <View style={styles.pendingGroup}>
            <Text style={styles.pendingLabel}>Pending funds</Text>
            <Text style={styles.pendingAmount}>
              {formatShopNaira(pendingFundsKobo)}
            </Text>
          </View>

          <View style={styles.heroActionsRow}>
            <Pressable
              onPress={() => router.push({ pathname: '/wallet/top-up' })}
              style={styles.topUpHeroButton}
            >
              <Text style={styles.topUpHeroText}>Top up</Text>
            </Pressable>

            <Pressable
              onPress={() => router.push({ pathname: '/wallet/withdraw' })}
              style={styles.withdrawHeroButton}
            >
              <Text style={styles.withdrawHeroText}>Withdraw</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.activitySection}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionHeading}>Recent activity</Text>
            <Pressable
              onPress={() => router.push({ pathname: '/wallet/transactions' })}
              hitSlop={8}
            >
              <Text style={styles.seeAllText}>See all</Text>
            </Pressable>
          </View>

          <View style={styles.activityCard}>
            {recentTransactions.length === 0 ? (
              <View style={styles.emptyStateWrap}>
                <Text style={styles.protectionBody}>
                  No wallet transactions yet. Your purchases, sales, and payouts
                  will appear here.
                </Text>
              </View>
            ) : (
              recentTransactions.map((transaction, transactionIndex) => (
                <View key={transaction.id}>
                  <WalletTransactionRow
                    transaction={transaction}
                    onPress={(transactionId) =>
                      router.push({
                        pathname: '/wallet/transactions/[id]',
                        params: { id: transactionId },
                      })
                    }
                  />
                  {transactionIndex < recentTransactions.length - 1 ? (
                    <View style={styles.rowDivider} />
                  ) : null}
                </View>
              ))
            )}
          </View>
        </View>
      </ScrollView>

      <Modal
        transparent
        animationType="fade"
        visible={isProtectionModalVisible}
        onRequestClose={() => setIsProtectionModalVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setIsProtectionModalVisible(false)}
        >
          <Pressable style={styles.modalCard} onPress={() => undefined}>
            <View style={styles.modalHeaderRow}>
              <View style={styles.modalTitleGroup}>
                <ActivityIcon kind="capital_protection" size={24} />
                <Text style={styles.protectionTitle}>Capital Protection</Text>
              </View>
              <Pressable
                onPress={() => setIsProtectionModalVisible(false)}
                style={styles.modalCloseButton}
                hitSlop={8}
                accessibilityLabel="Close capital protection information"
              >
                <X color={colors.textPrimary} size={18} strokeWidth={2.2} />
              </Pressable>
            </View>

            <Text style={styles.protectionBody}>
              Eligibility and any reimbursement depend on applicable product
              terms and a verified loss event. Review product terms before
              investing for full coverage details.
            </Text>

            <Pressable
              onPress={() => setIsProtectionModalVisible(false)}
              style={styles.modalButton}
            >
              <Text style={styles.modalButtonText}>Got it</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
