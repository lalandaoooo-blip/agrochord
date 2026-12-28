import { useQuery } from '@tanstack/react-query';
import { Link, createFileRoute } from '@tanstack/react-router';
import { ArrowDownLeft, ArrowLeft, ArrowUpRight } from 'lucide-react';
import { AuthGateCard } from '~/components/shared/auth-gate-card';
import { AppShell } from '~/components/shell/app-shell';
import {
  agrochordWebApiClient,
  fetchWebAuthSession,
} from '~/services/api-client';
import { WEB_QUERY_KEYS } from '~/services/query-keys';
import { formatNairaWhole } from '~/utils/home-mappers';
import { mapWalletLedgerTxToUi } from '~/utils/web-mappers';

export const Route = createFileRoute('/wallet/transactions/$id')({
  component: WalletTransactionDetailPage,
});

function WalletTransactionDetailPage() {
  const { id } = Route.useParams();

  const sessionQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.session,
    queryFn: fetchWebAuthSession,
    staleTime: 60_000,
  });
  const isSignedIn = Boolean(sessionQuery.data?.user?.id);

  const txQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.walletTransactionDetail(id),
    queryFn: () => agrochordWebApiClient.getWalletTransactionById(id),
    enabled: isSignedIn,
  });

  if (!sessionQuery.isLoading && !isSignedIn) {
    return (
      <AppShell pageTitle="Transaction Details" session={sessionQuery.data}>
        <AuthGateCard
          title="Sign in to view receipt"
          description="Log in to inspect this wallet transaction receipt."
          redirectPath={`/wallet/transactions/${id}`}
        />
      </AppShell>
    );
  }

  if (txQuery.isLoading || !txQuery.data) {
    return (
      <AppShell pageTitle="Transaction Details" session={sessionQuery.data}>
        <div className="page-container narrow-container">
          <div className="empty-state-card">
            <p className="empty-state-copy">Loading receipt...</p>
          </div>
        </div>
      </AppShell>
    );
  }

  const transaction = mapWalletLedgerTxToUi(txQuery.data);
  const isCredit = transaction.direction === 'credit';

  return (
    <AppShell pageTitle="Receipt" session={sessionQuery.data}>
      <div className="page-container narrow-container">
        <div className="back-link-row">
          <Link to="/wallet/transactions" className="back-link">
            <ArrowLeft size={16} />
            <span>Back to Transactions</span>
          </Link>
        </div>

        <div className="surface-card section-stack">
          <div className="receipt-header-center">
            <span
              className={`tx-icon-circle tx-icon-circle-lg ${isCredit ? 'tx-icon-credit' : 'tx-icon-debit'}`}
            >
              {isCredit ? (
                <ArrowDownLeft size={24} />
              ) : (
                <ArrowUpRight size={24} />
              )}
            </span>
            <h2 className="card-title">{transaction.title}</h2>
            <p
              className={`detail-headline-price tabular-nums ${isCredit ? 'trend-positive' : ''}`}
            >
              {isCredit ? '+' : '-'}
              {formatNairaWhole(transaction.amountKobo)}
            </p>
            <span className="holding-status-pill">{transaction.status}</span>
          </div>

          <div className="kv-divider" />

          <div className="kv-list">
            <div className="kv-row">
              <span>Reference</span>
              <strong className="receipt-order-id tabular-nums">
                {transaction.referenceCode}
              </strong>
            </div>
            <div className="kv-row">
              <span>Date</span>
              <strong>{transaction.fullTimestampLabel}</strong>
            </div>
            <div className="kv-row">
              <span>Type</span>
              <strong>{transaction.transactionTypeLabel}</strong>
            </div>
            {transaction.breakdownRows.map((row) => (
              <div key={row.label} className="kv-row">
                <span>{row.label}</span>
                <strong
                  className={
                    row.tone === 'error'
                      ? 'trend-negative'
                      : row.tone === 'success'
                        ? 'trend-positive'
                        : ''
                  }
                >
                  {row.value}
                </strong>
              </div>
            ))}
            <div className="kv-divider" />
            <div className="kv-row kv-total-row">
              <span>Balance after</span>
              <strong className="tabular-nums">
                {formatNairaWhole(txQuery.data.balanceAfterKobo)}
              </strong>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
