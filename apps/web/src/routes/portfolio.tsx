import type { PortfolioFilter } from '@agrochord/types';
import { useQuery } from '@tanstack/react-query';
import { Link, createFileRoute } from '@tanstack/react-router';
import { ArrowRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AuthGateCard } from '~/components/shared/auth-gate-card';
import { PortfolioValueCard } from '~/components/shared/portfolio-value-card';
import { AppShell } from '~/components/shell/app-shell';
import {
  agrochordWebApiClient,
  fetchWebAuthSession,
} from '~/services/api-client';
import { WEB_QUERY_KEYS } from '~/services/query-keys';
import { useWebPreferencesStore } from '~/stores/use-preferences-store';
import { resolveWebAssetImageUrl } from '~/utils/asset-images';
import {
  buildPortfolioSnapshots,
  formatNairaWhole,
} from '~/utils/home-mappers';
import { mapHoldingToPortfolioHolding } from '~/utils/web-mappers';

const PORTFOLIO_FILTERS: readonly PortfolioFilter[] = [
  'All',
  'Growing',
  'Ready',
];

const PORTFOLIO_EMPTY_STATES: Readonly<
  Record<PortfolioFilter, { readonly title: string; readonly subtitle: string }>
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

export const Route = createFileRoute('/portfolio')({
  component: PortfolioPage,
});

