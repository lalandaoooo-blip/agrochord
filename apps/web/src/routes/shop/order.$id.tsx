import { ShopOrderLifecycleStatus } from '@agrochord/types';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, createFileRoute } from '@tanstack/react-router';
import { ArrowLeft, Calendar, Check, Phone, X } from 'lucide-react';
import { useState } from 'react';
import { AuthGateCard } from '~/components/shared/auth-gate-card';
import { AppShell } from '~/components/shell/app-shell';
import {
  agrochordWebApiClient,
  fetchWebAuthSession,
} from '~/services/api-client';
import { WEB_QUERY_KEYS, invalidateAllWebQueries } from '~/services/query-keys';
import { resolveWebAssetImageUrl } from '~/utils/asset-images';
import { formatNairaWhole } from '~/utils/home-mappers';
import { mapShopOrderToUi } from '~/utils/web-mappers';

export const Route = createFileRoute('/shop/order/$id')({
  component: ShopOrderDetailPage,
});

function ShopOrderDetailPage() {
  const { id } = Route.useParams();
  const queryClient = useQueryClient();
  const [contactOpen, setContactOpen] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    tone: 'error' | 'success';
    text: string;
  } | null>(null);

  const sessionQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.session,
    queryFn: fetchWebAuthSession,
    staleTime: 60_000,
  });
  const isSignedIn = Boolean(sessionQuery.data?.user?.id);

  const orderQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.shopOrderDetail(id),
    queryFn: () => agrochordWebApiClient.getShopOrderDetail(id),
    enabled: isSignedIn,
  });

  if (!sessionQuery.isLoading && !isSignedIn) {
    return (
      <AppShell pageTitle="Track Order" session={sessionQuery.data}>
        <AuthGateCard
          title="Sign in to track this order"
          description="Log in to see live delivery progress for your Farm Shop order."
          redirectPath={`/shop/order/${id}`}
        />
      </AppShell>
    );
  }

  if (orderQuery.isLoading || !orderQuery.data) {
    return (
      <AppShell pageTitle="Track Order" session={sessionQuery.data}>
        <div className="page-container narrow-container">
          <div className="empty-state-card">
            <p className="empty-state-copy">Loading order details...</p>
          </div>
        </div>
      </AppShell>
    );
  }

  const record = orderQuery.data;
  const order = mapShopOrderToUi(record);
  const canConfirmDelivery =
    record.status === ShopOrderLifecycleStatus.PLACED ||
    record.status === ShopOrderLifecycleStatus.PACKED ||
    record.status === ShopOrderLifecycleStatus.IN_TRANSIT;
  const canCancel =
    record.status === ShopOrderLifecycleStatus.PLACED ||
    record.status === ShopOrderLifecycleStatus.PACKED;

  const handleConfirmDelivery = async () => {
    setIsMutating(true);
    setStatusMessage(null);
    try {
      await agrochordWebApiClient.confirmShopOrderDelivery(order.id);
      await invalidateAllWebQueries(queryClient);
      await orderQuery.refetch();
      setStatusMessage({
        tone: 'success',
        text: 'Delivery confirmed. Seller funds have been released from escrow.',
      });
    } catch (caughtError: unknown) {
      setStatusMessage({
        tone: 'error',
        text:
          caughtError instanceof Error
            ? caughtError.message
            : 'Could not confirm order delivery.',
      });
    } finally {
      setIsMutating(false);
    }
  };

  const handleCancelOrder = async () => {
    setIsMutating(true);
    setStatusMessage(null);
    try {
      await agrochordWebApiClient.cancelShopOrder(order.id);
      await invalidateAllWebQueries(queryClient);
      await orderQuery.refetch();
      setStatusMessage({
        tone: 'success',
        text: 'Order cancelled and refunded to your wallet.',
      });
    } catch (caughtError: unknown) {
      setStatusMessage({
        tone: 'error',
        text:
          caughtError instanceof Error
            ? caughtError.message
            : 'Could not cancel this order.',
      });
    } finally {
      setIsMutating(false);
    }
  };

  return (
    <AppShell pageTitle="Track Order" session={sessionQuery.data}>
      <div className="page-container narrow-container">
        <div className="back-link-row">
          <Link to="/shop/orders" className="back-link">
            <ArrowLeft size={16} />
            <span>Back to Orders</span>
          </Link>
        </div>

        <div className="seller-promo-banner card-header-row">
          <div>
            <span className="small-muted-copy">Order Reference</span>
            <p className="detail-headline-price tabular-nums">
              {order.referenceCode}
            </p>
          </div>
          <span className="card-inline-header">
            <Calendar size={17} />
            <strong>{order.arrivalBannerLabel}</strong>
          </span>
        </div>

        {statusMessage ? (
          <div
            className={`status-banner ${statusMessage.tone === 'error' ? 'status-banner-error' : 'status-banner-success'}`}
          >
            {statusMessage.text}
          </div>
        ) : null}

        <div className="surface-card section-stack">
          <h2 className="card-title">Tracking</h2>
          <div className="timeline-list">
            {order.stages.map((stage) => (
              <div key={stage.key} className="timeline-row">
                <span
                  className={`timeline-dot ${stage.state === 'completed' ? 'timeline-dot-done' : stage.state === 'current' ? 'timeline-dot-active' : ''}`}
                >
                  {stage.state === 'completed' ? (
                    <Check size={13} strokeWidth={3} />
                  ) : null}
                </span>
                <div>
                  <strong>{stage.title}</strong>
                  <p className="small-muted-copy">{stage.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="surface-card section-stack">
          <div className="card-header-row">
            <h2 className="card-title">Seller Details</h2>
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="secondary-pill-btn"
            >
              <Phone size={14} />
              <span>Contact</span>
            </button>
          </div>
          <p className="muted-copy">
            {order.seller.name} · {order.seller.location}
          </p>
        </div>

        <div className="surface-card section-stack">
          <h2 className="card-title">Items</h2>
          <div className="kv-list">
            {order.items.map((item) => (
              <div key={item.productId} className="order-item-row">
                <img
                  src={resolveWebAssetImageUrl(item.imageKey)}
                  alt={item.name}
                  className="cart-item-thumb"
                />
                <div className="cart-item-body">
                  <strong>{item.name}</strong>
                  <span className="small-muted-copy">
                    {item.packLabel} × {item.quantity}
                  </span>
                </div>
                <strong className="tabular-nums">
                  {formatNairaWhole(item.unitPriceKobo * item.quantity)}
                </strong>
              </div>
            ))}
          </div>
        </div>

        {canConfirmDelivery || canCancel ? (
          <div className="section-stack">
            {canConfirmDelivery ? (
              <button
                type="button"
                disabled={isMutating}
                onClick={handleConfirmDelivery}
                className="primary-pill-btn full-width-btn"
              >
                {isMutating ? 'Updating...' : 'Confirm Delivery'}
              </button>
            ) : null}
            {canCancel ? (
              <button
                type="button"
                disabled={isMutating}
                onClick={handleCancelOrder}
                className="secondary-pill-btn full-width-btn"
              >
                Cancel & Refund to Wallet
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      {contactOpen ? (
        <div
          className="web-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setContactOpen(false)}
        >
          <div
            className="web-modal-card"
            onClick={(clickEvent) => clickEvent.stopPropagation()}
          >
            <div className="card-header-row">
              <h3 className="card-title">Contact Seller</h3>
              <button
                type="button"
                onClick={() => setContactOpen(false)}
                className="modal-close-icon-btn"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <p className="muted-copy">
              Reach {order.seller.name} regarding dispatch for{' '}
              {order.referenceCode}.
            </p>
            <div className="wallet-balance-strip">
              <Phone size={17} />
              <strong>{order.seller.phoneDisplay}</strong>
            </div>
            <button
              type="button"
              onClick={() => setContactOpen(false)}
              className="primary-pill-btn full-width-btn"
            >
              Close
            </button>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}
