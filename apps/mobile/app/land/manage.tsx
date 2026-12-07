import {
  AGROCHORD_PALETTE,
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { formatNaira } from '@agrochord/types';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AlertTriangle, ArrowLeft } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MOCK_ACTIVE_LAND_PLOT } from '@/data/mock-portfolio';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { useSettingsStore } from '@/stores/use-settings-store';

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
    addCropText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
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
  const { colors } = useAppTheme();
  const plotStyles = useThemedStyles(createManagePlotStyles);
  const activePlanId = useSettingsStore((state) => state.activeLandPlanId);
  const [downgradeWarning, setDowngradeWarning] = useState<string | null>(null);

  const activeTier =
    PLOT_PLAN_TIERS.find((tier) => tier.id === activePlanId) ??
    PLOT_PLAN_TIERS[1]!;
  const usedLandUnits = MOCK_ACTIVE_LAND_PLOT.usedLandUnits;
  const freeLandUnits = Math.max(0, activeTier.capacityUnits - usedLandUnits);
  const usagePercent = Math.min(
    100,
    Math.round((usedLandUnits / activeTier.capacityUnits) * 100),
  );

  const handleSelectPlanTier = (tier: PlotPlanTier) => {
    if (tier.id === activeTier.id) {
      return;
    }

    if (tier.capacityUnits < usedLandUnits) {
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
          <Text style={plotStyles.topTitle}>My farm · Land plot</Text>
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
              {activeTier.name} plot · {activeTier.areaSqm} sqm
            </Text>
            <Text selectable style={plotStyles.heroCapacity}>
              {usedLandUnits} of {activeTier.capacityUnits} land units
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
                Active · renews {MOCK_ACTIVE_LAND_PLOT.renewalDateLabel}
              </Text>
            </View>
          </View>

          <Text style={plotStyles.sectionTitle}>Growing on your plot</Text>

          <View style={plotStyles.growingCard}>
            {MOCK_ACTIVE_LAND_PLOT.cropsOnPlot.map((crop) => (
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
                  <Text style={plotStyles.cropName}>{crop.cropName}</Text>
                  <Text style={plotStyles.cropUnits}>
                    {crop.landUnits} units
                  </Text>
                </View>
              </Pressable>
            ))}

            <View style={plotStyles.cropBarTrack}>
              <View
                style={[plotStyles.cropBarFill, { width: `${usagePercent}%` }]}
              />
            </View>

            <Text style={plotStyles.cropHint}>
              Mix seasonal crops to fill your free units, just like farmers do
              on real land. Plantations do not consume your plot capacity.
            </Text>

            <Pressable
              onPress={() => router.navigate('/(tabs)/markets')}
              style={plotStyles.addCropButton}
            >
              <Text style={plotStyles.addCropText}>Add a crop</Text>
            </Pressable>
          </View>

          <Text style={plotStyles.sectionTitle}>Plot plans</Text>

          {downgradeWarning ? (
            <View style={plotStyles.warnBanner}>
              <AlertTriangle color={colors.error} size={16} />
              <Text style={plotStyles.warnText}>{downgradeWarning}</Text>
            </View>
          ) : null}

          {PLOT_PLAN_TIERS.map((tier) => {
            const isCurrent = tier.id === activeTier.id;
            const actionLabel = isCurrent
              ? 'Your plan'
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
              Missed a payment? You have {MOCK_ACTIVE_LAND_PLOT.graceDays} days
              before your plot is reassigned. Reminders are sent on day 50, 55,
              and 58.
            </Text>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
