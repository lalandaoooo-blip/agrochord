import { formatNaira } from '@agrochord/types';
import { Pressable, Text, View } from 'react-native';
import { ScreenShell } from '@/components/screen-shell';
import { TabPlaceholderCard } from '@/components/tab-placeholder-card';
import { themeStyles } from '@/styles/theme-styles';

export default function WalletScreen() {
  return (
    <ScreenShell
      header={
        <View>
          <Text style={themeStyles.screenTitle}>NGN Wallet</Text>
          <Text style={themeStyles.screenSubtitle}>
            Manage Naira deposits, payouts & ledger
          </Text>
        </View>
      }
    >
      <View style={themeStyles.heroCard}>
        <Text style={themeStyles.heroLabel}>Available Balance</Text>
        <Text selectable style={themeStyles.heroAmount}>
          {formatNaira(0)}
        </Text>
        <Text style={themeStyles.heroMetaText}>
          Paystack & Flutterwave funding enabled in Phase 1
        </Text>
      </View>

      <View style={themeStyles.buttonRow}>
        <Pressable
          disabled
          style={[
            themeStyles.primaryButton,
            themeStyles.flexItem,
            themeStyles.primaryButtonDisabled,
          ]}
        >
          <Text style={themeStyles.primaryButtonText}>Deposit NGN</Text>
        </Pressable>
        <Pressable
          disabled
          style={[
            themeStyles.secondaryButton,
            themeStyles.flexItem,
            themeStyles.primaryButtonDisabled,
          ]}
        >
          <Text style={themeStyles.secondaryButtonText}>Withdraw</Text>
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

