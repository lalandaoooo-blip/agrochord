import {
  AGROCHORD_PALETTE,
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, ChevronRight, ShieldCheck } from 'lucide-react-native';
import { useMemo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  MOCK_PORTFOLIO_HOLDINGS,
  MOCK_WEEKLY_EGGS,
} from '@/data/mock-portfolio';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { useOrderReceiptStore } from '@/stores/use-order-receipt-store';

function createEggDashboardStyles(colors: AgrochordThemeColors) {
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
      paddingBottom: AGROCHORD_SPACING.xxl,
      gap: AGROCHORD_SPACING.md,
    },
    heroCard: {
      backgroundColor: colors.brandDeep,
      borderRadius: AGROCHORD_RADII.xl,
      padding: AGROCHORD_SPACING.md + 2,
      gap: AGROCHORD_SPACING.xs + 2,
    },
    heroCaption: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      color: AGROCHORD_PALETTE.sageBackground,
    },
    heroBalance: {
      fontSize: 32,
      lineHeight: 38,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: AGROCHORD_PALETTE.white,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    heroMetaRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    layingPill: {
      backgroundColor: AGROCHORD_PALETTE.warmGold,
      borderRadius: AGROCHORD_RADII.pill,
      paddingHorizontal: AGROCHORD_SPACING.sm,
      paddingVertical: 3,
    },
    layingPillText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: AGROCHORD_PALETTE.forestGreen,
    },
    weekLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      color: AGROCHORD_PALETTE.sageBackground,
    },
    progressTrack: {
      height: 7,
      borderRadius: 4,
      backgroundColor: colors.brandForest,
      overflow: 'hidden' as const,
      marginTop: 2,
    },
    progressFill: {
      height: 7,
      borderRadius: 4,
      backgroundColor: AGROCHORD_PALETTE.warmGold,
    },
    chartCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm,
    },
    chartHeaderRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    chartTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    chartTotal: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textSecondary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    barsRow: {
      flexDirection: 'row' as const,
      alignItems: 'flex-end' as const,
      justifyContent: 'space-between' as const,
      height: 98,
      gap: 6,
      paddingTop: AGROCHORD_SPACING.xs,
    },
    barColumn: {
      flex: 1,
      alignItems: 'center' as const,
      justifyContent: 'flex-end' as const,
      gap: 4,
    },
    barTrack: {
      width: '100%' as const,
      borderRadius: 6,
      backgroundColor: colors.surfaceSecondary,
    },
    barCurrent: {
      width: '100%' as const,
      borderRadius: 6,
      backgroundColor: colors.accent,
    },
    barWeekLabel: {
      fontSize: 10,
      color: colors.textSecondary,
    },
    sectionTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    primaryActionCard: {
      backgroundColor: colors.primary,
      borderRadius: AGROCHORD_RADII.lg,
      padding: AGROCHORD_SPACING.md,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    primaryActionTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
    primaryActionSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      color: colors.textOnPrimary,
      opacity: 0.9,
    },
    secondaryActionCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    secondaryActionTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    secondaryActionSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      color: colors.textSecondary,
    },
    protectionBanner: {
      flexDirection: 'row' as const,
      alignItems: 'flex-start' as const,
      gap: AGROCHORD_SPACING.xs + 2,
      backgroundColor: colors.successSoft,
      borderRadius: AGROCHORD_RADII.lg,
      padding: AGROCHORD_SPACING.md,
    },
    protectionText: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      color: colors.textPrimary,
    },
  };
}

