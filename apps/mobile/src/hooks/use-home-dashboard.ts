import type { HomeDashboardData, PortfolioTimeframe } from '@agrochord/types';
import { useState } from 'react';

const TIMEFRAME_ORDER: readonly PortfolioTimeframe[] = [
  '7D',
  '30D',
  '90D',
  '1Y',
];

const MOCK_HOME_DASHBOARD: HomeDashboardData = {
  unreadNotificationsCount: 2,
  userDisplayName: 'Chidi',
  snapshotsByTimeframe: {
    '7D': {
      totalValueKobo: 84_275_000,
      changePercent: 3.8,
      changeAmountKobo: 3_085_000,
      sparklinePoints: [18, 24, 21, 30, 34, 33, 44],
    },
    '30D': {
      totalValueKobo: 84_275_000,
      changePercent: 12.5,
      changeAmountKobo: 9_345_000,
      sparklinePoints: [12, 26, 20, 35, 31, 46, 54],
    },
    '90D': {
      totalValueKobo: 84_275_000,
      changePercent: 21.4,
      changeAmountKobo: 14_850_000,
      sparklinePoints: [10, 16, 22, 19, 34, 42, 56],
    },
    '1Y': {
      totalValueKobo: 84_275_000,
      changePercent: 38.2,
      changeAmountKobo: 23_290_000,
      sparklinePoints: [8, 14, 18, 28, 32, 45, 60],
    },
  },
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
      id: 'holding-cattle-10',
      title: '10 Cattle',
      quantity: 10,
      changePercent: 14.2,
      estimatedMaturityLabel: 'Est. Maturity: Dec 2026',
      statusLabel: 'Growing',
      imageKey: 'holding-cattle-herd',
    },
  ],
};

export function useHomeDashboard() {
  const [isBalanceHidden, setIsBalanceHidden] = useState(false);
  const [selectedTimeframe, setSelectedTimeframe] =
    useState<PortfolioTimeframe>('30D');
  const [activeFeaturedIndex, setActiveFeaturedIndex] = useState(0);

  const toggleBalanceVisibility = () => {
    setIsBalanceHidden((previous) => !previous);
  };

  const cycleTimeframe = () => {
    setSelectedTimeframe((current) => {
      const currentIndex = TIMEFRAME_ORDER.indexOf(current);
      const nextIndex = (currentIndex + 1) % TIMEFRAME_ORDER.length;
      return TIMEFRAME_ORDER[nextIndex] ?? '30D';
    });
  };

  const activeSnapshot =
    MOCK_HOME_DASHBOARD.snapshotsByTimeframe[selectedTimeframe];

  return {
    dashboard: MOCK_HOME_DASHBOARD,
    activeSnapshot,
    isBalanceHidden,
    toggleBalanceVisibility,
    selectedTimeframe,
    cycleTimeframe,
    activeFeaturedIndex,
    setActiveFeaturedIndex,
  };
}
