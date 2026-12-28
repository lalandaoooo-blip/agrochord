import { LedgerDirection } from '@agrochord/types';
import { useQuery } from '@tanstack/react-query';
import { Link, createFileRoute } from '@tanstack/react-router';
import { ArrowDownLeft, ArrowLeft, ArrowUpRight, Search } from 'lucide-react';
import { useState } from 'react';
import { AuthGateCard } from '~/components/shared/auth-gate-card';
import { AppShell } from '~/components/shell/app-shell';
import {
  agrochordWebApiClient,
  fetchWebAuthSession,
} from '~/services/api-client';
import { WEB_QUERY_KEYS } from '~/services/query-keys';
import { formatNairaWhole } from '~/utils/home-mappers';
import { mapWalletLedgerTxToUi } from '~/utils/web-mappers';

type DirectionFilter = 'all' | 'credit' | 'debit';

export const Route = createFileRoute('/wallet/transactions/')({
  component: WalletTransactionsPage,
});

function WalletTransactionsPage() {
  const [directionFilter, setDirectionFilter] =
    useState<DirectionFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const sessionQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.session,
    queryFn: fetchWebAuthSession,
    staleTime: 60_000,
  });
  const isSignedIn = Boolean(sessionQuery.data?.user?.id);

  const txQuery = useQuery({
    queryKey: [
      ...WEB_QUERY_KEYS.walletTransactions,
      directionFilter,
      searchQuery,
    ],
    queryFn: () =>
      agrochordWebApiClient.getWalletTransactions({
        limit: 50,
        ...(directionFilter === 'credit'
          ? { direction: LedgerDirection.CREDIT }
          : directionFilter === 'debit'
            ? { direction: LedgerDirection.DEBIT }
            : {}),
        ...(searchQuery.trim() ? { search: searchQuery.trim() } : {}),
      }),
    enabled: isSignedIn,
  });

  if (!sessionQuery.isLoading && !isSignedIn) {
    return (
      <AppShell pageTitle="Transactions" session={sessionQuery.data}>
        <AuthGateCard
          title="Sign in to view transactions"
          description="Browse your full wallet ledger, receipts, and payout history."
          redirectPath="/wallet/transactions"
        />
      </AppShell>
    );
  }

  const transactions = (txQuery.data?.items ?? []).map(mapWalletLedgerTxToUi);

  return (
    <AppShell pageTitle="Transactions" session={sessionQuery.data}>
      <div className="page-container narrow-container">
        <div className="back-link-row">
          <Link to="/wallet" className="back-link">
            <ArrowLeft size={16} />
            <span>Back to Wallet</span>
          </Link>
        </div>

        <div className="controls-toolbar">
          <div className="search-input-box">
            <Search size={17} className="input-leading-icon" />
            <input
              type="search"
              value={searchQuery}
              onChange={(changeEvent) => setSearchQuery(changeEvent.target.value)}
              placeholder="Search reference or title..."
              className="text-input"
            />
          </div>

          <div className="chip-strip">
            <button
              type="button"
              onClick={() => setDirectionFilter('all')}
              className={`filter-chip ${directionFilter === 'all' ? 'filter-chip-active' : ''}`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setDirectionFilter('credit')}
              className={`filter-chip ${directionFilter === 'credit' ? 'filter-chip-active' : ''}`}
            >
              Money In
            </button>
            <button
              type="button"
              onClick={() => setDirectionFilter('debit')}
              className={`filter-chip ${directionFilter === 'debit' ? 'filter-chip-active' : ''}`}
            >
              Money Out
            </button>
          </div>
        </div>

        <div className="surface-card tx-list-card">
          {txQuery.isLoading ? (
            <p className="muted-copy">Loading transactions...</p>
          ) : transactions.length === 0 ? (
            <p className="muted-copy">No matching transactions found.</p>
          ) : (
            transactions.map((transaction) => {
              const isCredit = transaction.direction === 'credit';
              return (
                <Link
                  key={transaction.id}
                  to="/wallet/transactions/$id"
                  params={{ id: transaction.id }}
                  className="tx-row"
                >
                  <span
                    className={`tx-icon-circle ${isCredit ? 'tx-icon-credit' : 'tx-icon-debit'}`}
                  >
                    {isCredit ? (
                      <ArrowDownLeft size={18} />
                    ) : (
                      <ArrowUpRight size={18} />
                    )}
                  </span>
                  <div className="tx-row-body">
                    <strong>{transaction.title}</strong>
                    <span className="small-muted-copy">
                      {transaction.fullTimestampLabel} · {transaction.status}
                    </span>
                  </div>
                  <strong
                    className={`tabular-nums ${isCredit ? 'trend-positive' : 'tx-amount-debit'}`}
                  >
                    {isCredit ? '+' : '-'}
                    {formatNairaWhole(transaction.amountKobo)}
                  </strong>
                </Link>
              );
            })
          )}
        </div>
      </div>
    </AppShell>
  );
}
