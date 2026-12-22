import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import type {
  WalletTransaction,
  WalletTransactionFilter,
} from '@agrochord/types';
import { FlashList } from '@shopify/flash-list';
import { useFocusEffect, useRouter } from 'expo-router';
import { ChevronLeft, Search, X } from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import {
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WalletTransactionRow } from '@/components/wallet/wallet-transaction-row';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { useWalletStore } from '@/stores/use-wallet-store';

const FILTER_OPTIONS: readonly WalletTransactionFilter[] = [
  'All',
  'Credits',
  'Debits',
];

function createTransactionsStyles(colors: AgrochordThemeColors) {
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
    controlsBlock: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xxs,
      paddingBottom: AGROCHORD_SPACING.sm,
      gap: AGROCHORD_SPACING.sm,
    },
    searchBox: {
      height: 44,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      paddingHorizontal: AGROCHORD_SPACING.sm + 2,
      gap: AGROCHORD_SPACING.xs,
    },
    searchInput: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      color: colors.textPrimary,
      paddingVertical: 0,
    },
    filterRow: {
      flexDirection: 'row' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    filterPill: {
      height: 36,
      paddingHorizontal: AGROCHORD_SPACING.md,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    filterPillSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    filterPillText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    filterPillTextSelected: {
      color: colors.textOnPrimary,
    },
    listContent: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingBottom: AGROCHORD_SPACING.xxl,
    },
    rowCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: AGROCHORD_SPACING.xs + 2,
      overflow: 'hidden' as const,
    },
    emptyWrap: {
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      paddingVertical: AGROCHORD_SPACING.xxl,
      paddingHorizontal: AGROCHORD_SPACING.lg,
      gap: AGROCHORD_SPACING.xs,
    },
    emptyTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    emptySubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      color: colors.textSecondary,
      textAlign: 'center' as const,
    },
  };
}

export default function WalletTransactionsScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createTransactionsStyles);

  const transactions = useWalletStore((state) => state.transactions);
  const refreshTransactions = useWalletStore(
    (state) => state.refreshTransactions,
  );

  useFocusEffect(
    useCallback(() => {
      void refreshTransactions();
    }, [refreshTransactions]),
  );

  const [selectedFilter, setSelectedFilter] =
    useState<WalletTransactionFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTransactions = useMemo(() => {
    const trimmedQuery = searchQuery.trim().toLowerCase();
    return transactions.filter((transaction) => {
      if (
        selectedFilter === 'Credits' &&
        transaction.direction !== 'credit'
      ) {
        return false;
      }
      if (selectedFilter === 'Debits' && transaction.direction !== 'debit') {
        return false;
      }
      if (!trimmedQuery) {
        return true;
      }
      return (
        transaction.title.toLowerCase().includes(trimmedQuery) ||
        transaction.referenceCode.toLowerCase().includes(trimmedQuery) ||
        transaction.transactionTypeLabel.toLowerCase().includes(trimmedQuery)
      );
    });
  }, [searchQuery, selectedFilter, transactions]);

  const handleOpenTransaction = useCallback(
    (transactionId: string) => {
      router.push({
        pathname: '/wallet/transactions/[id]',
        params: { id: transactionId },
      });
    },
    [router],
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
          <Text style={styles.headerTitle}>Transactions</Text>
          <View style={styles.headerSpacer} />
        </View>
      </SafeAreaView>

      <View style={styles.controlsBlock}>
        <View style={styles.searchBox}>
          <Search color={colors.textSecondary} size={18} strokeWidth={2} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search transactions..."
            placeholderTextColor={colors.textMuted}
            style={styles.searchInput}
            returnKeyType="search"
          />
          {searchQuery.length > 0 ? (
            <Pressable
              onPress={() => setSearchQuery('')}
              hitSlop={8}
              accessibilityLabel="Clear search"
            >
              <X color={colors.textSecondary} size={16} />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.filterRow}>
          {FILTER_OPTIONS.map((filterOption) => {
            const isSelected = selectedFilter === filterOption;
            return (
              <Pressable
                key={filterOption}
                onPress={() => setSelectedFilter(filterOption)}
                style={[
                  styles.filterPill,
                  isSelected ? styles.filterPillSelected : null,
                ]}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    isSelected ? styles.filterPillTextSelected : null,
                  ]}
                >
                  {filterOption}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <FlashList
        data={filteredTransactions}
        keyExtractor={(transaction: WalletTransaction) => transaction.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }: { item: WalletTransaction }) => (
          <View style={styles.rowCard}>
            <WalletTransactionRow
              transaction={item}
              showFullTimestamp
              showStatusPill
              onPress={handleOpenTransaction}
            />
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyTitle}>No matching transactions</Text>
            <Text style={styles.emptySubtitle}>
              Try switching filters or searching with a different keyword.
            </Text>
          </View>
        }
      />
    </View>
  );
}
