import { formatNaira } from '@agrochord/types';
import { Pressable, Text, View } from 'react-native';
import { ScreenShell } from '@/components/screen-shell';
import { TabPlaceholderCard } from '@/components/tab-placeholder-card';
import { useAppTheme } from '@/hooks/use-app-theme';

export default function WalletScreen() {
  const { styles } = useAppTheme();

  return (
    <ScreenShell
      header={
        <View>
          <Text style={styles.screenTitle}>NGN Wallet</Text>
          <Text style={styles.screenSubtitle}>
            Manage Naira deposits, payouts & ledger
          </Text>
        </View>
      }
    >
      <View style={styles.heroCard}>
        <Text style={styles.heroLabel}>Available Balance</Text>
        <Text selectable style={styles.heroAmount}>
          {formatNaira(0)}
        </Text>
        <Text style={styles.heroMetaText}>
          Paystack & Flutterwave funding enabled in Phase 1
        </Text>
      </View>

      <View style={styles.buttonRow}>
        <Pressable
          disabled
          style={[
            styles.primaryButton,
            styles.flexItem,
            styles.primaryButtonDisabled,
          ]}
        >
          <Text style={styles.primaryButtonText}>Deposit NGN</Text>
        </Pressable>
        <Pressable
          disabled
          style={[
            styles.secondaryButton,
            styles.flexItem,
            styles.primaryButtonDisabled,
          ]}
        >
          <Text style={styles.secondaryButtonText}>Withdraw</Text>
        </Pressable>
      </View>

      <TabPlaceholderCard
        title="Transaction History"
        description="Double-entry NGN ledger entries for deposits, asset purchases, insurance premiums, yields, and sales will appear here."
        phaseLabel="Phase 1"
      />
    </ScreenShell>
  );
}
