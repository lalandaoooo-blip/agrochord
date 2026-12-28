import type { AssetChartTimeframe, AssetDetailTab } from '@agrochord/types';
import { useQuery } from '@tanstack/react-query';
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router';
import {
  ArrowLeft,
  ArrowRight,
  BarChart2,
  Bell,
  Calendar,
  MapPin,
  ShieldCheck,
  Sprout,
  Trees,
} from 'lucide-react';
import { useState } from 'react';
import { PriceCompositionDonut } from '~/components/shared/price-composition-donut';
import { SparklineChart } from '~/components/shared/sparkline-chart';
import { AppShell } from '~/components/shell/app-shell';
import {
  agrochordWebApiClient,
  fetchWebAuthSession,
} from '~/services/api-client';
import { WEB_QUERY_KEYS } from '~/services/query-keys';
import { resolveWebAssetImageUrl } from '~/utils/asset-images';
import { formatNairaWhole } from '~/utils/home-mappers';
import { mapCatalogAssetDetailToUi } from '~/utils/web-mappers';

const CHART_TIMEFRAMES: readonly AssetChartTimeframe[] = [
  '1D',
  '1W',
  '1M',
  '3M',
  '1Y',
  'All',
];

export const Route = createFileRoute('/asset/$slug')({
  component: AssetDetailPage,
});

