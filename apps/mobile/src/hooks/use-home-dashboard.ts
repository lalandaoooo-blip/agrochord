import {
  AssetCategory,
  type FeaturedSlide,
  type HomeDashboardData,
  type MarketOverviewImageKey,
  type MarketOverviewItem,
} from '@agrochord/types';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { useAuthSession } from '@/hooks/use-auth-session';
import { useCurrentUser } from '@/hooks/use-current-user';
import { AGROCHORD_QUERY_KEYS } from '@/hooks/use-live-queries';
import { agrochordApiClient } from '@/services/api-client';
import { useNotificationsStore } from '@/stores/use-notifications-store';
import { usePortfolioPreferencesStore } from '@/stores/use-portfolio-preferences-store';
import {
  buildPortfolioSnapshots,
  mapHoldingToHomePreview,
} from '@/utils/api-mappers';

const FEATURED_SLIDES: readonly FeaturedSlide[] = [
  {
    id: 'slide-dairy-cattle',
    badgeText: 'Featured Asset',
    title: 'Premium Dairy Cattle',
    subtitle: 'High yield. Guaranteed value.',
    ctaLabel: 'Invest Now',
    imageKey: 'featured-cattle',
    targetRoute: '/markets',
  },
  {
    id: 'slide-layer-hens',
    badgeText: 'Recurring Yield',
    title: 'Point-of-Lay Layer Hens',
    subtitle: 'Earn weekly egg returns.',
    ctaLabel: 'Invest Now',
    imageKey: 'asset-layer-hens',
    targetRoute: '/markets',
  },
  {
    id: 'slide-tuesday-live',
    badgeText: 'Every Tuesday • 24h',
    title: 'Live Trading Day',
    subtitle: 'Trade livestock & crops live.',
    ctaLabel: 'Explore Event',
    imageKey: 'asset-farmland',
    targetRoute: '/hub/tuesday-live',
  },
];

function resolveMarketOverviewImageKey(
  imageKey: string,
  category: AssetCategory,
): MarketOverviewImageKey {
  if (
    imageKey === 'asset-layer-hens' ||
    imageKey === 'asset-maize' ||
    imageKey === 'asset-farmland'
  ) {
    return imageKey;
  }
  if (category === AssetCategory.CROP) {
    return 'asset-maize';
  }
  if (category === AssetCategory.LIVESTOCK) {
    return 'asset-layer-hens';
  }
  return 'asset-farmland';
}

export function useHomeDashboard() {
  const { data: currentUser } = useCurrentUser();
  const { data: sessionData } = useAuthSession();
  const isBalanceHidden = usePortfolioPreferencesStore(
    (state) => state.isBalanceHidden,
  );
  const selectedTimeframe = usePortfolioPreferencesStore(
    (state) => state.selectedTimeframe,
  );
  const toggleBalanceVisibility = usePortfolioPreferencesStore(
    (state) => state.toggleBalanceVisibility,
  );
  const cycleTimeframe = usePortfolioPreferencesStore(
    (state) => state.cycleTimeframe,
  );
  const [activeFeaturedIndex, setActiveFeaturedIndex] = useState(0);

  const notifications = useNotificationsStore((state) => state.notifications);
  const unreadNotificationsCount = useMemo(
    () => notifications.filter((entry) => !entry.isRead).length,
    [notifications],
  );

  const dashboardQuery = useQuery({
    queryKey: AGROCHORD_QUERY_KEYS.dashboard,
    queryFn: () => agrochordApiClient.getDashboard(),
    enabled: Boolean(sessionData?.user?.id),
  });

  const holdingsQuery = useQuery({
    queryKey: [...AGROCHORD_QUERY_KEYS.holdings, 'home-preview'],
    queryFn: () => agrochordApiClient.listHoldings({ page: 1, limit: 5 }),
    enabled: Boolean(sessionData?.user?.id),
  });

  const assetsQuery = useQuery({
    queryKey: [...AGROCHORD_QUERY_KEYS.assets, 'home-overview'],
    queryFn: () => agrochordApiClient.getAssets({ coreOnly: true, limit: 5 }),
  });

  const resolvedUserDisplayName =
    currentUser?.firstName?.trim() ||
    currentUser?.name?.trim().split(/\s+/)[0] ||
    sessionData?.user?.name?.trim().split(/\s+/)[0] ||
    'Investor';

  const dashboard = useMemo<HomeDashboardData>(() => {
    const liveDashboard = dashboardQuery.data;
    const totalCombinedValueKobo = liveDashboard
      ? liveDashboard.portfolioValueKobo +
        liveDashboard.walletAvailableBalanceKobo
      : 0;
    const snapshotsByTimeframe = buildPortfolioSnapshots({
      totalValueKobo: totalCombinedValueKobo,
      changeAmountKobo: liveDashboard
        ? liveDashboard.unrealizedGainKobo + liveDashboard.totalYieldEarnedKobo
        : 0,
      principalKobo: liveDashboard
        ? liveDashboard.totalPrincipalKobo +
          liveDashboard.walletAvailableBalanceKobo
        : 0,
    });

    const marketOverview: MarketOverviewItem[] = (
      assetsQuery.data?.items ?? []
    )
      .slice(0, 4)
      .map((asset) => ({
        id: asset.slug,
        symbol: asset.symbol,
        name: asset.name,
        unitPriceKobo: asset.unitPriceKobo,
        changePercent: Number((asset.changePercentBps / 100).toFixed(2)),
        imageKey: resolveMarketOverviewImageKey(asset.imageKey, asset.category),
        sparklinePoints:
          asset.sparklinePoints.length >= 2 ? asset.sparklinePoints : [],
      }));

    const previewHoldings = (holdingsQuery.data?.items ?? []).map(
      mapHoldingToHomePreview,
    );

    return {
      unreadNotificationsCount,
      userDisplayName: resolvedUserDisplayName,
      snapshotsByTimeframe,
      featuredSlides: FEATURED_SLIDES,
      marketOverview,
      holdings: previewHoldings,
    };
  }, [
    assetsQuery.data,
    dashboardQuery.data,
    holdingsQuery.data,
    resolvedUserDisplayName,
    unreadNotificationsCount,
  ]);

  const activeSnapshot = dashboard.snapshotsByTimeframe[selectedTimeframe];

  return {
    dashboard,
    activeSnapshot,
    isBalanceHidden,
    toggleBalanceVisibility,
    selectedTimeframe,
    cycleTimeframe,
    activeFeaturedIndex,
    setActiveFeaturedIndex,
    isLoading:
      dashboardQuery.isLoading ||
      assetsQuery.isLoading ||
      holdingsQuery.isLoading,
    refetch: async () => {
      await Promise.all([
        dashboardQuery.refetch(),
        holdingsQuery.refetch(),
        assetsQuery.refetch(),
      ]);
    },
  };
}
