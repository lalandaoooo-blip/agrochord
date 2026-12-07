import type { PortfolioFilter } from '@agrochord/types';
import { useMemo, useState } from 'react';
import {
  MOCK_PORTFOLIO_HOLDINGS,
  MOCK_PORTFOLIO_SNAPSHOTS,
} from '@/data/mock-portfolio';
import { useNotificationsStore } from '@/stores/use-notifications-store';
import { usePortfolioPreferencesStore } from '@/stores/use-portfolio-preferences-store';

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

  const activeSnapshot = MOCK_PORTFOLIO_SNAPSHOTS[selectedTimeframe];

  const filteredHoldings = useMemo(() => {
    if (selectedFilter === 'All') {
      return MOCK_PORTFOLIO_HOLDINGS;
    }
    if (selectedFilter === 'Growing') {
      return MOCK_PORTFOLIO_HOLDINGS.filter(
        (holding) =>
          holding.status === 'Growing' ||
          holding.status === 'Minor Delay' ||
          holding.status === 'Processing',
      );
    }
    return MOCK_PORTFOLIO_HOLDINGS.filter(
      (holding) => holding.status === selectedFilter,
    );
  }, [selectedFilter]);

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
    unreadNotificationsCount,
    isBalanceHidden,
    toggleBalanceVisibility,
    selectedTimeframe,
    cycleTimeframe,
  };
}
