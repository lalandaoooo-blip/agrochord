import type { PortfolioFilter, PortfolioHolding } from '@agrochord/types';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { AGROCHORD_QUERY_KEYS } from '@/hooks/use-live-queries';
import { agrochordApiClient } from '@/services/api-client';
import { useNotificationsStore } from '@/stores/use-notifications-store';
import { usePortfolioPreferencesStore } from '@/stores/use-portfolio-preferences-store';
import {
  buildPortfolioSnapshots,
  mapHoldingToPortfolioHolding,
} from '@/utils/api-mappers';

export const PORTFOLIO_FILTERS: readonly PortfolioFilter[] = [
  'All',
  'Growing',
  'Ready',
];

export function usePortfolio() {
  const [selectedFilter, setSelectedFilter] = useState<PortfolioFilter>('All');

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

  const holdingsQuery = useQuery({
    queryKey: AGROCHORD_QUERY_KEYS.holdings,
    queryFn: () => agrochordApiClient.listHoldings({ limit: 50 }),
  });

  const landSubscriptionsQuery = useQuery({
    queryKey: AGROCHORD_QUERY_KEYS.landSubscriptions,
    queryFn: () => agrochordApiClient.getMyLandSubscriptions(),
  });

  const allHoldings = useMemo<readonly PortfolioHolding[]>(
    () => (holdingsQuery.data?.items ?? []).map(mapHoldingToPortfolioHolding),
    [holdingsQuery.data],
  );

  const summary = holdingsQuery.data?.summary;
  const totalValueKobo = summary?.totalPortfolioValueKobo ?? 0;
  const totalPrincipalKobo = summary?.totalPrincipalKobo ?? 0;
  const totalYieldEarnedKobo = summary?.totalYieldEarnedKobo ?? 0;

  const activeSnapshot = useMemo(() => {
    const snapshots = buildPortfolioSnapshots({
      totalValueKobo,
      changeAmountKobo: totalValueKobo - totalPrincipalKobo + totalYieldEarnedKobo,
      principalKobo: totalPrincipalKobo,
    });
    return snapshots[selectedTimeframe];
  }, [selectedTimeframe, totalPrincipalKobo, totalValueKobo, totalYieldEarnedKobo]);

  const filteredHoldings = useMemo(() => {
    if (selectedFilter === 'All') {
      return allHoldings;
    }
    if (selectedFilter === 'Growing') {
      return allHoldings.filter(
        (holding) =>
          holding.status === 'Growing' ||
          holding.status === 'Minor Delay' ||
          holding.status === 'Processing',
      );
    }
    return allHoldings.filter((holding) => holding.status === selectedFilter);
  }, [allHoldings, selectedFilter]);

  const notifications = useNotificationsStore((state) => state.notifications);
  const unreadNotificationsCount = useMemo(
    () => notifications.filter((entry) => !entry.isRead).length,
    [notifications],
  );

  return {
    activeSnapshot,
    selectedFilter,
    setSelectedFilter,
    filteredHoldings,
    activeLandSubscription:
      landSubscriptionsQuery.data?.activeSubscription ?? null,
    unreadNotificationsCount,
    isBalanceHidden,
    toggleBalanceVisibility,
    selectedTimeframe,
    cycleTimeframe,
    isLoading: holdingsQuery.isLoading,
  };
}
