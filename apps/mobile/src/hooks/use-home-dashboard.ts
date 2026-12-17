import type { HomeDashboardData } from '@agrochord/types';
import { useMemo, useState } from 'react';
import {
  MOCK_PORTFOLIO_SNAPSHOTS,
  MOCK_UNREAD_NOTIFICATIONS_COUNT,
} from '@/data/mock-portfolio';
import { useAuthSession } from '@/hooks/use-auth-session';
import { useCurrentUser } from '@/hooks/use-current-user';
import { useNotificationsStore } from '@/stores/use-notifications-store';
import { usePortfolioPreferencesStore } from '@/stores/use-portfolio-preferences-store';

const MOCK_HOME_DASHBOARD: HomeDashboardData = {
  unreadNotificationsCount: MOCK_UNREAD_NOTIFICATIONS_COUNT,
  userDisplayName: 'Investor',
  snapshotsByTimeframe: MOCK_PORTFOLIO_SNAPSHOTS,
  featuredSlides: [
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
  ],
  marketOverview: [
    {
      id: 'layer-hens',
      symbol: 'LHEN',
      name: 'Layer Hens',
      unitPriceKobo: 1_250_000,
      changePercent: 8.3,
      imageKey: 'asset-layer-hens',
      sparklinePoints: [14, 18, 16, 22, 20, 29],
    },
    {
      id: 'maize',
      symbol: 'MAIZE',
      name: 'Maize',
      unitPriceKobo: 8_500_000,
      changePercent: 5.7,
      imageKey: 'asset-maize',
      sparklinePoints: [12, 14, 19, 17, 23, 27],
    },
    {
      id: 'farmland',
      symbol: 'LAND',
      name: 'Farmland',
      unitPriceKobo: 25_000_000,
      changePercent: 3.2,
      imageKey: 'asset-farmland',
      sparklinePoints: [15, 17, 18, 21, 22, 25],
    },
  ],
  holdings: [
    {
      id: 'holding-cattle-2',
      title: 'Cattle Investment',
      quantity: 2,
      changePercent: 8.3,
      estimatedMaturityLabel: 'Expected in 6 months',
      statusLabel: 'Growing',
      imageKey: 'holding-cattle-herd',
    },
    {
      id: 'holding-layer-hens',
      title: 'Layer Hens',
      quantity: 450,
      changePercent: 6.2,
      estimatedMaturityLabel: 'Week 49 of 72 · Eggs',
      statusLabel: 'Growing',
      imageKey: 'asset-layer-hens',
    },
    {
      id: 'holding-maize-crop',
      title: 'Maize Crop',
      quantity: 6,
      changePercent: 10.0,
      estimatedMaturityLabel: 'Ready to sell or process',
      statusLabel: 'Ready',
      imageKey: 'asset-maize',
    },
  ],
};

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
  const resolvedUserDisplayName =
    currentUser?.firstName?.trim() ||
    currentUser?.name?.trim().split(/\s+/)[0] ||
    sessionData?.user?.name?.trim().split(/\s+/)[0] ||
    'Investor';

  const dashboard = useMemo<HomeDashboardData>(
    () => ({
      ...MOCK_HOME_DASHBOARD,
      userDisplayName: resolvedUserDisplayName,
      unreadNotificationsCount,
    }),
    [resolvedUserDisplayName, unreadNotificationsCount],
  );

  const activeSnapshot =
    dashboard.snapshotsByTimeframe[selectedTimeframe];

  return {
    dashboard,
    activeSnapshot,
    isBalanceHidden,
    toggleBalanceVisibility,
    selectedTimeframe,
    cycleTimeframe,
    activeFeaturedIndex,
    setActiveFeaturedIndex,
  };
}