function AssetDetailPage() {
  const { slug } = Route.useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<AssetDetailTab>('overview');
  const [selectedTimeframe, setSelectedTimeframe] =
    useState<AssetChartTimeframe>('1M');
  const [alertEnabled, setAlertEnabled] = useState(false);
  const [alertTargetNaira, setAlertTargetNaira] = useState('');

  const sessionQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.session,
    queryFn: fetchWebAuthSession,
    staleTime: 60_000,
  });

  const detailQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.assetDetail(slug),
    queryFn: () => agrochordWebApiClient.getAssetDetail(slug),
  });

  const isSignedIn = Boolean(sessionQuery.data?.user?.id);

  if (detailQuery.isLoading) {
    return (
      <AppShell pageTitle="Asset Details" session={sessionQuery.data}>
        <div className="page-container">
          <div className="empty-state-card">
            <p className="empty-state-copy">Loading asset details...</p>
          </div>
        </div>
      </AppShell>
    );
  }

  if (!detailQuery.data) {
    return (
      <AppShell pageTitle="Asset Not Found" session={sessionQuery.data}>
        <div className="page-container">
          <div className="empty-state-card">
            <h2 className="empty-state-title">Asset not found</h2>
            <p className="empty-state-copy">
              We could not load this asset from the catalog.
            </p>
            <Link to="/markets" className="primary-pill-btn">
              <ArrowLeft size={15} />
              <span>Back to Markets</span>
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  const asset = mapCatalogAssetDetailToUi(detailQuery.data);
  const isLandPlan = asset.category === 'Land';
  const isPlantation = asset.category === 'Plantations';
  const pageTitle = isLandPlan
    ? 'Land Details'
    : isPlantation
      ? 'Plantation Details'
      : 'Asset Details';

  const tabOptions: readonly { key: AssetDetailTab; label: string }[] =
    isLandPlan
      ? [
          { key: 'overview', label: 'Overview' },
          { key: 'audit', label: 'Audit Trail' },
        ]
      : [
          { key: 'overview', label: 'Overview' },
          { key: 'chart', label: 'Price Chart' },
          { key: 'audit', label: 'Audit Trail' },
        ];

  const resolvedTab: AssetDetailTab =
    isLandPlan && activeTab === 'chart' ? 'overview' : activeTab;

  const activeSeries = asset.seriesByTimeframe[selectedTimeframe];
  const hasTrend = activeSeries.changePercent !== 0;
  const isPositive = activeSeries.changePercent >= 0;
  const hasChartVariation =
    activeSeries.points.length >= 2 &&
    Math.max(...activeSeries.points) > Math.min(...activeSeries.points);
  const chartColor = isPositive ? '#278052' : '#D65C55';

  const handlePrimaryAction = async () => {
    if (!isSignedIn) {
      await navigate({
        to: '/login',
        search: { redirect: `/buy/${asset.id}` },
      });
      return;
    }
    await navigate({
      to: '/buy/$slug',
      params: { slug: asset.id },
    });
  };

  return (
    <AppShell pageTitle={pageTitle} session={sessionQuery.data}>
      <div className="page-container">
        <div className="back-link-row">
          <Link to="/markets" className="back-link">
            <ArrowLeft size={16} />
            <span>Back to Markets</span>
          </Link>
        </div>

        <div className="detail-layout-grid">
          <div className="detail-main-col">
            <div className="detail-hero-card">
              <div className="detail-hero-media">
                <img
                  src={resolveWebAssetImageUrl(
                    detailQuery.data.imageKey,
                    detailQuery.data.category,
                  )}
                  alt={asset.name}
                />
                <span
                  className={`risk-badge-pill ${asset.riskLevel === 'Medium Risk' ? 'risk-badge-medium' : asset.riskLevel === 'High Risk' ? 'risk-badge-high' : ''}`}
                >
                  <ShieldCheck size={14} />
                  <span>{asset.riskLevel}</span>
                </span>
              </div>

              <div className="detail-header-body">
                <div className="detail-title-price-row">
                  <div>
                    <h2 className="detail-title">{asset.name}</h2>
                    <p className="detail-tagline">{asset.tagline}</p>
                  </div>
                  <div className="detail-price-col tabular-nums">
                    <span className="detail-price">
                      {formatNairaWhole(asset.unitPriceKobo)}
                      {asset.priceSuffix ? (
                        <span className="price-suffix">
                          {asset.priceSuffix}
                        </span>
                      ) : null}
                    </span>
                    {isLandPlan ? (
                      <span className="trend-positive">
                        {detailQuery.data.requiredLandUnits ||
                          detailQuery.data.unitAreaSqm ||
                          ''}{' '}
                        {asset.cycleValue}
                      </span>
                    ) : isPlantation && asset.treesPerUnit !== undefined ? (
                      <span className="trend-positive">
                        {asset.treesPerUnit} Mature Trees
                      </span>
                    ) : hasTrend ? (
                      <span
                        className={
                          isPositive ? 'trend-positive' : 'trend-negative'
                        }
                      >
                        {isPositive
                          ? `▲ +${activeSeries.changePercent.toFixed(1)}%`
                          : `▼ ${activeSeries.changePercent.toFixed(1)}%`}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="metrics-strip-3">
                  <div className="metric-strip-cell">
                    <Calendar size={16} />
                    <strong>{asset.cycleValue}</strong>
                    <span>{asset.cycleLabel}</span>
                  </div>
                  <div className="metric-strip-cell">
                    <BarChart2 size={16} />
                    <strong>{asset.returnValue}</strong>
                    <span>{asset.returnLabel}</span>
                  </div>
                  <div className="metric-strip-cell">
                    <MapPin size={16} />
                    <strong>{asset.locationValue}</strong>
                    <span>{asset.locationLabel}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="segmented-tabs" role="tablist">
              {tabOptions.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={resolvedTab === tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`segmented-tab-btn ${resolvedTab === tab.key ? 'segmented-tab-btn-active' : ''}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {resolvedTab === 'overview' ? (
              <div className="section-stack">
                {!isLandPlan ? (
                  <div className="surface-card">
                    <div className="card-header-row">
                      <h3 className="card-title">Price Performance</h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab('chart')}
                        className="text-button-link"
                      >
                        See Details <ArrowRight size={13} />
                      </button>
                    </div>
                    <p className="detail-headline-price tabular-nums">
                      {formatNairaWhole(asset.unitPriceKobo)}
                    </p>
                    {hasTrend ? (
                      <span
                        className={
                          isPositive ? 'trend-positive' : 'trend-negative'
                        }
                      >
                        {isPositive
                          ? `▲ +${activeSeries.changePercent.toFixed(1)}% (${formatNairaWhole(activeSeries.changeAmountKobo)})`
                          : `▼ ${activeSeries.changePercent.toFixed(1)}% (-${formatNairaWhole(Math.abs(activeSeries.changeAmountKobo))})`}
                      </span>
                    ) : null}

                    {hasChartVariation ? (
                      <div className="detail-chart-wrap">
                        <SparklineChart
                          points={activeSeries.points}
                          width={520}
                          height={120}
                          strokeColor={chartColor}
                          strokeWidth={2.5}
                          showAreaFill
                          showEndDot
                        />
                      </div>
                    ) : null}

                    <div className="chip-strip">
                      {CHART_TIMEFRAMES.map((timeframe) => (
                        <button
                          key={timeframe}
                          type="button"
                          onClick={() => setSelectedTimeframe(timeframe)}
                          className={`filter-chip ${selectedTimeframe === timeframe ? 'filter-chip-active' : ''}`}
                        >
                          {timeframe}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                {asset.category === 'Crops' &&
                asset.requiredLandUnits !== undefined ? (
                  <Link to="/land" className="notice-link-card">
                    <Sprout size={20} />
                    <div className="notice-link-body">
                      <strong>Needs {asset.requiredLandUnits} LU per unit</strong>
                      <span>
                        {(asset.userTotalLandUnits ?? 0) === 0
                          ? 'No land yet · Buy Land'
                          : `${asset.userFreeLandUnits ?? 0} of ${asset.userTotalLandUnits} LU free · Manage Land`}
                      </span>
                    </div>
                    <ArrowRight size={16} />
                  </Link>
                ) : null}

                {isPlantation ? (
                  <div className="surface-card">
                    <div className="card-inline-header">
                      <Trees size={18} />
                      <h3 className="card-title">
                        Established Plantation Lease
                      </h3>
                    </div>
                    <p className="muted-copy">
                      Each unit leases {asset.treesPerUnit ?? 5} mature trees (
                      {asset.unitAreaSqm ?? 350} sqm) for 1 to 3 years. No land
                      plan required.
                    </p>
                    <div className="kv-list">
                      <div className="kv-row">
                        <span>Yearly payout</span>
                        <strong>After each harvest is sold</strong>
                      </div>
                      <div className="kv-row">
                        <span>Land use</span>
                        <strong>Included (No Land Plan needed)</strong>
                      </div>
                      <div className="kv-row">
                        <span>Insurance</span>
                        <strong>5%, included in lease price</strong>
                      </div>
                      <div className="kv-row">
                        <span>Early exit</span>
                        <strong>
                          {asset.earlyExitPolicy ??
                            'Resell remaining lease to other investors'}
                        </strong>
                      </div>
                    </div>
                  </div>
                ) : null}

                {isLandPlan ? (
                  <div className="surface-card">
                    <h3 className="card-title">Land Capacity & Crop Mixing</h3>
                    <p className="muted-copy">
                      Each crop unit consumes Land Units (LU) on your active
                      land. Mix different seasonal crops anytime within your
                      capacity.
                    </p>
                    {asset.plantableExamples &&
                    asset.plantableExamples.length > 0 ? (
                      <div className="chip-strip">
                        {asset.plantableExamples.map((example) => (
                          <span key={example} className="tag-pill">
                            {example}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <div className="surface-card">
                    <h3 className="card-title">Price Composition</h3>
                    <div className="composition-grid">
                      <PriceCompositionDonut
                        items={asset.priceComposition}
                        size={96}
                        strokeWidth={13}
                      />
                      <div className="composition-legend">
                        {asset.priceComposition.map((source) => (
                          <div key={source.id} className="legend-item-row">
                            <span className={`legend-dot legend-dot-${source.tone}`} />
                            <span className="legend-label">{source.label}</span>
                            <strong className="tabular-nums">
                              {source.percentage}%
                            </strong>
                          </div>
                        ))}
                      </div>
                    </div>
                    <p className="small-muted-copy">
                      Updated {asset.priceUpdatedDate} · {asset.priceUpdatedTime}
                    </p>
                  </div>
                )}
              </div>
            ) : null}

            {resolvedTab === 'chart' ? (
              <div className="section-stack">
                <div className="surface-card">
                  <h3 className="card-title">Price History ({selectedTimeframe})</h3>
                  <div className="metrics-strip-3">
                    <div className="metric-strip-cell">
                      <strong className="tabular-nums">
                        {formatNairaWhole(activeSeries.highKobo)}
                      </strong>
                      <span>High</span>
                    </div>
                    <div className="metric-strip-cell">
                      <strong className="tabular-nums">
                        {formatNairaWhole(activeSeries.lowKobo)}
                      </strong>
                      <span>Low</span>
                    </div>
                    <div className="metric-strip-cell">
                      <strong className="tabular-nums">
                        {hasTrend
                          ? `${isPositive ? '+' : ''}${activeSeries.changePercent.toFixed(1)}%`
                          : '0.0%'}
                      </strong>
                      <span>Change</span>
                    </div>
                  </div>
                  {hasChartVariation ? (
                    <div className="detail-chart-wrap">
                      <SparklineChart
                        points={activeSeries.points}
                        width={520}
                        height={150}
                        strokeColor={chartColor}
                        strokeWidth={2.6}
                        showAreaFill
                        showEndDot
                      />
                    </div>
                  ) : (
                    <p className="muted-copy">
                      Price has been steady during this period.
                    </p>
                  )}
                </div>

                <div className="surface-card">
                  <div className="card-header-row">
                    <div className="card-inline-header">
                      <Bell size={18} />
                      <h3 className="card-title">Price Alert</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAlertEnabled((current) => !current)}
                      className={`toggle-pill-btn ${alertEnabled ? 'toggle-pill-btn-on' : ''}`}
                    >
                      {alertEnabled ? 'On' : 'Off'}
                    </button>
                  </div>
                  <div className="form-field">
                    <label htmlFor="alert-target" className="form-label">
                      Target price (₦)
                    </label>
                    <input
                      id="alert-target"
                      type="number"
                      min="0"
                      value={alertTargetNaira}
                      onChange={(changeEvent) =>
                        setAlertTargetNaira(changeEvent.target.value)
                      }
                      placeholder={String(Math.round(asset.unitPriceKobo / 100))}
                      className="standalone-input"
                    />
                  </div>
                </div>
              </div>
            ) : null}

            {resolvedTab === 'audit' ? (
              <div className="surface-card">
                <h3 className="card-title">Price Audit Trail</h3>
                {asset.auditTrail.length === 0 ? (
                  <p className="muted-copy">
                    No price adjustments recorded yet.
                  </p>
                ) : (
                  <div className="audit-list">
                    {asset.auditTrail.map((entry) => (
                      <div key={entry.id} className="audit-row">
                        <div>
                          <strong>{entry.reason}</strong>
                          <p className="small-muted-copy">
                            {entry.timestampLabel}
                          </p>
                        </div>
                        <div className="audit-prices tabular-nums">
                          <span className="small-muted-copy">
                            {formatNairaWhole(entry.previousPriceKobo)} →
                          </span>
                          <strong>
                            {formatNairaWhole(entry.updatedPriceKobo)}
                          </strong>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : null}
          </div>

          <aside className="detail-side-col">
            <div className="surface-card sticky-side-card">
              <span className="tag-pill">{asset.priceUpdateBadge}</span>
              <h3 className="card-title">{asset.name}</h3>
              <p className="detail-headline-price tabular-nums">
                {formatNairaWhole(asset.unitPriceKobo)}
                {asset.priceSuffix ? (
                  <span className="price-suffix">{asset.priceSuffix}</span>
                ) : null}
              </p>
              <div className="kv-list">
                <div className="kv-row">
                  <span>{asset.cycleLabel}</span>
                  <strong>{asset.cycleValue}</strong>
                </div>
                <div className="kv-row">
                  <span>{asset.returnLabel}</span>
                  <strong>{asset.returnValue}</strong>
                </div>
                <div className="kv-row">
                  <span>Risk Level</span>
                  <strong>{asset.riskLevel}</strong>
                </div>
              </div>

              <button
                type="button"
                onClick={handlePrimaryAction}
                className="primary-pill-btn full-width-btn"
              >
                <span>{asset.ctaLabel}</span>
                <ArrowRight size={16} strokeWidth={2.4} />
              </button>
            </div>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
