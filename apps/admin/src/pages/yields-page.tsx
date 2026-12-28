import type { AdminHoldingRow } from '@agrochord/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { ModalDialog } from '~/components/modal-dialog';
import { ADMIN_QUERY_KEYS, adminApiClient } from '~/services/api-client';
import { useAdminUiStore } from '~/stores/use-admin-ui-store';
import { formatNairaFull, formatStatusLabel } from '~/utils/formatters';

export function YieldsPage() {
  const queryClient = useQueryClient();
  const globalSearch = useAdminUiStore((state) => state.globalSearch);
  const [targetHolding, setTargetHolding] = useState<AdminHoldingRow | null>(
    null,
  );
  const [amountNaira, setAmountNaira] = useState('');
  const [cycleIndex, setCycleIndex] = useState('1');
  const [description, setDescription] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const holdingsQuery = useQuery({
    queryKey: ADMIN_QUERY_KEYS.holdings(globalSearch, ''),
    queryFn: () =>
      adminApiClient.listAdminHoldings({
        search: globalSearch || undefined,
        limit: 50,
      }),
  });

  const payoutMutation = useMutation({
    mutationFn: async () => {
      if (!targetHolding) {
        return;
      }
      const parsedNaira = Number(amountNaira);
      if (!Number.isFinite(parsedNaira) || parsedNaira <= 0) {
        throw new Error('Enter a valid payout amount in Naira.');
      }
      await adminApiClient.recordHoldingYieldPayout(targetHolding.id, {
        amountKobo: Math.round(parsedNaira * 100),
        cycleIndex: Math.max(1, Number(cycleIndex)),
        description:
          description.trim() ||
          `Recurring yield payout for ${targetHolding.assetName}`,
        idempotencyKey: `admin-yield-${targetHolding.id}-${cycleIndex}-${Date.now()}`,
      });
    },
    onSuccess: async () => {
      setTargetHolding(null);
      setAmountNaira('');
      setDescription('');
      setFeedbackMessage('Yield payout credited to investor wallet.');
      setErrorMessage(null);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'holdings'] });
      await queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.overview });
    },
    onError: (err: unknown) => {
      setErrorMessage(
        err instanceof Error ? err.message : 'Yield payout failed.',
      );
    },
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    payoutMutation.mutate();
  };

  const recurringHoldings = (holdingsQuery.data?.items ?? []).filter(
    (holding) => holding.supportsRecurringYield,
  );

  return (
    <>
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Yield Payouts</h1>
          <p className="page-subtitle">
            Credit recurring returns for Layer Hens, Oil Palm, Cashew, and any
            yield-producing asset
          </p>
        </div>
      </div>

      {feedbackMessage ? (
        <div className="success-banner">{feedbackMessage}</div>
      ) : null}
      {errorMessage ? <div className="error-banner">{errorMessage}</div> : null}

      <section className="surface-card">
        {holdingsQuery.isLoading ? (
          <div className="empty-state">Loading recurring-yield holdings...</div>
        ) : recurringHoldings.length === 0 ? (
          <div className="empty-state">
            No recurring-yield holdings found yet.
          </div>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Investor</th>
                  <th>Asset</th>
                  <th>Units</th>
                  <th>Total Yield Paid</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recurringHoldings.map((holding) => (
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
                      {formatNairaFull(holding.totalYieldEarnedKobo)}
                    </td>
                    <td>
                      <span className="badge badge-green">
                        {formatStatusLabel(holding.status)}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-primary"
                        style={{ minHeight: 34, padding: '0 14px', fontSize: 12 }}
                        onClick={() => setTargetHolding(holding)}
                      >
                        Credit Yield
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ModalDialog
        title={`Credit Yield: ${targetHolding?.assetName ?? ''}`}
        subtitle={`Investor: ${targetHolding?.investorName ?? ''}`}
        open={targetHolding !== null}
        onClose={() => setTargetHolding(null)}
      >
        <form className="bento-stack" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="yield-amount">
                Amount (₦)
              </label>
              <input
                id="yield-amount"
                type="number"
                min="1"
                required
                className="form-input tabular-nums"
                placeholder="e.g. 25000"
                value={amountNaira}
                onChange={(event) => setAmountNaira(event.target.value)}
              />
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="yield-cycle">
                Cycle Index
              </label>
              <input
                id="yield-cycle"
                type="number"
                min="1"
                required
                className="form-input tabular-nums"
                value={cycleIndex}
                onChange={(event) => setCycleIndex(event.target.value)}
              />
            </div>
            <div className="form-field form-field-full">
              <label className="form-label" htmlFor="yield-desc">
                Description
              </label>
              <input
                id="yield-desc"
                type="text"
                className="form-input"
                placeholder="e.g. Weekly egg crate proceeds"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </div>
          </div>
          <div className="modal-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setTargetHolding(null)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={payoutMutation.isPending}
            >
              {payoutMutation.isPending ? 'Crediting...' : 'Credit Wallet'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </>
  );
}
