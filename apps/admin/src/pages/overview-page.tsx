import {
  AssetCategory,
  FulfillmentOrderStatus,
  UserRole,
  type AdminOverviewResponse,
} from '@agrochord/types';
import { TrendingUp } from 'lucide-react';
import { useAdminUiStore } from '~/stores/use-admin-ui-store';
import {
  formatNairaCompact,
  formatStatusLabel,
  getStatusBadgeVariant,
} from '~/utils/formatters';

const CATEGORY_COLORS: Readonly<Record<AssetCategory, string>> = {
  [AssetCategory.LIVESTOCK]: '#36A86C',
  [AssetCategory.CROP]: '#F2B932',
  [AssetCategory.PLANTATION]: '#2E7D5B',
  [AssetCategory.LAND]: '#788579',
};

const DONUT_CIRCUMFERENCE = 2 * Math.PI * 60;

interface OverviewPageProps {
  overview: AdminOverviewResponse | undefined;
  isLoading: boolean;
  userRole: UserRole;
  onAdvanceOrder: (orderId: string, nextStatus: FulfillmentOrderStatus) => void;
}

function getNextOrderStatus(
  current: FulfillmentOrderStatus,
): FulfillmentOrderStatus {
  if (current === FulfillmentOrderStatus.REQUESTED) {
    return FulfillmentOrderStatus.IN_PROGRESS;
  }
  if (current === FulfillmentOrderStatus.IN_PROGRESS) {
    return FulfillmentOrderStatus.READY;
  }
  return FulfillmentOrderStatus.COMPLETED;
}

