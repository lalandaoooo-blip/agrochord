import {
  AGROCHORD_PALETTE,
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { formatNaira } from '@agrochord/types';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AlertTriangle, ArrowLeft } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Pressable, Switch, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import {
  AGROCHORD_QUERY_KEYS,
  invalidateAgrochordQueries,
} from '@/hooks/use-live-queries';
import { agrochordApiClient } from '@/services/api-client';

interface PlotPlanTier {
  id: 'land-starter' | 'land-standard' | 'land-large';
  name: string;
  areaSqm: number;
  capacityUnits: number;
  priceKobo: number;
}

const PLOT_PLAN_TIERS: readonly PlotPlanTier[] = [
  {
    id: 'land-starter',
    name: 'Starter',
    areaSqm: 200,
    capacityUnits: 5,
    priceKobo: 500_000,
  },
  {
    id: 'land-standard',
    name: 'Standard',
    areaSqm: 400,
    capacityUnits: 10,
    priceKobo: 900_000,
  },
  {
    id: 'land-large',
    name: 'Large',
    areaSqm: 800,
    capacityUnits: 20,
    priceKobo: 1_600_000,
  },
];

function createManagePlotStyles(colors: AgrochordThemeColors) {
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
    topTitle: {
      flex: 1,
      textAlign: 'center' as const,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg + 1,
      lineHeight: 26,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: AGROCHORD_PALETTE.white,
    },
    topSpacer: {
      width: 36,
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
    heroTopLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      color: AGROCHORD_PALETTE.sageBackground,
    },
    heroCapacity: {
      fontSize: 28,
      lineHeight: 34,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: AGROCHORD_PALETTE.white,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    progressTrack: {
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.brandForest,
      overflow: 'hidden' as const,
    },
    progressFill: {
      height: 8,
      borderRadius: 4,
      backgroundColor: AGROCHORD_PALETTE.warmGold,
    },
    heroFooterRow: {
      flexDirection: 'row' as const,
      justifyContent: 'space-between' as const,
    },
    heroFooterText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      color: AGROCHORD_PALETTE.sageBackground,
    },
    sectionTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    growingCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm,
    },
    cropRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    cropName: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    cropUnits: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textSecondary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    cropBarTrack: {
      height: 6,
      borderRadius: 3,
      backgroundColor: colors.surfaceSecondary,
      overflow: 'hidden' as const,
    },
    cropBarFill: {
      height: 6,
      borderRadius: 3,
      backgroundColor: colors.success,
    },
    cropHint: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 17,
      color: colors.textSecondary,
    },
    addCropButton: {
      backgroundColor: colors.primary,
      borderRadius: AGROCHORD_RADII.pill,
      paddingVertical: AGROCHORD_SPACING.sm + 2,
      alignItems: 'center' as const,
    },
    addCropButtonDisabled: {
      backgroundColor: colors.surfaceSecondary,
    },
    addCropText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
    addCropTextDisabled: {
      color: colors.textSecondary,
    },
    planCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderWidth: 1.5,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    planCardActive: {
      borderColor: colors.brandForest,
    },
    planName: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    planSpec: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      color: colors.textSecondary,
    },
    planRight: {
      alignItems: 'flex-end' as const,
      gap: 2,
    },
    planPrice: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    planAction: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.success,
    },
    warnBanner: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
      backgroundColor: colors.errorSoft,
      borderRadius: AGROCHORD_RADII.md,
      padding: AGROCHORD_SPACING.sm + 2,
    },
    warnText: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.error,
    },
    graceBanner: {
      backgroundColor: colors.successSoft,
      borderRadius: AGROCHORD_RADII.lg,
      padding: AGROCHORD_SPACING.md,
    },
    graceText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      color: colors.textPrimary,
    },
  };
}

