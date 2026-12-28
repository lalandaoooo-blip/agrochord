import { Link, createFileRoute } from '@tanstack/react-router';
import { Check, CheckCircle2, Copy } from 'lucide-react';
import { useState } from 'react';
import { AppShell } from '~/components/shell/app-shell';
import { useQuery } from '@tanstack/react-query';
import { fetchWebAuthSession } from '~/services/api-client';
import { WEB_QUERY_KEYS } from '~/services/query-keys';
import { useOrderReceiptStore } from '~/stores/use-order-receipt-store';
import { resolveWebAssetImageUrl } from '~/utils/asset-images';
import { formatNairaWhole } from '~/utils/home-mappers';

export const Route = createFileRoute('/buy/success')({
  component: BuySuccessPage,
});

function BuySuccessPage() {
  const latestReceipt = useOrderReceiptStore((state) => state.latestReceipt);
  const [copiedOrderId, setCopiedOrderId] = useState(false);

  const sessionQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.session,
    queryFn: fetchWebAuthSession,
    staleTime: 60_000,
  });

  const handleCopyOrderId = async () => {
    if (!latestReceipt?.orderId || typeof navigator === 'undefined') {
      return;
    }
    try {
      await navigator.clipboard.writeText(latestReceipt.orderId);
      setCopiedOrderId(true);
      window.setTimeout(() => setCopiedOrderId(false), 2000);
    } catch {
      setCopiedOrderId(false);
    }
  };

  if (!latestReceipt) {
    return (
      <AppShell pageTitle="Order Confirmed" session={sessionQuery.data}>
        <div className="page-container narrow-container">
          <div className="empty-state-card">
            <h2 className="empty-state-title">No recent receipt</h2>
            <p className="empty-state-copy">
              Your latest purchase or exit receipt appears here right after you
              submit an order.
            </p>
            <div className="card-inline-header" style={{ justifyContent: 'center' }}>
              <Link to="/portfolio" className="primary-btn">
                View Portfolio
              </Link>
              <Link to="/markets" className="secondary-btn">
                Browse Markets
              </Link>
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      pageTitle={latestReceipt.headline ?? 'Order Confirmed'}
      session={sessionQuery.data}
    >
      <div className="page-container narrow-container">
        <div className="surface-card section-stack">
          <div
            className="section-stack"
            style={{ alignItems: 'center', textAlign: 'center', gap: 10 }}
          >
            <div
              className="hub-icon-circle"
              style={{ width: 64, height: 64, color: 'var(--positive)' }}
            >
              <CheckCircle2 size={32} />
            </div>
            <h2 className="page-heading">
              {latestReceipt.headline ?? 'Purchase Successful!'}
            </h2>
            <p className="muted-copy" style={{ maxWidth: 440 }}>
              {latestReceipt.confirmationMessage ??
                `Your ${latestReceipt.assetName} order has been recorded.`}
            </p>
          </div>

          <div
            className="card-header-row"
            style={{
              padding: 16,
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--surface-muted)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div className="card-inline-header" style={{ minWidth: 0 }}>
              <img
                src={resolveWebAssetImageUrl(latestReceipt.imageKey)}
                alt={latestReceipt.assetName}
                className="market-thumb"
              />
              <div style={{ minWidth: 0 }}>
                <strong
                  style={{
                    display: 'block',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {latestReceipt.assetName}
                </strong>
                <span className="small-muted-copy">
                  {latestReceipt.category} · {latestReceipt.badgeLabel}
                </span>
              </div>
            </div>
            <strong className="tabular-nums" style={{ flexShrink: 0 }}>
              {formatNairaWhole(latestReceipt.totalPaidKobo)}
            </strong>
          </div>

          <div className="kv-list">
            <div className="kv-row" style={{ gap: 12, minWidth: 0 }}>
              <span style={{ flexShrink: 0 }}>Order ID</span>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  minWidth: 0,
                  maxWidth: '70%',
                  justifyContent: 'flex-end',
                }}
              >
                <strong
                  className="tabular-nums"
                  title={latestReceipt.orderId}
                  style={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    minWidth: 0,
                    fontSize: '0.88rem',
                  }}
                >
                  {latestReceipt.orderId}
                </strong>
                <button
                  type="button"
                  onClick={handleCopyOrderId}
                  className="filter-chip"
                  style={{ flexShrink: 0, padding: '4px 8px' }}
                  aria-label="Copy order ID"
                >
                  {copiedOrderId ? <Check size={14} /> : <Copy size={14} />}
                </button>
              </div>
            </div>

            <div className="kv-row">
              <span>Date &amp; Time</span>
              <strong>{latestReceipt.dateTimeLabel}</strong>
            </div>

            <div className="kv-row">
              <span>Payment Method</span>
              <strong>{latestReceipt.paymentMethodLabel}</strong>
            </div>

            <div className="kv-row">
              <span>Total</span>
              <strong className="tabular-nums">
                {formatNairaWhole(latestReceipt.totalPaidKobo)}
              </strong>
            </div>
          </div>

          <div className="two-col-grid">
            <Link to="/portfolio" className="primary-btn">
              Go to Portfolio
            </Link>
            <Link to="/markets" className="secondary-btn">
              Back to Markets
            </Link>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
