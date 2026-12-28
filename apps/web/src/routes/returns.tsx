import { useQuery } from '@tanstack/react-query';
import { Link, createFileRoute } from '@tanstack/react-router';
import { Sprout } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AuthGateCard } from '~/components/shared/auth-gate-card';
import { AppShell } from '~/components/shell/app-shell';
import {
  agrochordWebApiClient,
  fetchWebAuthSession,
} from '~/services/api-client';
import { WEB_QUERY_KEYS } from '~/services/query-keys';
import { formatNairaWhole } from '~/utils/home-mappers';

type ReturnFilter = 'All' | 'Palm Tree' | 'Cashew';
const RETURN_FILTERS: readonly ReturnFilter[] = ['All', 'Palm Tree', 'Cashew'];

export const Route = createFileRoute('/returns')({
  component: YearlyReturnsPage,
});

function YearlyReturnsPage() {
  const [selectedFilter, setSelectedFilter] = useState<ReturnFilter>('All');

  const sessionQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.session,
    queryFn: fetchWebAuthSession,
    staleTime: 60_000,
  });
  const isSignedIn = Boolean(sessionQuery.data?.user?.id);

  const returnsQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.returns,
    queryFn: () => agrochordWebApiClient.listReturns({ limit: 50 }),
    enabled: isSignedIn,
  });

  const filteredPayouts = useMemo(() => {
    const items = returnsQuery.data?.items ?? [];
    if (selectedFilter === 'All') {
      return items;
    }
    return items.filter((entry) =>
      entry.assetName.toLowerCase().includes(selectedFilter.toLowerCase()),
    );
  }, [returnsQuery.data, selectedFilter]);

  if (!sessionQuery.isLoading && !isSignedIn) {
    return (
      <AppShell pageTitle="Yearly Returns" session={sessionQuery.data}>
        <AuthGateCard
          title="Sign in to view your returns"
          description="Track recurring payouts from your active plantations and assets."
          redirectPath="/returns"
        />
      </AppShell>
    );
  }

  const totalPaidKobo = returnsQuery.data?.summary.totalYieldEarnedKobo ?? 0;

  return (
    <AppShell pageTitle="Yearly Returns" session={sessionQuery.data}>
      <div className="page-container narrow-container">
        <div className="land-hero-card">
          <span className="market-cap-label">Paid out so far</span>
          <p className="market-cap-value tabular-nums">
            {formatNairaWhole(totalPaidKobo)}
          </p>
          <span className="small-light-copy">
            Next harvest: Palm Tree, Mar 2027
          </span>
        </div>

        <div className="chip-strip">
          {RETURN_FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setSelectedFilter(filter)}
              className={`filter-chip ${selectedFilter === filter ? 'filter-chip-active' : ''}`}
            >
              {filter}
            </button>
          ))}
        </div>

        <div className="surface-card">
          {filteredPayouts.length === 0 ? (
            <p className="muted-copy">
              No yield payouts recorded yet. Recurring payouts from your active
              plantations and assets will appear here.
            </p>
          ) : (
            <div className="kv-list">
              {filteredPayouts.map((entry) => (
                <div key={entry.id} className="kv-row">
                  <div>
                    <strong>{entry.assetName}</strong>
                    <p className="small-muted-copy">
                      Cycle {entry.cycleIndex} ·{' '}
                      {new Date(entry.paidAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                  <strong className="trend-positive tabular-nums">
                    +{formatNairaWhole(entry.amountKobo)}
                  </strong>
                </div>
              ))}
            </div>
          )}
        </div>

        <section className="section-stack">
          <h2 className="section-heading">Open to lease: tree plantations</h2>
          <div className="two-col-grid">
            <Link
              to="/asset/$slug"
              params={{ slug: 'palm-tree' }}
              className="surface-card plantation-mini-card"
            >
              <div className="icon-tile-soft">
                <Sprout size={20} />
              </div>
              <strong>Palm Tree</strong>
              <span className="small-muted-copy">
                5 mature trees · 1 to 3 yr lease
              </span>
              <span className="trend-positive">Yearly payout</span>
            </Link>

            <Link
              to="/asset/$slug"
              params={{ slug: 'cashew' }}
              className="surface-card plantation-mini-card"
            >
              <div className="icon-tile-soft">
                <Sprout size={20} />
              </div>
              <strong>Cashew</strong>
              <span className="small-muted-copy">
                8 mature trees · 1 to 3 yr lease
              </span>
              <span className="trend-positive">Yearly payout</span>
            </Link>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
