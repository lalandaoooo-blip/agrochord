import { HoldingStatus } from '@agrochord/types';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, createFileRoute } from '@tanstack/react-router';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Info,
  Sprout,
} from 'lucide-react';
import { useState } from 'react';
import { AuthGateCard } from '~/components/shared/auth-gate-card';
import { SparklineChart } from '~/components/shared/sparkline-chart';
import { AppShell } from '~/components/shell/app-shell';
import {
  agrochordWebApiClient,
  fetchWebAuthSession,
} from '~/services/api-client';
import { WEB_QUERY_KEYS, invalidateAllWebQueries } from '~/services/query-keys';
import { resolveWebAssetImageUrl } from '~/utils/asset-images';
import { formatNairaWhole } from '~/utils/home-mappers';
import { mapHoldingToPortfolioHolding } from '~/utils/web-mappers';

export const Route = createFileRoute('/holding/$id')({
  component: HoldingDetailPage,
});

function HoldingDetailPage() {
  const { id } = Route.useParams();
  const queryClient = useQueryClient();
  const [isCancelling, setIsCancelling] = useState(false);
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

  const detailQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.holdingDetail(id),
    queryFn: () => agrochordWebApiClient.getHoldingDetail(id),
    enabled: isSignedIn,
  });

  if (!sessionQuery.isLoading && !isSignedIn) {
    return (
      <AppShell pageTitle="Holding Details" session={sessionQuery.data}>
        <AuthGateCard
          title="Sign in to view this holding"
          description="Log in to track maturity progress, payouts, selling, and delivery options."
          redirectPath={`/holding/${id}`}
        />
      </AppShell>
    );
  }

  if (detailQuery.isLoading || !detailQuery.data) {
    return (
      <AppShell pageTitle="Holding Details" session={sessionQuery.data}>
        <div className="page-container">
          <div className="empty-state-card">
            <p className="empty-state-copy">Loading holding details...</p>
          </div>
        </div>
      </AppShell>
    );
  }

  const rawHolding = detailQuery.data;
  const holding = mapHoldingToPortfolioHolding(rawHolding);
  const isReady = rawHolding.status === HoldingStatus.MATURED;
  const isListed = rawHolding.status === HoldingStatus.LISTED_FOR_SALE;
  const isInFulfillment =
    rawHolding.status === HoldingStatus.PROCESSING_REQUESTED ||
    rawHolding.status === HoldingStatus.DELIVERY_REQUESTED;
  const isClosed =
    rawHolding.status === HoldingStatus.SOLD ||
    rawHolding.status === HoldingStatus.DELIVERED;
  const hasTrend = holding.changePercent !== 0;
  const isPositive = holding.changePercent >= 0;
  const performance = holding.performanceByTimeframe['1M'];

  const handleCancelListing = async () => {
    setIsCancelling(true);
    setStatusMessage(null);
    try {
      await agrochordWebApiClient.cancelHoldingListing(rawHolding.id);
      await invalidateAllWebQueries(queryClient);
      await detailQuery.refetch();
      setStatusMessage({
        tone: 'success',
        text: 'Your remaining units have been returned to ready status.',
      });
    } catch (caughtError: unknown) {
      setStatusMessage({
        tone: 'error',
        text:
          caughtError instanceof Error
            ? caughtError.message
            : 'Could not cancel listing.',
      });
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <AppShell pageTitle={holding.title} session={sessionQuery.data}>
      <div className="page-container">
        <div className="back-link-row">
          <Link to="/portfolio" className="back-link">
            <ArrowLeft size={16} />
            <span>Back to Portfolio</span>
          </Link>
        </div>

        {statusMessage ? (
          <div
            className={`status-banner ${statusMessage.tone === 'error' ? 'status-banner-error' : 'status-banner-success'}`}
          >
            {statusMessage.text}
          </div>
        ) : null}

        <div className="detail-layout-grid">
          <div className="detail-main-col">
            <div className="detail-hero-card">
              <div className="detail-hero-media">
                <img
                  src={resolveWebAssetImageUrl(
                    rawHolding.asset.imageKey,
                    rawHolding.asset.category,
                  )}
                  alt={holding.title}
                />
                <span className="risk-badge-pill">
                  {isReady ? <CheckCircle2 size={14} /> : <Sprout size={14} />}
                  <span>{holding.status}</span>
                </span>
              </div>

              <div className="detail-header-body">
                <div className="detail-title-price-row">
                  <div>
                    <h2 className="detail-title">{holding.title}</h2>
                    <p className="detail-tagline">
                      {holding.categoryLabel} · {holding.subtitle}
                    </p>
                  </div>
                  <div className="detail-price-col tabular-nums">
                    <span className="detail-price">
                      {formatNairaWhole(holding.currentValueKobo)}
                    </span>
                    {hasTrend ? (
                      <span
                        className={
                          isPositive ? 'trend-positive' : 'trend-negative'
                        }
                      >
                        {isPositive
                          ? `▲ +${holding.changePercent.toFixed(1)}%`
                          : `▼ ${holding.changePercent.toFixed(1)}%`}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="metrics-strip-3">
                  {holding.metrics.map((metric) => (
                    <div key={metric.label} className="metric-strip-cell">
                      <strong className="tabular-nums">{metric.value}</strong>
                      <span>{metric.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {hasTrend && performance.points.length >= 2 ? (
              <div className="surface-card">
                <h3 className="card-title">Performance</h3>
                <div className="detail-chart-wrap">
                  <SparklineChart
                    points={performance.points}
                    width={520}
                    height={120}
                    strokeColor={isPositive ? '#278052' : '#D65C55'}
                    strokeWidth={2.5}
                    showAreaFill
                    showEndDot
                  />
                </div>
              </div>
            ) : null}

            <div className="surface-card">
              <h3 className="card-title">Investment Details</h3>
              <div className="kv-list">
                <div className="kv-row">
                  <span>Original Purchase</span>
                  <strong className="tabular-nums">
                    {formatNairaWhole(holding.originalPurchaseKobo ?? 0)}
                  </strong>
                </div>
                <div className="kv-row">
                  <span>Unit Price</span>
                  <strong className="tabular-nums">
                    {holding.unitPriceNote}
                  </strong>
                </div>
                <div className="kv-row">
                  <span>Purchase Date</span>
                  <strong>{holding.purchaseDateLabel}</strong>
                </div>
                <div className="kv-row">
                  <span>Expected Maturity</span>
                  <strong>{holding.expectedMaturityDateLabel}</strong>
                </div>
                {holding.landUnitsUsed ? (
                  <div className="kv-row">
                    <span>Land Units Used</span>
                    <strong className="tabular-nums">
                      {holding.landUnitsUsed} LU
                    </strong>
                  </div>
                ) : null}
                <div className="kv-row">
                  <span>Risk Level</span>
                  <strong>{holding.riskLevel}</strong>
                </div>
              </div>
            </div>

            {holding.totalPayoutsKobo !== undefined ? (
              <Link to="/returns" className="notice-link-card">
                <div className="notice-link-body">
                  <strong>
                    Yearly Returns · {formatNairaWhole(holding.totalPayoutsKobo)}{' '}
                    paid
                  </strong>
                  <span>View all recurring harvest payouts</span>
                </div>
                <ArrowRight size={16} />
              </Link>
            ) : null}

            <div className="grace-note-banner card-inline-header">
              <Info size={16} />
              <span>{holding.careNotice}</span>
            </div>
          </div>

          <aside className="detail-side-col">
            <div className="surface-card sticky-side-card">
              <h3 className="card-title">Manage Holding</h3>
              <div className="progress-track-light">
                <div
                  className="progress-fill-green"
                  style={{
                    width: `${Math.min(100, Math.max(0, holding.maturityProgress))}%`,
                  }}
                />
              </div>
              <p className="small-muted-copy">{holding.maturityLabel}</p>

              {isListed ? (
                <button
                  type="button"
                  disabled={isCancelling}
                  onClick={handleCancelListing}
                  className="primary-pill-btn full-width-btn"
                >
                  {isCancelling ? 'Cancelling...' : 'Cancel Open Listing'}
                </button>
              ) : isInFulfillment ? (
                <Link
                  to="/process/status/$id"
                  params={{ id: holding.id }}
                  className="primary-pill-btn full-width-btn"
                >
                  Track Fulfillment
                </Link>
              ) : isClosed ? (
                <div className="secondary-pill-btn full-width-btn">
                  {rawHolding.status === HoldingStatus.SOLD
                    ? 'Holding Sold'
                    : 'Delivered'}
                </div>
              ) : (
                <div className="section-stack">
                  {isReady ? (
                    <Link
                      to="/process/$id"
                      params={{ id: holding.id }}
                      className="secondary-pill-btn full-width-btn"
                    >
                      Process Before Selling
                    </Link>
                  ) : null}
                  <Link
                    to="/sell/$id"
                    params={{ id: holding.id }}
                    className="primary-pill-btn full-width-btn"
                  >
                    {isReady ? 'Sell or Fulfill' : 'Sell'}
                  </Link>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
