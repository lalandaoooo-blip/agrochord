import { useQuery } from '@tanstack/react-query';
import { ADMIN_QUERY_KEYS, adminApiClient } from '~/services/api-client';
import {
  formatNairaFull,
  formatRelativeTime,
  formatStatusLabel,
  getStatusBadgeVariant,
} from '~/utils/formatters';

export function SystemWalletPage() {
  const walletQuery = useQuery({
    queryKey: ADMIN_QUERY_KEYS.systemWallet,
    queryFn: () => adminApiClient.getAdminSystemWallet(),
  });

  if (walletQuery.isLoading) {
    return (
      <div className="surface-card empty-state">Loading system wallet...</div>
    );
  }

  if (!walletQuery.data) {
    return (
      <div className="surface-card empty-state">
        System wallet is not available yet.
      </div>
    );
  }

  const wallet = walletQuery.data;

  return (
    <>
      <div className="page-header-row">
        <div>
          <h1 className="page-title">System Wallet</h1>
          <p className="page-subtitle">
            Agrochord treasury account ({wallet.accountCode}) and ledger history
          </p>
        </div>
      </div>

      <section className="cards-grid-2">
        <article className="kpi-card">
          <span className="kpi-label">Available Balance</span>
          <strong className="kpi-value tabular-nums">
            {formatNairaFull(wallet.availableBalanceKobo)}
          </strong>
          <span className="kpi-delta kpi-delta-positive">
            Live platform treasury
          </span>
        </article>
        <article className="kpi-card">
          <span className="kpi-label">Locked Balance</span>
          <strong className="kpi-value tabular-nums">
            {formatNairaFull(wallet.lockedBalanceKobo)}
          </strong>
          <span className="kpi-delta">Reserved in active settlements</span>
        </article>
      </section>

      <section className="surface-card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Recent System Transactions</h2>
            <p className="card-subtitle">
              Latest fees, settlements, and treasury entries
            </p>
          </div>
        </div>

        {wallet.recentTransactions.length === 0 ? (
          <div className="empty-state">No system transactions yet.</div>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Description</th>
                  <th>Type</th>
                  <th>Net Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {wallet.recentTransactions.map((tx) => (
                  <tr key={tx.id}>
                    <td>
                      <p className="table-primary-text tabular-nums">
                        {tx.reference}
                      </p>
                      <p className="table-sub-text">
                        {formatRelativeTime(tx.createdAt)}
                      </p>
                    </td>
                    <td>{tx.title || tx.description}</td>
                    <td>{formatStatusLabel(tx.kind)}</td>
                    <td className="tabular-nums">
                      <strong>{formatNairaFull(tx.netAmountKobo)}</strong>
                    </td>
                    <td>
                      <span
                        className={`badge badge-${getStatusBadgeVariant(tx.status)}`}
                      >
                        {formatStatusLabel(tx.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