export default function ManageLandPlotScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { colors } = useAppTheme();
  const plotStyles = useThemedStyles(createManagePlotStyles);
  const [downgradeWarning, setDowngradeWarning] = useState<string | null>(null);
  const [isTogglingRenew, setIsTogglingRenew] = useState(false);

  const plansQuery = useQuery({
    queryKey: AGROCHORD_QUERY_KEYS.landPlans,
    queryFn: () => agrochordApiClient.getLandPlans(),
  });

  const subscriptionsQuery = useQuery({
    queryKey: AGROCHORD_QUERY_KEYS.landSubscriptions,
    queryFn: () => agrochordApiClient.getMyLandSubscriptions(),
  });

  const activeSubscription = subscriptionsQuery.data?.activeSubscription ?? null;
  const planTiers: readonly PlotPlanTier[] = (plansQuery.data ?? []).length > 0
    ? plansQuery.data!.map((plan) => ({
        id: plan.slug as PlotPlanTier['id'],
        name: plan.name.replace(' Plot', ''),
        areaSqm: plan.areaSqm,
        capacityUnits: plan.totalCapacityUnits,
        priceKobo: plan.priceKobo,
      }))
    : PLOT_PLAN_TIERS;

  const activeTier = activeSubscription
    ? (planTiers.find((tier) => tier.id === activeSubscription.plan.slug) ?? {
        id: activeSubscription.plan.slug as PlotPlanTier['id'],
        name: activeSubscription.plan.name.replace(' Plot', ''),
        areaSqm: activeSubscription.plan.areaSqm,
        capacityUnits: activeSubscription.totalCapacityUnits,
        priceKobo: activeSubscription.plan.priceKobo,
      })
    : null;
  const usedLandUnits = activeSubscription?.usedCapacityUnits ?? 0;
  const totalLandUnits = activeSubscription?.totalCapacityUnits ?? 0;
  const freeLandUnits = activeSubscription?.freeCapacityUnits ?? 0;
  const usagePercent =
    totalLandUnits > 0
      ? Math.min(100, Math.round((usedLandUnits / totalLandUnits) * 100))
      : 0;

  const renewalDateLabel = activeSubscription
    ? new Date(activeSubscription.expiresAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Not subscribed';

  const cropsOnPlot = activeSubscription?.allocatedHoldings ?? [];

  const handleSelectPlanTier = (tier: PlotPlanTier) => {
    if (activeTier && tier.id === activeTier.id) {
      return;
    }

    if (activeSubscription && tier.capacityUnits < usedLandUnits) {
      setDowngradeWarning(
        `Cannot switch to ${tier.name} (${tier.capacityUnits} LU) while ${usedLandUnits} LU is actively planted.`,
      );
      return;
    }

    setDowngradeWarning(null);
    router.push({
      pathname: '/buy/[id]',
      params: { id: tier.id },
    });
  };

  const handleToggleAutoRenew = async (nextAutoRenew: boolean) => {
    if (!activeSubscription || isTogglingRenew) {
      return;
    }
    setIsTogglingRenew(true);
    try {
      await agrochordApiClient.updateLandSubscription({
        autoRenew: nextAutoRenew,
      });
      await invalidateAgrochordQueries(queryClient);
    } catch (error) {
      Alert.alert(
        'Unable to Update',
        error instanceof Error
          ? error.message
          : 'Could not update auto-renew preference',
      );
    } finally {
      setIsTogglingRenew(false);
    }
  };

  return (
    <View style={plotStyles.screenContainer}>
      <StatusBar style="light" />
      <SafeAreaView edges={['top']} style={plotStyles.topSafeArea}>
        <View style={plotStyles.topBarRow}>
          <Pressable
            onPress={() => router.back()}
            style={plotStyles.backButton}
          >
            <ArrowLeft color={AGROCHORD_PALETTE.white} size={20} />
          </Pressable>
          <Text style={plotStyles.topTitle}>My Farm · Land</Text>
          <View style={plotStyles.topSpacer} />
        </View>
      </SafeAreaView>

      <View style={plotStyles.sheetBody}>
        <ScrollView
          contentContainerStyle={plotStyles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={plotStyles.heroCard}>
            <Text style={plotStyles.heroTopLabel}>
              {activeTier
                ? `${activeTier.name} · ${activeTier.areaSqm} sqm`
                : 'No active land yet'}
            </Text>
            <Text selectable style={plotStyles.heroCapacity}>
              {activeSubscription
                ? `${usedLandUnits} of ${totalLandUnits} land units`
                : '0 of 0 land units'}
            </Text>
            <View style={plotStyles.progressTrack}>
              <View
                style={[
                  plotStyles.progressFill,
                  { width: `${usagePercent}%` },
                ]}
              />
            </View>
            <View style={plotStyles.heroFooterRow}>
              <Text style={plotStyles.heroFooterText}>
                {freeLandUnits} units free
              </Text>
              <Text style={plotStyles.heroFooterText}>
                {activeSubscription
                  ? `Active · renews ${renewalDateLabel}`
                  : 'Subscribe to a plan below'}
              </Text>
            </View>
          </View>

          {activeSubscription ? (
            <View style={plotStyles.planCard}>
              <View>
                <Text style={plotStyles.planName}>Auto-renew monthly</Text>
                <Text style={plotStyles.planSpec}>
                  Keep your land capacity active at renewal
                </Text>
              </View>
              <Switch
                value={activeSubscription.autoRenew}
                disabled={isTogglingRenew}
                onValueChange={handleToggleAutoRenew}
                trackColor={{
                  false: colors.border,
                  true: colors.brandForest,
                }}
                thumbColor={AGROCHORD_PALETTE.white}
              />
            </View>
          ) : null}

          {activeSubscription ? (
            <>
              <Text style={plotStyles.sectionTitle}>Growing on your land</Text>

              <View style={plotStyles.growingCard}>
                {cropsOnPlot.length === 0 ? (
                  <Text style={plotStyles.cropHint}>
                    No crops currently occupying your land units.
                  </Text>
                ) : (
                  cropsOnPlot.map((crop) => (
                    <Pressable
                      key={crop.holdingId}
                      onPress={() =>
                        router.push({
                          pathname: '/holding/[id]',
                          params: { id: crop.holdingId },
                        })
                      }
                    >
                      <View style={plotStyles.cropRow}>
                        <Text style={plotStyles.cropName}>
                          {crop.assetName}
                        </Text>
                        <Text style={plotStyles.cropUnits}>
                          {crop.allocatedLandUnits} units
                        </Text>
                      </View>
                    </Pressable>
                  ))
                )}

                <View style={plotStyles.cropBarTrack}>
                  <View
                    style={[
                      plotStyles.cropBarFill,
                      { width: `${usagePercent}%` },
                    ]}
                  />
                </View>

                <Text style={plotStyles.cropHint}>
                  Mix seasonal crops to fill your free units, just like farmers
                  do on real land. Plantations do not consume your land
                  capacity.
                </Text>

                <Pressable
                  disabled={freeLandUnits <= 0}
                  onPress={() => router.navigate('/(tabs)/markets')}
                  style={[
                    plotStyles.addCropButton,
                    freeLandUnits <= 0
                      ? plotStyles.addCropButtonDisabled
                      : null,
                  ]}
                >
                  <Text
                    style={[
                      plotStyles.addCropText,
                      freeLandUnits <= 0
                        ? plotStyles.addCropTextDisabled
                        : null,
                    ]}
                  >
                    {freeLandUnits > 0 ? 'Add a crop' : 'No free land units'}
                  </Text>
                </Pressable>
              </View>
            </>
          ) : null}

          <Text style={plotStyles.sectionTitle}>Land plans</Text>

          {downgradeWarning ? (
            <View style={plotStyles.warnBanner}>
              <AlertTriangle color={colors.error} size={16} />
              <Text style={plotStyles.warnText}>{downgradeWarning}</Text>
            </View>
          ) : null}

          {planTiers.map((tier) => {
            const isCurrent = Boolean(activeTier && tier.id === activeTier.id);
            const actionLabel = isCurrent
              ? 'Your plan'
              : !activeTier
                ? 'Subscribe'
                : tier.capacityUnits > activeTier.capacityUnits
                  ? 'Upgrade'
                  : 'Downgrade';

            return (
              <Pressable
                key={tier.id}
                onPress={() => handleSelectPlanTier(tier)}
                style={[
                  plotStyles.planCard,
                  isCurrent ? plotStyles.planCardActive : null,
                ]}
              >
                <View>
                  <Text style={plotStyles.planName}>{tier.name}</Text>
                  <Text style={plotStyles.planSpec}>
                    {tier.areaSqm} sqm · {tier.capacityUnits} land units
                  </Text>
                </View>

                <View style={plotStyles.planRight}>
                  <Text style={plotStyles.planPrice}>
                    {formatNaira(tier.priceKobo).replace('.00', '')} /month
                  </Text>
                  <Text style={plotStyles.planAction}>{actionLabel}</Text>
                </View>
              </Pressable>
            );
          })}

          <View style={plotStyles.graceBanner}>
            <Text style={plotStyles.graceText}>
              Missed a payment? You have 10 days before your land is
              reassigned. Reminders are sent before expiry.
            </Text>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
