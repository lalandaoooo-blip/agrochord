import type {
  ApiSuccessResponse,
  AssetsListResponse,
} from '@agrochord/types';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { useMemo } from 'react';
import { FeaturedAssetCarousel } from '~/components/home/featured-asset-carousel';
import { HoldingsPreviewSection } from '~/components/home/holdings-preview-section';
import { MarketOverviewSection } from '~/components/home/market-overview-section';
import { PortfolioValueCard } from '~/components/shared/portfolio-value-card';
import { AppShell } from '~/components/shell/app-shell';
import {
  agrochordWebApiClient,
  fetchWebAuthSession,
} from '~/services/api-client';
import { getBackendBaseUrl } from '~/services/backend-config';
import { useWebPreferencesStore } from '~/stores/use-preferences-store';
import { buildPortfolioSnapshots } from '~/utils/home-mappers';

const loadInitialHomeAssets = createServerFn({ method: 'GET' }).handler(
  async (): Promise<AssetsListResponse | null> => {
    try {
      const response = await fetch(
        `${getBackendBaseUrl()}/api/v1/assets?coreOnly=true&limit=5`,
        {
          headers: { Accept: 'application/json' },
        },
      );
      if (!response.ok) {
        return null;
      }
      const envelope =
        (await response.json()) as ApiSuccessResponse<AssetsListResponse>;
      return envelope.data;
    } catch {
      return null;
    }
  },
);

export const Route = createFileRoute('/')({
  loader: async () => {
    const initialAssets = await loadInitialHomeAssets();
    return { initialAssets };
  },
  component: HomePage,
});

function HomePage() {
  const { initialAssets } = Route.useLoaderData();
  const isBalanceHidden = useWebPreferencesStore(
    (state) => state.isBalanceHidden,
  );
  const selectedTimeframe = useWebPreferencesStore(
    (state) => state.selectedTimeframe,
  );
  const toggleBalanceVisibility = useWebPreferencesStore(
    (state) => state.toggleBalanceVisibility,
  );
  const cycleTimeframe = useWebPreferencesStore(
    (state) => state.cycleTimeframe,
  );

  const sessionQuery = useQuery({
    queryKey: ['web-auth-session'],
    queryFn: fetchWebAuthSession,
    staleTime: 60_000,
  });

  const isSignedIn = Boolean(sessionQuery.data?.user?.id);

  const assetsQuery = useQuery({
    queryKey: ['web-assets', 'home-overview'],
    queryFn: () => agrochordWebApiClient.getAssets({ coreOnly: true, limit: 5 }),
    initialData: initialAssets ?? undefined,
  });

  const dashboardQuery = useQuery({
    queryKey: ['web-dashboard'],
    queryFn: () => agrochordWebApiClient.getDashboard(),
    enabled: isSignedIn,
  });

  const holdingsQuery = useQuery({
    queryKey: ['web-holdings', 'home-preview'],
    queryFn: () => agrochordWebApiClient.listHoldings({ page: 1, limit: 5 }),
    enabled: isSignedIn,
  });

  const snapshotsByTimeframe = useMemo(() => {
    const liveDashboard = dashboardQuery.data;
    const totalValueKobo = liveDashboard
      ? liveDashboard.portfolioValueKobo +
        liveDashboard.walletAvailableBalanceKobo
      : 0;
    return buildPortfolioSnapshots({
      totalValueKobo,
      changeAmountKobo: liveDashboard
        ? liveDashboard.unrealizedGainKobo + liveDashboard.totalYieldEarnedKobo
        : 0,
      principalKobo: liveDashboard
        ? liveDashboard.totalPrincipalKobo +
          liveDashboard.walletAvailableBalanceKobo
        : 0,
    });
  }, [dashboardQuery.data]);

  const activeSnapshot = snapshotsByTimeframe[selectedTimeframe];
  const assetList = assetsQuery.data?.items ?? [];

  return (
    <AppShell pageTitle="Home" session={sessionQuery.data}>
      <div className="home-hero-band">
        <div className="home-hero-backdrop-round" aria-hidden="true" />
        <div className="home-hero-grid">
          <PortfolioValueCard
            snapshot={activeSnapshot}
            selectedTimeframe={selectedTimeframe}
            isBalanceHidden={isBalanceHidden}
            onToggleBalance={toggleBalanceVisibility}
            onCycleTimeframe={cycleTimeframe}
          />
          <FeaturedAssetCarousel />
        </div>
      </div>

      <div className="home-body-container">
        <MarketOverviewSection
          assets={assetList}
          isLoading={assetsQuery.isLoading}
        />

        <HoldingsPreviewSection holdings={holdingsQuery.data?.items ?? []} />
      </div>
    </AppShell>
  );
}