export default function EggDashboardScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { colors } = useAppTheme();
  const eggStyles = useThemedStyles(createEggDashboardStyles);

  const holding = useMemo(
    () =>
      MOCK_PORTFOLIO_HOLDINGS.find((entry) => entry.id === id) ??
      MOCK_PORTFOLIO_HOLDINGS.find((entry) => entry.eggBalance !== undefined) ??
      MOCK_PORTFOLIO_HOLDINGS[0]!,
    [id],
  );

  const eggBalance = holding.eggBalance ?? 1240;
  const layingRate = holding.layingRatePercent ?? 87;
  const weekCurrent = holding.flockWeekCurrent ?? 49;
  const weekTotal = holding.flockWeekTotal ?? 72;
  const progressPercent = Math.min(100, Math.round((weekCurrent / weekTotal) * 100));
  const maxWeeklyEggs = Math.max(
    ...MOCK_WEEKLY_EGGS.map((entry) => entry.count),
    1,
  );

  const submitEggActionReceipt = (mode: 'sell' | 'deliver') => {
    const estimatedPayoutKobo = eggBalance * 15_000;
    useOrderReceiptStore.getState().setLatestReceipt({
      orderId: '#AG20261204-EGG',
      assetId: holding.assetId ?? 'layer-hens',
      assetName: 'Layer Eggs',
      category: 'Livestock',
      imageKey: 'asset-layer-hens',
      badgeLabel: `${eggBalance.toLocaleString()} eggs`,
      totalPaidKobo: mode === 'sell' ? estimatedPayoutKobo : 250_000,
      dateTimeLabel: 'Today · Just now',
      paymentMethodLabel:
        mode === 'sell' ? 'Agrochord Wallet' : 'Wallet Balance',
      headline: mode === 'sell' ? 'Eggs Sold!' : 'Egg Delivery Scheduled!',
      confirmationMessage:
        mode === 'sell'
          ? `Proceeds from ${eggBalance.toLocaleString()} fresh eggs are queued for your wallet.`
          : `${eggBalance.toLocaleString()} fresh eggs will be packed and delivered to your address.`,
    });
    router.replace('/buy/success');
  };

  return (
    <View style={eggStyles.screenContainer}>
      <StatusBar style="light" />
      <SafeAreaView edges={['top']} style={eggStyles.topSafeArea}>
        <View style={eggStyles.topBarRow}>
          <Pressable
            onPress={() => router.back()}
            style={eggStyles.backButton}
          >
            <ArrowLeft color={AGROCHORD_PALETTE.white} size={20} />
          </Pressable>
          <View style={eggStyles.topTitles}>
            <Text style={eggStyles.topTitle}>Egg dashboard</Text>
            <Text style={eggStyles.topSubtitle}>{holding.subtitle}</Text>
          </View>
        </View>
      </SafeAreaView>

      <View style={eggStyles.sheetBody}>
        <ScrollView
          contentContainerStyle={eggStyles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={eggStyles.heroCard}>
            <Text style={eggStyles.heroCaption}>Eggs ready to collect</Text>
            <Text selectable style={eggStyles.heroBalance}>
              {eggBalance.toLocaleString()}
            </Text>

            <View style={eggStyles.heroMetaRow}>
              <View style={eggStyles.layingPill}>
                <Text style={eggStyles.layingPillText}>
                  {layingRate}% laying rate
                </Text>
              </View>
              <Text style={eggStyles.weekLabel}>
                Week {weekCurrent} of {weekTotal}
              </Text>
            </View>

            <View style={eggStyles.progressTrack}>
              <View
                style={[
                  eggStyles.progressFill,
                  { width: `${progressPercent}%` },
                ]}
              />
            </View>
          </View>

          <View style={eggStyles.chartCard}>
            <View style={eggStyles.chartHeaderRow}>
              <Text style={eggStyles.chartTitle}>Eggs laid per week</Text>
              <Text style={eggStyles.chartTotal}>2,740 this week</Text>
            </View>

            <View style={eggStyles.barsRow}>
              {MOCK_WEEKLY_EGGS.map((entry, index) => {
                const isLatest = index === MOCK_WEEKLY_EGGS.length - 1;
                const height = Math.max(
                  24,
                  Math.round((entry.count / maxWeeklyEggs) * 72),
                );
                return (
                  <View key={entry.week} style={eggStyles.barColumn}>
                    <View
                      style={[
                        isLatest ? eggStyles.barCurrent : eggStyles.barTrack,
                        { height },
                      ]}
                    />
                    <Text style={eggStyles.barWeekLabel}>{entry.week}</Text>
                  </View>
                );
              })}
            </View>
          </View>

          <Text style={eggStyles.sectionTitle}>
            What should we do with your eggs?
          </Text>

          <Pressable
            onPress={() => submitEggActionReceipt('sell')}
            style={eggStyles.primaryActionCard}
          >
            <View>
              <Text style={eggStyles.primaryActionTitle}>
                Sell on the market
              </Text>
              <Text style={eggStyles.primaryActionSubtitle}>
                Current market price · fee shown before confirmation
              </Text>
            </View>
            <ChevronRight color={colors.textOnPrimary} size={18} />
          </Pressable>

          <Pressable
            onPress={() =>
              router.push({
                pathname: '/process/[id]',
                params: { id: holding.id },
              })
            }
            style={eggStyles.secondaryActionCard}
          >
            <View>
              <Text style={eggStyles.secondaryActionTitle}>
                Process into egg powder or pickled eggs
              </Text>
              <Text style={eggStyles.secondaryActionSubtitle}>
                Flat processing fee · 7 to 14 days
              </Text>
            </View>
            <ChevronRight color={colors.textSecondary} size={18} />
          </Pressable>

          <Pressable
            onPress={() => submitEggActionReceipt('deliver')}
            style={eggStyles.secondaryActionCard}
          >
            <View>
              <Text style={eggStyles.secondaryActionTitle}>
                Deliver to my address
              </Text>
              <Text style={eggStyles.secondaryActionSubtitle}>
                Standard ₦2,500 or express ₦5,000
              </Text>
            </View>
            <ChevronRight color={colors.textSecondary} size={18} />
          </Pressable>

          <View style={eggStyles.protectionBanner}>
            <ShieldCheck color={colors.success} size={18} />
            <Text style={eggStyles.protectionText}>
              Your hens are protected. If a hen is lost mid-cycle, you get a
              replacement hen or a prorated refund for the weeks left.
            </Text>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