export function OverviewPage({
  overview,
  isLoading,
  userRole,
  onAdvanceOrder,
}: OverviewPageProps) {
  const setActiveSection = useAdminUiStore((state) => state.setActiveSection);
  const isMainAdmin = userRole === UserRole.ADMIN;

  if (isLoading || !overview) {
    return (
      <div className="surface-card empty-state">Loading overview metrics...</div>
    );
  }

  const totalUnits = overview.categoryBreakdown.reduce(
    (sum, item) => sum + item.unitsCount,
    0,
  );

  let cumulativeOffset = 0;
  const donutSegments = overview.categoryBreakdown
    .filter((item) => item.sharePercent > 0)
    .map((item) => {
      const segmentLength = Math.max(
        4,
        (item.sharePercent / 100) * DONUT_CIRCUMFERENCE - 3,
      );
      const segment = {
        category: item.category,
        color: CATEGORY_COLORS[item.category],
        strokeDasharray: `${segmentLength} ${DONUT_CIRCUMFERENCE}`,
        strokeDashoffset: -cumulativeOffset,
      };
      cumulativeOffset += (item.sharePercent / 100) * DONUT_CIRCUMFERENCE;
      return segment;
    });

  const inflowPoints = overview.monthlyInflowSeries;
  const maxInflow = Math.max(
    ...inflowPoints.map((point) => point.amountKobo),
    1,
  );
  const lineCoordinates = inflowPoints.map((point, index) => {
    const xPos =
      inflowPoints.length > 1
        ? (index / (inflowPoints.length - 1)) * 320
        : 160;
    const yPos = 66 - (point.amountKobo / maxInflow) * 52;
    return { xPos, yPos, monthLabel: point.monthLabel };
  });
  const linePath = lineCoordinates
    .map((coord, index) =>
      `${index === 0 ? 'M' : 'L'}${coord.xPos.toFixed(1)},${coord.yPos.toFixed(1)}`,
    )
    .join(' ');
  const areaPath =
    lineCoordinates.length > 0
      ? `${linePath} L320,80 L0,80 Z`
      : '';
  const lastPoint = lineCoordinates[lineCoordinates.length - 1];

  return (
    <>
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Overview</h1>
          <p className="page-subtitle">
            Live platform metrics and farm operations queue
          </p>
        </div>
      </div>

      <section className="kpi-grid" aria-label="Key metrics">
        <article className="kpi-card">
          <span className="kpi-label">Total User Investments</span>
          <strong className="kpi-value tabular-nums">
            {formatNairaCompact(overview.totalAumKobo)}
          </strong>
          <span className="kpi-delta kpi-delta-positive tabular-nums">
            {overview.activeHoldingsCount} active holdings
          </span>
        </article>

        <article className="kpi-card">
          <span className="kpi-label">
            {isMainAdmin ? 'System Wallet' : 'Pending KYC'}
          </span>
          <strong className="kpi-value tabular-nums">
            {isMainAdmin
              ? formatNairaCompact(overview.systemWalletBalanceKobo ?? 0)
              : overview.pendingKycCount}
          </strong>
          <span className="kpi-delta">
            {isMainAdmin ? 'Agrochord treasury' : 'Awaiting admin review'}
          </span>
        </article>

        <article className="kpi-card">
          <span className="kpi-label">Active Users Holdings</span>
          <strong className="kpi-value tabular-nums">
            {overview.activeHoldingsCount.toLocaleString('en-NG')}
          </strong>
          <span className="kpi-delta">Across all users</span>
        </article>

        <article className="kpi-card">
          <span className="kpi-label">Pending Orders</span>
          <strong className="kpi-value tabular-nums">
            {overview.pendingFulfillmentCount}
          </strong>
          <span className="kpi-delta tabular-nums">
            {overview.pendingProcessingCount} processing ·{' '}
            {overview.pendingDeliveryCount} delivery
          </span>
        </article>
      </section>

      <section className="bento-grid" aria-label="Analytics overview">
        <article className="surface-card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Users Portfolio Breakdown</h2>
              <p className="card-subtitle">Active investments across all users</p>
            </div>
          </div>

          <div className="donut-layout">
            <div className="donut-container">
              <svg viewBox="0 0 160 160" width="152" height="152">
                <g transform="rotate(-90 80 80)">
                  <circle
                    cx="80"
                    cy="80"
                    r="60"
                    fill="none"
                    stroke="var(--bg-elevated)"
                    strokeWidth="20"
                  />
                  {donutSegments.map((segment) => (
                    <circle
                      key={segment.category}
                      cx="80"
                      cy="80"
                      r="60"
                      fill="none"
                      stroke={segment.color}
                      strokeWidth="20"
                      strokeDasharray={segment.strokeDasharray}
                      strokeDashoffset={segment.strokeDashoffset}
                    />
                  ))}
                </g>
              </svg>
              <div className="donut-center">
                <span className="donut-total tabular-nums">
                  {overview.totalAumKobo > 0 ? '100%' : '0%'}
                </span>
                <span className="donut-caption">Allocated</span>
              </div>
            </div>

            <div className="legend-grid">
              {overview.categoryBreakdown.map((item) => {
                const dotColor = CATEGORY_COLORS[item.category];
                return (
                  <div key={item.category} className="legend-item">
                    <div className="legend-label-row">
                      <span
                        className="legend-dot"
                        style={{ backgroundColor: dotColor }}
                      />
                      <span>{item.label}</span>
                    </div>
                    <div className="legend-value-row">
                      <strong className="legend-amount tabular-nums">
                        {formatNairaCompact(item.valueKobo)}
                      </strong>
                      <span
                        className="legend-share tabular-nums"
                        style={{ color: dotColor }}
                      >
                        {item.sharePercent}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </article>

        <div className="bento-stack">
          <article className="surface-card" style={{ padding: 16 }}>
            <div className="card-header" style={{ marginBottom: 8 }}>
              <div>
                <p className="kpi-label">Monthly Inflow</p>
                <strong className="kpi-value tabular-nums" style={{ fontSize: 20 }}>
                  {formatNairaCompact(overview.monthlyInflowKobo)}
                </strong>
              </div>
              <span className="rail-text-sub">
                {inflowPoints[0]?.monthLabel ?? ''} -{' '}
                {inflowPoints[inflowPoints.length - 1]?.monthLabel ?? ''}
              </span>
            </div>
            <svg
              viewBox="0 0 320 80"
              style={{ width: '100%', height: 76, display: 'block' }}
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="adminInflowArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#36A86C" stopOpacity="0.38" />
                  <stop offset="100%" stopColor="#36A86C" stopOpacity="0" />
                </linearGradient>
              </defs>
              {areaPath ? <path d={areaPath} fill="url(#adminInflowArea)" /> : null}
              {linePath ? (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#36A86C"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : null}
              {lastPoint ? (
                <circle
                  cx={lastPoint.xPos}
                  cy={lastPoint.yPos}
                  r="3.5"
                  fill="#F2B932"
                />
              ) : null}
            </svg>
          </article>

          <article className="quick-actions-card">
            <div>
              <h2 className="card-title">Quick Actions</h2>
              <p className="card-subtitle">
                Edit assets, adjust prices, or manage investor orders.
              </p>
            </div>
            <button
              type="button"
              className="btn-primary"
              style={{ width: '100%' }}
              onClick={() => setActiveSection('assets')}
            >
              <TrendingUp size={16} />
              <span>Manage Assets</span>
            </button>
            <div className="quick-actions-secondary-row">
              <button
                type="button"
                className="btn-secondary btn-on-dark"
                onClick={() => setActiveSection('orders')}
              >
                Open Orders
              </button>
              <button
                type="button"
                className="btn-secondary btn-on-dark"
                onClick={() =>
                  setActiveSection(isMainAdmin ? 'yields' : 'holdings')
                }
              >
                {isMainAdmin ? 'Credit Yield' : 'Holdings'}
              </button>
            </div>
          </article>
        </div>
      </section>

      <section className="surface-card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Pending Fulfillment Queue</h2>
            <p className="card-subtitle">
              Active processing and delivery requests needing action
            </p>
          </div>
          <button
            type="button"
            className="btn-link"
            onClick={() => setActiveSection('orders')}
          >
            View all {overview.pendingFulfillmentCount}
          </button>
        </div>

        {overview.pendingQueue.length === 0 ? (
          <div className="empty-state">No pending fulfillment requests.</div>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Investor</th>
                  <th>Asset &amp; Units</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {overview.pendingQueue.slice(0, 6).map((order) => {
                  const variant = getStatusBadgeVariant(order.status);
                  const nextStatus = getNextOrderStatus(order.status);
                  return (
                    <tr key={order.id}>
                      <td>
                        <p className="table-primary-text">
                          {order.investorName}
                        </p>
                        <p className="table-sub-text tabular-nums">
                          {order.reference} · {order.investorLocation}
                        </p>
                      </td>
                      <td>
                        {order.assetName} · {order.quantity} units
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>
                        {formatStatusLabel(order.type)}
                      </td>
                      <td>
                        <span className={`badge badge-${variant}`}>
                          {formatStatusLabel(order.status)}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={() => onAdvanceOrder(order.id, nextStatus)}
                        >
                          {formatStatusLabel(nextStatus)}
                        </button>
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
