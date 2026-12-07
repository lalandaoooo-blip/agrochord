import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import type { WalletTransaction } from '@agrochord/types';
import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ActivityIcon } from '@/components/shared/activity-icon';
import { useThemedStyles } from '@/hooks/use-app-theme';
import { formatShopNaira } from '@/utils/format-shop-price';

interface WalletTransactionRowProps {
  transaction: WalletTransaction;
  showFullTimestamp?: boolean;
  showStatusPill?: boolean;
  onPress: (transactionId: string) => void;
}

function createRowStyles(colors: AgrochordThemeColors) {
  return {
    rowPressable: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
      paddingVertical: AGROCHORD_SPACING.sm,
      paddingHorizontal: AGROCHORD_SPACING.sm + 2,
    },
    iconBox: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    middleColumn: {
      flex: 1,
      gap: 2,
    },
    title: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 21,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    dateLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 16,
      color: colors.textSecondary,
    },
    statusPillWrap: {
      alignSelf: 'flex-start' as const,
      marginTop: 4,
      borderRadius: AGROCHORD_RADII.pill,
      paddingHorizontal: AGROCHORD_SPACING.xs + 2,
      paddingVertical: 3,
    },
    statusSuccessfulBg: {
      backgroundColor: colors.successSoft,
    },
    statusPendingBg: {
      backgroundColor: colors.surfaceSecondary,
    },
    statusFailedBg: {
      backgroundColor: colors.errorSoft,
    },
    statusText: {
      fontSize: 11,
      lineHeight: 14,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
    },
    statusSuccessfulText: {
      color: colors.success,
    },
    statusPendingText: {
      color: colors.textSecondary,
    },
    statusFailedText: {
      color: colors.error,
    },
    amountText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
      textAlign: 'right' as const,
    },
    creditAmount: {
      color: colors.textPrimary,
    },
    debitAmount: {
      color: colors.error,
    },
  };
}

export const WalletTransactionRow = memo(function WalletTransactionRow({
  transaction,
  showFullTimestamp = false,
  showStatusPill = false,
  onPress,
}: WalletTransactionRowProps) {
  const styles = useThemedStyles(createRowStyles);
  const isCredit = transaction.direction === 'credit';
  const signedAmount = `${isCredit ? '+' : '-'}${formatShopNaira(transaction.amountKobo)}`;

  const statusBgStyle =
    transaction.status === 'Successful'
      ? styles.statusSuccessfulBg
      : transaction.status === 'Pending'
        ? styles.statusPendingBg
        : styles.statusFailedBg;

  const statusTextStyle =
    transaction.status === 'Successful'
      ? styles.statusSuccessfulText
      : transaction.status === 'Pending'
        ? styles.statusPendingText
        : styles.statusFailedText;

  return (
    <Pressable
      onPress={() => onPress(transaction.id)}
      style={styles.rowPressable}
      accessibilityRole="button"
      accessibilityLabel={`${transaction.title}, ${signedAmount}`}
    >
      <View style={styles.iconBox}>
        <ActivityIcon kind={transaction.iconKind} size={22} />
      </View>

      <View style={styles.middleColumn}>
        <Text style={styles.title} numberOfLines={1}>
          {transaction.title}
        </Text>
        <Text style={styles.dateLabel}>
          {showFullTimestamp
            ? transaction.fullTimestampLabel
            : transaction.relativeDateLabel}
        </Text>
        {showStatusPill ? (
          <View style={[styles.statusPillWrap, statusBgStyle]}>
            <Text style={[styles.statusText, statusTextStyle]}>
              {transaction.status}
            </Text>
          </View>
        ) : null}
      </View>

      <Text
        style={[
          styles.amountText,
          isCredit ? styles.creditAmount : styles.debitAmount,
        ]}
      >
        {signedAmount}
      </Text>
    </Pressable>
  );
});
