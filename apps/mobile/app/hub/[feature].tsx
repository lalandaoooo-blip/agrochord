import type { AgrochordThemeColors } from '@agrochord/design-tokens';
import { AGROCHORD_SPACING } from '@agrochord/design-tokens';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { ScreenShell } from '@/components/screen-shell';
import { TabPlaceholderCard } from '@/components/tab-placeholder-card';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

interface HubFeatureDetails {
  title: string;
  subtitle: string;
  description: string;
  phaseLabel: string;
}

const HUB_FEATURE_MAP: Record<string, HubFeatureDetails> = {
  'my-farm': {
    title: 'My Farm & Growth',
    subtitle: 'Active livestock & crop cultivation',
    description:
      'Monitor growth milestones, farm operations logs, estimated maturity dates, and recurring egg yields from layer hens.',
    phaseLabel: 'Core UI Next',
  },
  'tuesday-live': {
    title: 'Tuesday Live Trading Day',
    subtitle: '24-hour weekly agricultural trading event',
    description:
      'Participate in Agrochord’s signature every-Tuesday live market event to buy and trade agricultural assets.',
    phaseLabel: 'Phase 3',
  },
  wallet: {
    title: 'NGN Wallet & Transactions',
    subtitle: 'Deposits, withdrawals & ledger',
    description:
      'Fund your Naira wallet via Paystack or Flutterwave, withdraw payouts, and inspect every double-entry transaction.',
    phaseLabel: 'Core UI Next',
  },
  'land-plans': {
    title: 'Land Subscriptions & Capacity',
    subtitle: 'Subscribe & manage farmland capacity',
    description:
      'Manage active farmland plans and track remaining capacity required before purchasing crop lots.',
    phaseLabel: 'Core UI Next',
  },
  'live-feed': {
    title: 'Community Live Feed',
    subtitle: 'Investor posts, trade cards & farm updates',
    description:
      'Follow Agrochord farmers and investors, publish posts, like, comment, repost, and send direct messages.',
    phaseLabel: 'Phase 3',
  },
  breeding: {
    title: 'Breeding Program',
    subtitle: 'Livestock breeding cohorts & offspring',
    description:
      'Enroll eligible livestock into managed breeding programs and monitor gestation cycles and yields.',
    phaseLabel: 'Phase 2',
  },
  'price-alerts': {
    title: 'Price Alerts & Notifications',
    subtitle: 'Target price triggers & farm updates',
    description:
      'Set NGN price alerts on livestock, crops, and seeds and review all account notifications.',
    phaseLabel: 'Phase 2',
  },
  'b2b-bulk': {
    title: 'B2B Bulk Marketplace',
    subtitle: 'Wholesale orders & business dashboard',
    description:
      'Place bulk commodity and livestock orders with tiered pricing and commercial fulfillment.',
    phaseLabel: 'Phase 4',
  },
  notifications: {
    title: 'Notifications',
    subtitle: 'Price alerts, maturity & trade activity',
    description:
      'Stay updated on price movements, asset maturity milestones, recurring egg yields, and wallet deposits.',
    phaseLabel: 'Phase 2',
  },
  'buy-assets': {
    title: 'Buy Assets',
    subtitle: 'Insured agricultural purchases',
    description:
      'Select livestock, crops, or seeds with transparent pricing, mandatory insurance breakdown, and land capacity verification.',
    phaseLabel: 'Core UI Next',
  },
};

function createFeatureHeaderStyles(colors: AgrochordThemeColors) {
  return {
    backRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    backButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    titleWrap: {
      flex: 1,
    },
  };
}

export default function HubFeatureScreen() {
  const { feature } = useLocalSearchParams<{ feature?: string }>();
  const router = useRouter();
  const { colors, styles } = useAppTheme();
  const headerStyles = useThemedStyles(createFeatureHeaderStyles);

  const featureKey = typeof feature === 'string' ? feature : 'my-farm';
  const details = HUB_FEATURE_MAP[featureKey] ?? {
    title: 'Agrochord Hub',
    subtitle: 'Agricultural marketplace module',
    description: 'This screen is wired into the Agrochord navigation hub.',
    phaseLabel: 'Upcoming',
  };

  return (
    <ScreenShell
      header={
        <View style={headerStyles.backRow}>
          <Stack.Screen options={{ headerShown: false }} />
          <Pressable
            onPress={() => router.back()}
            style={headerStyles.backButton}
          >
            <ArrowLeft color={colors.textPrimary} size={20} />
          </Pressable>
          <View style={headerStyles.titleWrap}>
            <Text style={styles.screenTitle}>{details.title}</Text>
            <Text style={styles.screenSubtitle}>{details.subtitle}</Text>
          </View>
        </View>
      }
    >
      <TabPlaceholderCard
        title={details.title}
        description={details.description}
        phaseLabel={details.phaseLabel}
      />
    </ScreenShell>
  );
}
