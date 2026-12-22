import {
  AGROCHORD_PALETTE,
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { formatNaira } from '@agrochord/types';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Sprout } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { AGROCHORD_QUERY_KEYS } from '@/hooks/use-live-queries';
import { agrochordApiClient } from '@/services/api-client';

type PlantationReturnFilter = 'All' | 'Palm Tree' | 'Cashew';

const RETURN_FILTERS: readonly PlantationReturnFilter[] = [
  'All',
  'Palm Tree',
  'Cashew',
];

function createReturnsStyles(colors: AgrochordThemeColors) {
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
      gap: 4,
    },
    heroCaption: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      color: AGROCHORD_PALETTE.sageBackground,
    },
    heroAmount: {
      fontSize: 30,
      lineHeight: 36,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: AGROCHORD_PALETTE.white,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    heroNext: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      color: AGROCHORD_PALETTE.warmGold,
      marginTop: 2,
    },
    filterRow: {
      flexDirection: 'row' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    filterPill: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingVertical: 7,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    filterPillActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    filterText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textSecondary,
    },
    filterTextActive: {
      color: colors.textOnPrimary,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
    },
    payoutListCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: AGROCHORD_SPACING.md,
    },
    payoutRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      paddingVertical: AGROCHORD_SPACING.md,
    },
    payoutDivider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
    },
    payoutName: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    payoutSub: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      color: colors.textSecondary,
    },
    payoutAmount: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.success,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    sectionTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    cardsRow: {
      flexDirection: 'row' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    plantationCard: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.xs,
    },
    iconBox: {
      height: 54,
      borderRadius: AGROCHORD_RADII.md,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    plantationTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    plantationSub: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      color: colors.textSecondary,
    },
    plantationTag: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.success,
    },
  };
}

export default function YearlyReturnsScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const returnStyles = useThemedStyles(createReturnsStyles);
  const [selectedFilter, setSelectedFilter] =
    useState<PlantationReturnFilter>('All');

  const returnsQuery = useQuery({
    queryKey: AGROCHORD_QUERY_KEYS.returns,
    queryFn: () => agrochordApiClient.listReturns({ limit: 50 }),
  });

  const livePayouts = useMemo(
    () =>
      (returnsQuery.data?.items ?? []).map((item) => ({
        id: item.id,
        plantationName: item.assetName,
        yearLabel: `Cycle ${item.cycleIndex}`,
        paidAtLabel: new Date(item.paidAt).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        payoutKobo: item.amountKobo,
      })),
    [returnsQuery.data],
  );

  const filteredPayouts = useMemo(() => {
    if (selectedFilter === 'All') {
      return livePayouts;
    }
    return livePayouts.filter((entry) =>
      entry.plantationName.toLowerCase().includes(selectedFilter.toLowerCase()),
    );
  }, [livePayouts, selectedFilter]);

  const totalPaidKobo = useMemo(
    () =>
      returnsQuery.data?.summary.totalYieldEarnedKobo ??
      filteredPayouts.reduce(
        (accumulator, entry) => accumulator + entry.payoutKobo,
        0,
      ),
    [filteredPayouts, returnsQuery.data],
  );

  return (
    <View style={returnStyles.screenContainer}>
      <StatusBar style="light" />
      <SafeAreaView edges={['top']} style={returnStyles.topSafeArea}>
        <View style={returnStyles.topBarRow}>
          <Pressable
            onPress={() => router.back()}
            style={returnStyles.backButton}
          >
            <ArrowLeft color={AGROCHORD_PALETTE.white} size={20} />
          </Pressable>
          <Text style={returnStyles.topTitle}>Yearly returns</Text>
          <View style={returnStyles.topSpacer} />
        </View>
      </SafeAreaView>

      <View style={returnStyles.sheetBody}>
        <ScrollView
          contentContainerStyle={returnStyles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={returnStyles.heroCard}>
            <Text style={returnStyles.heroCaption}>Paid out so far</Text>
            <Text selectable style={returnStyles.heroAmount}>
              {formatNaira(totalPaidKobo).replace('.00', '')}
            </Text>
            <Text style={returnStyles.heroNext}>
              Next harvest: Palm Tree, Mar 2027
            </Text>
          </View>

          <View style={returnStyles.filterRow}>
            {RETURN_FILTERS.map((filter) => {
              const isActive = filter === selectedFilter;
              return (
                <Pressable
                  key={filter}
                  onPress={() => setSelectedFilter(filter)}
                  style={[
                    returnStyles.filterPill,
                    isActive ? returnStyles.filterPillActive : null,
                  ]}
                >
                  <Text
                    style={[
                      returnStyles.filterText,
                      isActive ? returnStyles.filterTextActive : null,
                    ]}
                  >
                    {filter}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={returnStyles.payoutListCard}>
            {filteredPayouts.length === 0 ? (
              <Text style={returnStyles.payoutSub}>
                No yield payouts recorded yet. Recurring payouts from your active
                plantations and assets will appear here.
              </Text>
            ) : (
              filteredPayouts.map((entry, index) => (
                <View key={entry.id}>
                  {index > 0 ? (
                    <View style={returnStyles.payoutDivider} />
                  ) : null}
                  <View style={returnStyles.payoutRow}>
                    <View>
                      <Text style={returnStyles.payoutName}>
                        {entry.plantationName}
                      </Text>
                      <Text style={returnStyles.payoutSub}>
                        {entry.yearLabel} · {entry.paidAtLabel}
                      </Text>
                    </View>
                    <Text selectable style={returnStyles.payoutAmount}>
                      +{formatNaira(entry.payoutKobo).replace('.00', '')}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </View>

          <Text style={returnStyles.sectionTitle}>
            Open to lease: tree plantations
          </Text>

          <View style={returnStyles.cardsRow}>
            <Pressable
              onPress={() =>
                router.push({
                  pathname: '/asset/[id]',
                  params: { id: 'palm-tree' },
                })
              }
              style={returnStyles.plantationCard}
            >
              <View style={returnStyles.iconBox}>
                <Sprout color={colors.success} size={22} />
              </View>
              <Text style={returnStyles.plantationTitle}>Palm Tree</Text>
              <Text style={returnStyles.plantationSub}>
                5 mature trees · 1–3 yr lease
              </Text>
              <Text style={returnStyles.plantationTag}>Yearly payout</Text>
            </Pressable>

            <Pressable
              onPress={() =>
                router.push({
                  pathname: '/asset/[id]',
                  params: { id: 'cashew' },
                })
              }
              style={returnStyles.plantationCard}
            >
              <View style={returnStyles.iconBox}>
                <Sprout color={colors.success} size={22} />
              </View>
              <Text style={returnStyles.plantationTitle}>Cashew</Text>
              <Text style={returnStyles.plantationSub}>
                8 mature trees · 1–3 yr lease
              </Text>
              <Text style={returnStyles.plantationTag}>Yearly payout</Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
