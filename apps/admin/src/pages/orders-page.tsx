import {
  FulfillmentOrderStatus,
  type AdminFulfillmentQueueItem,
} from '@agrochord/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { ModalDialog } from '~/components/modal-dialog';
import { ADMIN_QUERY_KEYS, adminApiClient } from '~/services/api-client';
import { useAdminUiStore } from '~/stores/use-admin-ui-store';
import {
  formatNairaFull,
  formatRelativeTime,
  formatStatusLabel,
  getStatusBadgeVariant,
} from '~/utils/formatters';

const ORDER_FILTERS: readonly { label: string; value: string }[] = [
  { label: 'All', value: '' },
  { label: 'Requested', value: FulfillmentOrderStatus.REQUESTED },
  { label: 'In Progress', value: FulfillmentOrderStatus.IN_PROGRESS },
  { label: 'Ready', value: FulfillmentOrderStatus.READY },
  { label: 'Completed', value: FulfillmentOrderStatus.COMPLETED },
];

export function OrdersPage() {
  const queryClient = useQueryClient();
  const globalSearch = useAdminUiStore((state) => state.globalSearch);
  const [statusFilter, setStatusFilter] = useState('');
  const [targetOrder, setTargetOrder] =
    useState<AdminFulfillmentQueueItem | null>(null);
  const [nextStatus, setNextStatus] = useState<FulfillmentOrderStatus>(
    FulfillmentOrderStatus.IN_PROGRESS,
  );
  const [notes, setNotes] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const ordersQuery = useQuery({
    queryKey: ADMIN_QUERY_KEYS.orders(globalSearch, statusFilter),
    queryFn: () =>
      adminApiClient.listAdminFulfillmentOrders({
        search: globalSearch || undefined,
        status: statusFilter || undefined,
        limit: 50,
      }),
  });

  const advanceMutation = useMutation({
    mutationFn: async () => {
      if (!targetOrder) {
        return;
      }
      await adminApiClient.advanceAdminFulfillmentOrder(targetOrder.id, {
        status: nextStatus,
        ...(notes.trim() ? { notes: notes.trim() } : {}),
      });
    },
    onSuccess: async () => {
      setTargetOrder(null);
      setNotes('');
      setFeedbackMessage('Fulfillment order status updated.');
      await queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      await queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.overview });
    },
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    advanceMutation.mutate();
  };

  const orders = ordersQuery.data?.items ?? [];

  return (
    <>
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Fulfillment Orders</h1>
          <p className="page-subtitle">
            Advance processing and physical delivery requests through completion
          </p>
        </div>
      </div>

      <div className="filter-row">
        {ORDER_FILTERS.map((filter) => (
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
        {ordersQuery.isLoading ? (
          <div className="empty-state">Loading fulfillment orders...</div>
        ) : orders.length === 0 ? (
          <div className="empty-state">No fulfillment orders found.</div>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Investor</th>
                  <th>Asset &amp; Units</th>
                  <th>Fee</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <p className="table-primary-text tabular-nums">
                        {order.reference}
                      </p>
                      <p className="table-sub-text">
                        {formatRelativeTime(order.createdAt)}
                      </p>
                    </td>
                    <td>
                      <p className="table-primary-text">{order.investorName}</p>
                      <p className="table-sub-text">
                        {order.investorLocation}
                      </p>
                    </td>
                    <td>
                      {order.assetName} · {order.quantity} units
                    </td>
                    <td className="tabular-nums">
                      {formatNairaFull(order.feePaidKobo)}
                    </td>
                    <td>
                      <span
                        className={`badge badge-${getStatusBadgeVariant(order.status)}`}
                      >
                        {formatStatusLabel(order.status)}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => {
                          setTargetOrder(order);
                          setNextStatus(
                            order.status === FulfillmentOrderStatus.REQUESTED
                              ? FulfillmentOrderStatus.IN_PROGRESS
                              : order.status ===
                                  FulfillmentOrderStatus.IN_PROGRESS
                                ? FulfillmentOrderStatus.READY
                                : FulfillmentOrderStatus.COMPLETED,
                          );
                        }}
                      >
                        Update Status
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
        title={`Update Order ${targetOrder?.reference ?? ''}`}
        subtitle={targetOrder?.assetName}
        open={targetOrder !== null}
        onClose={() => setTargetOrder(null)}
      >
        <form className="bento-stack" onSubmit={handleSubmit}>
          <div className="form-field">
            <label className="form-label" htmlFor="order-next-status">
              Next Status
            </label>
            <select
              id="order-next-status"
              className="form-select"
              value={nextStatus}
              onChange={(event) =>
                setNextStatus(event.target.value as FulfillmentOrderStatus)
              }
            >
              <option value={FulfillmentOrderStatus.REQUESTED}>Requested</option>
              <option value={FulfillmentOrderStatus.IN_PROGRESS}>
                In Progress
              </option>
              <option value={FulfillmentOrderStatus.READY}>Ready</option>
              <option value={FulfillmentOrderStatus.COMPLETED}>Completed</option>
              <option value={FulfillmentOrderStatus.CANCELLED}>Cancelled</option>
            </select>
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="order-notes">
              Operator Note (optional)
            </label>
            <textarea
              id="order-notes"
              className="form-textarea"
              placeholder="e.g. Dispatched with Lagos cold-chain van"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
            />
          </div>
          <div className="modal-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setTargetOrder(null)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={advanceMutation.isPending}
            >
              {advanceMutation.isPending ? 'Updating...' : 'Save Status'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </>
  );
}
