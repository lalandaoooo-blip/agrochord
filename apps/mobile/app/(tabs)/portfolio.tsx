import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import type { PortfolioFilter, PortfolioHolding } from '@agrochord/types';
import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowRight } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { PortfolioHoldingCard } from '@/components/portfolio/portfolio-holding-card';
import { PortfolioTopBar } from '@/components/portfolio/portfolio-top-bar';
import { PortfolioValueCard } from '@/components/shared/portfolio-value-card';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { usePortfolio } from '@/hooks/use-portfolio';

const PORTFOLIO_EMPTY_STATES: Record<
  PortfolioFilter,
  { title: string; subtitle: string }
> = {
  All: {
    title: 'No holdings yet',
    subtitle: 'Assets you buy from the Market will appear here.',
  },
  Growing: {
    title: 'Nothing growing right now',
    subtitle:
      'Active crops, livestock, and plantations will show here while they mature.',
  },
  Ready: {
    title: 'Nothing ready yet',
    subtitle:
      'Matured assets ready to sell, process, or deliver will appear here.',
  },
};

function createPortfolioScreenStyles(colors: AgrochordThemeColors) {
  return {
    screenContainer: {
      flex: 1,
      backgroundColor: colors.background,
    },
    listContent: {
      paddingBottom: AGROCHORD_SPACING.xxl + 24,
      backgroundColor: colors.background,
    },
    headerExtension: {
      backgroundColor: colors.brandForest,
      paddingTop: AGROCHORD_SPACING.xxs,
      marginTop: -2,
    },
    cardPaddingWrap: {
      paddingHorizontal: AGROCHORD_SPACING.md,
    },
    sheetTopCurve: {
      height: 20,
      marginTop: AGROCHORD_SPACING.md,
      backgroundColor: colors.background,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
    },
    listItemPadding: {
      paddingHorizontal: AGROCHORD_SPACING.md,
    },
    itemSeparator: {
      height: AGROCHORD_SPACING.md - 2,
    },
    emptyCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.xl,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingVertical: AGROCHORD_SPACING.xl,
      alignItems: 'center' as const,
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
    plotFooterWrap: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.md,
    },
    plotCard: {
      backgroundColor: colors.surfaceSecondary,
      borderRadius: AGROCHORD_RADII.xl,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.xs + 2,
    },
    plotTopRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    plotTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    plotManageLink: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
    },
    plotManageText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.primary,
    },
    plotSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      color: colors.textSecondary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    plotBarTrack: {
      height: 7,
      borderRadius: 4,
      backgroundColor: colors.surface,
      overflow: 'hidden' as const,
    },
    plotBarFill: {
      height: 7,
      borderRadius: 4,
      backgroundColor: colors.success,
    },
  };
}

export default function PortfolioScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const screenStyles = useThemedStyles(createPortfolioScreenStyles);
  const {
    activeSnapshot,
    selectedFilter,
    setSelectedFilter,
    filteredHoldings,
    activeLandSubscription,
    unreadNotificationsCount,
    isBalanceHidden,
    toggleBalanceVisibility,
    selectedTimeframe,
    cycleTimeframe,
  } = usePortfolio();

  const totalLandUnits = activeLandSubscription?.totalCapacityUnits ?? 0;
  const usedLandUnits = activeLandSubscription?.usedCapacityUnits ?? 0;
  const landUsagePercent =
    totalLandUnits > 0
      ? Math.min(100, (usedLandUnits / totalLandUnits) * 100)
      : 0;

  return (
    <View style={screenStyles.screenContainer}>
      <StatusBar style="light" />

      <PortfolioTopBar
        unreadNotificationsCount={unreadNotificationsCount}
        selectedFilter={selectedFilter}
        onSelectFilter={setSelectedFilter}
      />

      <FlashList
        data={filteredHoldings}
        keyExtractor={(holding: PortfolioHolding) => holding.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={screenStyles.listContent}
        ListHeaderComponent={
          <View style={screenStyles.headerExtension}>
            <View style={screenStyles.cardPaddingWrap}>
              <PortfolioValueCard
                snapshot={activeSnapshot}
                selectedTimeframe={selectedTimeframe}
                isBalanceHidden={isBalanceHidden}
                onToggleBalance={toggleBalanceVisibility}
                onCycleTimeframe={cycleTimeframe}
              />
            </View>
            <View style={screenStyles.sheetTopCurve} />
          </View>
        }
        ItemSeparatorComponent={() => (
          <View style={screenStyles.itemSeparator} />
        )}
        renderItem={({ item }) => (
          <View style={screenStyles.listItemPadding}>
            <PortfolioHoldingCard
              holding={item}
              onPress={() =>
                router.push({
                  pathname: '/holding/[id]',
                  params: { id: item.id },
                })
              }
            />
          </View>
        )}
        ListEmptyComponent={
          <View style={screenStyles.listItemPadding}>
            <View style={screenStyles.emptyCard}>
              <Text style={screenStyles.emptyTitle}>
                {PORTFOLIO_EMPTY_STATES[selectedFilter].title}
              </Text>
              <Text style={screenStyles.emptySubtitle}>
                {PORTFOLIO_EMPTY_STATES[selectedFilter].subtitle}
              </Text>
            </View>
          </View>
        }
        ListFooterComponent={
          activeLandSubscription ? (
            <View style={screenStyles.plotFooterWrap}>
              <Pressable
                onPress={() => router.push('/land/manage')}
                style={screenStyles.plotCard}
              >
                <View style={screenStyles.plotTopRow}>
                  <Text style={screenStyles.plotTitle}>
                    {`My Land · ${activeLandSubscription.plan.name}`}
                  </Text>
                  <View style={screenStyles.plotManageLink}>
                    <Text style={screenStyles.plotManageText}>Manage Land</Text>
                    <ArrowRight color={colors.primary} size={14} />
                  </View>
                </View>
                <Text style={screenStyles.plotSubtitle}>
                  {`${usedLandUnits} of ${totalLandUnits} land units used`}
                </Text>
                <View style={screenStyles.plotBarTrack}>
                  <View
                    style={[
                      screenStyles.plotBarFill,
                      {
                        width: `${landUsagePercent}%`,
                      },
                    ]}
                  />
                </View>
              </Pressable>
            </View>
          ) : null
        }
      />
    </View>
  );
}
