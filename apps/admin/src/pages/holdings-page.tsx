import { HoldingStatus } from '@agrochord/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { ADMIN_QUERY_KEYS, adminApiClient } from '~/services/api-client';
import { useAdminUiStore } from '~/stores/use-admin-ui-store';
import {
  formatNairaFull,
  formatShortDate,
  formatStatusLabel,
  getStatusBadgeVariant,
} from '~/utils/formatters';

const HOLDING_FILTERS: readonly { label: string; value: string }[] = [
  { label: 'All', value: '' },
  { label: 'Growing', value: HoldingStatus.ACTIVE_GROWING },
  { label: 'Matured', value: HoldingStatus.MATURED },
  { label: 'Listed', value: HoldingStatus.LISTED_FOR_SALE },
  { label: 'Delivered', value: HoldingStatus.DELIVERED },
];

export function HoldingsPage() {
  const queryClient = useQueryClient();
  const globalSearch = useAdminUiStore((state) => state.globalSearch);
  const [statusFilter, setStatusFilter] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const holdingsQuery = useQuery({
    queryKey: ADMIN_QUERY_KEYS.holdings(globalSearch, statusFilter),
    queryFn: () =>
      adminApiClient.listAdminHoldings({
        search: globalSearch || undefined,
        status: statusFilter || undefined,
        limit: 50,
      }),
  });

  const statusMutation = useMutation({
    mutationFn: async (params: { holdingId: string; status: HoldingStatus }) => {
      await adminApiClient.updateAdminHoldingStatus(params.holdingId, {
        status: params.status,
      });
    },
    onSuccess: async () => {
      setFeedbackMessage('Holding status updated.');
      await queryClient.invalidateQueries({ queryKey: ['admin', 'holdings'] });
      await queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.overview });
    },
  });

  const holdings = holdingsQuery.data?.items ?? [];

  return (
    <>
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Holdings</h1>
          <p className="page-subtitle">
            Monitor active investor positions and mark ready batches as matured
          </p>
        </div>
      </div>

      <div className="filter-row">
        {HOLDING_FILTERS.map((filter) => (
          <button
            key={filter.label}
            type="button"
            className={`filter-pill ${statusFilter === filter.value ? 'filter-pill-active' : ''}`}
            onClick={() => setStatusFilter(filter.value)}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {feedbackMessage ? (
        <div className="success-banner">{feedbackMessage}</div>
      ) : null}

      <section className="surface-card">
        {holdingsQuery.isLoading ? (
          <div className="empty-state">Loading holdings...</div>
        ) : holdings.length === 0 ? (
          <div className="empty-state">No holdings match this filter.</div>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Investor</th>
                  <th>Asset</th>
                  <th>Units</th>
                  <th>Current Value</th>
                  <th>Maturity</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {holdings.map((holding) => {
                  const variant = getStatusBadgeVariant(holding.status);
                  return (
                    <tr key={holding.id}>
                      <td>
                        <p className="table-primary-text">
                          {holding.investorName}
                        </p>
                        <p className="table-sub-text">{holding.investorEmail}</p>
                      </td>
                      <td>{holding.assetName}</td>
                      <td className="tabular-nums">{holding.quantity}</td>
                      <td className="tabular-nums">
                        {formatNairaFull(holding.currentValueKobo)}
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>
                        {formatShortDate(holding.estimatedMaturityAt)}
                      </td>
                      <td>
                        <span className={`badge badge-${variant}`}>
                          {formatStatusLabel(holding.status)}
                        </span>
                      </td>
                      <td>
                        {holding.status === HoldingStatus.ACTIVE_GROWING ? (
                          <button
                            type="button"
                            className="btn-secondary"
                            disabled={statusMutation.isPending}
                            onClick={() =>
                              statusMutation.mutate({
                                holdingId: holding.id,
                                status: HoldingStatus.MATURED,
                              })
                            }
                          >
                            Mark Matured
                          </button>
                        ) : (
                          <span className="rail-text-sub">No action</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
