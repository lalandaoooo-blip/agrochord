import { useQuery } from '@tanstack/react-query';
import { Link, createFileRoute } from '@tanstack/react-router';
import { ArrowDownLeft, ArrowUpRight, Info, ShieldCheck, X } from 'lucide-react';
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

export const Route = createFileRoute('/wallet/')({
  component: WalletHomePage,
});

function WalletHomePage() {
  const [isProtectionModalOpen, setIsProtectionModalOpen] = useState(false);

  const sessionQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.session,
    queryFn: fetchWebAuthSession,
    staleTime: 60_000,
  });
  const isSignedIn = Boolean(sessionQuery.data?.user?.id);

  const walletQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.wallet,
    queryFn: () => agrochordWebApiClient.getWalletSummary(),
    enabled: isSignedIn,
  });

  const transactionsQuery = useQuery({
    queryKey: [...WEB_QUERY_KEYS.walletTransactions, 'recent'],
    queryFn: () => agrochordWebApiClient.getWalletTransactions({ limit: 5 }),
    enabled: isSignedIn,
  });

  if (!sessionQuery.isLoading && !isSignedIn) {
    return (
      <AppShell pageTitle="Wallet" session={sessionQuery.data}>
        <AuthGateCard
          title="Sign in to view your wallet"
          description="Manage your Naira balance, top-ups, withdrawals, and transaction history."
          redirectPath="/wallet"
        />
      </AppShell>
    );
  }

  const availableBalanceKobo = walletQuery.data?.availableBalanceKobo ?? 0;
  const lockedBalanceKobo = walletQuery.data?.lockedBalanceKobo ?? 0;
  const recentTransactions = (transactionsQuery.data?.items ?? []).map(
    mapWalletLedgerTxToUi,
  );

  return (
    <AppShell pageTitle="Wallet" session={sessionQuery.data}>
      <div className="page-container narrow-container">
        <div className="card-header-row">
          <h2 className="section-heading">Wallet</h2>
          <button
            type="button"
            onClick={() => setIsProtectionModalOpen(true)}
            className="info-icon-trigger"
            aria-label="Capital protection information"
          >
            <Info size={19} />
          </button>
        </div>

        <div className="wallet-hero-card">
          <svg
            className="wallet-leaf-watermark"
            width="132"
            height="132"
            viewBox="0 0 132 132"
            aria-hidden="true"
          >
            <path
              d="M118 14C86 18 62 42 58 76C88 72 114 48 118 14Z"
              fill="rgba(255, 255, 255, 0.06)"
            />
            <path
              d="M126 68C100 68 80 86 78 112C102 110 122 92 126 68Z"
              fill="rgba(255, 255, 255, 0.05)"
            />
          </svg>

          <div>
            <span className="market-cap-label">Available balance</span>
            <p className="wallet-balance-amount tabular-nums">
              {formatNairaWhole(availableBalanceKobo)}
            </p>
          </div>

          <div className="wallet-hero-divider" />

          <div>
            <span className="small-light-copy">Pending funds</span>
            <p className="wallet-pending-amount tabular-nums">
              {formatNairaWhole(lockedBalanceKobo)}
            </p>
          </div>

          <div className="wallet-hero-actions">
            <Link to="/wallet/top-up" className="gold-pill-btn">
              Top up
            </Link>
            <Link to="/wallet/withdraw" className="white-pill-btn">
              Withdraw
            </Link>
          </div>
        </div>

        <section className="section-stack">
          <div className="card-header-row">
            <h2 className="section-heading">Recent activity</h2>
            <Link to="/wallet/transactions" className="section-link">
              See all
            </Link>
          </div>

          <div className="surface-card tx-list-card">
            {recentTransactions.length === 0 ? (
              <p className="muted-copy">
                No wallet transactions yet. Your purchases, sales, and payouts
                will appear here.
              </p>
            ) : (
              recentTransactions.map((transaction) => {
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
                        {transaction.relativeDateLabel} · {transaction.status}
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
        </section>
      </div>

      {isProtectionModalOpen ? (
        <div
          className="web-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Capital Protection"
          onClick={() => setIsProtectionModalOpen(false)}
        >
          <div
            className="web-modal-card"
            onClick={(clickEvent) => clickEvent.stopPropagation()}
          >
            <div className="card-header-row">
              <div className="card-inline-header">
                <ShieldCheck size={20} />
                <h3 className="card-title">Capital Protection</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsProtectionModalOpen(false)}
                className="modal-close-icon-btn"
                aria-label="Close capital protection information"
              >
                <X size={18} />
              </button>
            </div>
            <p className="muted-copy">
              Eligibility and any reimbursement depend on applicable product
              terms and a verified loss event. Review product terms before
              investing for full coverage details.
            </p>
            <button
              type="button"
              onClick={() => setIsProtectionModalOpen(false)}
              className="primary-pill-btn full-width-btn"
            >
              Got it
            </button>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}