function PortfolioPage() {
  const [selectedFilter, setSelectedFilter] = useState<PortfolioFilter>('All');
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
    queryKey: WEB_QUERY_KEYS.session,
    queryFn: fetchWebAuthSession,
    staleTime: 60_000,
  });
  const isSignedIn = Boolean(sessionQuery.data?.user?.id);

  const dashboardQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.dashboard,
    queryFn: () => agrochordWebApiClient.getDashboard(),
    enabled: isSignedIn,
  });

  const holdingsQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.holdings,
    queryFn: () => agrochordWebApiClient.listHoldings({ page: 1, limit: 50 }),
    enabled: isSignedIn,
  });

  const landSubQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.landSubscriptions,
    queryFn: () => agrochordWebApiClient.getMyLandSubscriptions(),
    enabled: isSignedIn,
  });

  const allHoldings = useMemo(
    () => (holdingsQuery.data?.items ?? []).map(mapHoldingToPortfolioHolding),
    [holdingsQuery.data],
  );

  const filteredHoldings = useMemo(() => {
    if (selectedFilter === 'All') {
      return allHoldings;
    }
    if (selectedFilter === 'Ready') {
      return allHoldings.filter((holding) => holding.status === 'Ready');
    }
    return allHoldings.filter(
      (holding) =>
        holding.status === 'Growing' || holding.status === 'Processing',
    );
  }, [allHoldings, selectedFilter]);

  const snapshots = useMemo(() => {
    const summary = holdingsQuery.data?.summary;
    const dashboard = dashboardQuery.data;
    const totalValueKobo =
      summary?.totalPortfolioValueKobo ?? dashboard?.portfolioValueKobo ?? 0;
    const totalPrincipalKobo =
      summary?.totalPrincipalKobo ?? dashboard?.totalPrincipalKobo ?? 0;
    const totalYieldKobo =
      summary?.totalYieldEarnedKobo ?? dashboard?.totalYieldEarnedKobo ?? 0;
    const changeAmountKobo =
      totalValueKobo - totalPrincipalKobo + totalYieldKobo;
    return buildPortfolioSnapshots({
      totalValueKobo,
      changeAmountKobo,
      principalKobo: totalPrincipalKobo,
    });
  }, [dashboardQuery.data, holdingsQuery.data]);

  if (!sessionQuery.isLoading && !isSignedIn) {
    return (
      <AppShell pageTitle="Portfolio" session={sessionQuery.data}>
        <AuthGateCard
          title="Sign in to view your portfolio"
          description="Track your growing livestock, crops, plantation yields, and active land plans in one place."
          redirectPath="/portfolio"
        />
      </AppShell>
    );
  }

  const activeLandSubscription =
    landSubQuery.data?.activeSubscription ??
    dashboardQuery.data?.activeLandSubscription ??
    null;
  const totalLandUnits = activeLandSubscription?.totalCapacityUnits ?? 0;
  const usedLandUnits = activeLandSubscription?.usedCapacityUnits ?? 0;
  const landUsagePercent =
    totalLandUnits > 0
      ? Math.min(100, (usedLandUnits / totalLandUnits) * 100)
      : 0;

  return (
    <AppShell pageTitle="Portfolio" session={sessionQuery.data}>
      <div className="home-hero-band">
        <div className="home-hero-backdrop-round" aria-hidden="true" />
        <div className="portfolio-hero-wrap">
          <PortfolioValueCard
            snapshot={snapshots[selectedTimeframe]}
            selectedTimeframe={selectedTimeframe}
            isBalanceHidden={isBalanceHidden}
            onToggleBalance={toggleBalanceVisibility}
            onCycleTimeframe={cycleTimeframe}
          />
        </div>
      </div>

      <div className="page-container">
        <div className="chip-strip" role="tablist" aria-label="Filter holdings">
          {PORTFOLIO_FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              role="tab"
              aria-selected={selectedFilter === filter}
              onClick={() => setSelectedFilter(filter)}
              className={`filter-chip ${selectedFilter === filter ? 'filter-chip-active' : ''}`}
            >
              {filter}
            </button>
          ))}
        </div>

        {holdingsQuery.isLoading && allHoldings.length === 0 ? (
          <div className="empty-state-card">
            <p className="empty-state-copy">Loading your holdings...</p>
          </div>
        ) : filteredHoldings.length === 0 ? (
          <div className="empty-state-card">
            <h2 className="empty-state-title">
              {PORTFOLIO_EMPTY_STATES[selectedFilter].title}
            </h2>
            <p className="empty-state-copy">
              {PORTFOLIO_EMPTY_STATES[selectedFilter].subtitle}
            </p>
            <Link to="/markets" className="primary-pill-btn">
              <span>Explore Markets</span>
              <ArrowRight size={14} strokeWidth={2.4} />
            </Link>
          </div>
        ) : (
          <div className="portfolio-cards-grid">
            {filteredHoldings.map((holding) => {
              const hasTrend = holding.changePercent !== 0;
              const isPositive = holding.changePercent > 0;
              return (
                <Link
                  key={holding.id}
                  to="/holding/$id"
                  params={{ id: holding.id }}
                  className="portfolio-holding-card"
                >
                  <div className="holding-card-top">
                    <img
                      src={resolveWebAssetImageUrl(holding.imageKey)}
                      alt={holding.title}
                      className="holding-card-thumb"
                    />
                    <div className="holding-card-head-body">
                      <div className="card-header-row">
                        <strong className="holding-card-title">
                          {holding.title}
                        </strong>
                        <span className="holding-status-pill">
                          {holding.status}
                        </span>
                      </div>
                      <span className="small-muted-copy">
                        {holding.subtitle}
                      </span>
                    </div>
                  </div>

                  <div className="card-header-row tabular-nums">
                    <strong className="holding-card-value">
                      {formatNairaWhole(holding.currentValueKobo)}
                    </strong>
                    {hasTrend ? (
                      <span
                        className={
                          isPositive ? 'trend-positive' : 'trend-negative'
                        }
                      >
                        {isPositive
                          ? `▲ +${holding.changePercent.toFixed(1)}%`
                          : `▼ ${holding.changePercent.toFixed(1)}%`}
                      </span>
                    ) : null}
                  </div>

                  <div className="progress-track-light">
                    <div
                      className="progress-fill-green"
                      style={{
                        width: `${Math.min(100, Math.max(0, holding.maturityProgress))}%`,
                      }}
                    />
                  </div>
                  <span className="small-muted-copy">
                    {holding.maturityLabel}
                  </span>
                </Link>
              );
            })}
          </div>
        )}

        {activeLandSubscription ? (
          <Link to="/land" className="land-summary-footer-card">
            <div className="card-header-row">
              <strong>My Land · {activeLandSubscription.plan.name}</strong>
              <span className="section-link">
                <span>Manage Land</span>
                <ArrowRight size={14} />
              </span>
            </div>
            <span className="small-muted-copy tabular-nums">
              {usedLandUnits} of {totalLandUnits} land units used
            </span>
            <div className="progress-track-light">
              <div
                className="progress-fill-green"
                style={{ width: `${landUsagePercent}%` }}
              />
            </div>
          </Link>
        ) : null}
      </div>
    </AppShell>
  );
}
