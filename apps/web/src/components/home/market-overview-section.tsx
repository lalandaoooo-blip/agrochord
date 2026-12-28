import type { CatalogAssetItem } from '@agrochord/types';
import { Link } from '@tanstack/react-router';
import { ArrowRight, BarChart2 } from 'lucide-react';
import { SparklineChart } from '~/components/shared/sparkline-chart';
import { resolveWebAssetImageUrl } from '~/utils/asset-images';
import { formatNairaWhole } from '~/utils/home-mappers';

interface MarketOverviewSectionProps {
  assets: readonly CatalogAssetItem[];
  isLoading: boolean;
}

export function MarketOverviewSection({
  assets,
  isLoading,
}: MarketOverviewSectionProps) {
  const displayAssets = assets.slice(0, 4);

  return (
    <section aria-labelledby="market-overview-heading">
      <div className="section-header-row">
        <div className="section-title-group">
          <BarChart2 size={18} strokeWidth={2.4} />
          <h2 id="market-overview-heading" className="section-heading">
            Market Overview
          </h2>
        </div>

        <Link to="/markets" className="section-link">
          <span>View All</span>
          <ArrowRight size={14} strokeWidth={2.4} />
        </Link>
      </div>

      {isLoading && displayAssets.length === 0 ? (
        <div className="empty-portfolio-card">
          <p className="empty-portfolio-copy">Loading live market prices...</p>
        </div>
      ) : (
        <div className="market-overview-grid">
          {displayAssets.map((asset) => {
            const changePercent = Number(
              (asset.changePercentBps / 100).toFixed(2),
            );
            const hasTrend = changePercent !== 0;
            const isPositive = changePercent > 0;
            const trendStrokeColor = isPositive ? '#278052' : '#D65C55';

            return (
              <Link
                key={asset.id}
                to="/asset/$slug"
                params={{ slug: asset.slug }}
                className="market-asset-card"
              >
                <img
                  src={resolveWebAssetImageUrl(asset.imageKey, asset.category)}
                  alt={asset.name}
                  className="market-asset-thumb"
                />
                <div className="market-asset-info">
                  <span className="market-asset-name">{asset.name}</span>
                  <span className="market-asset-price tabular-nums">
                    {formatNairaWhole(asset.unitPriceKobo)}
                  </span>
                  {hasTrend ? (
                    <div className="market-asset-trend-row tabular-nums">
                      <span
                        className={
                          isPositive ? 'trend-positive' : 'trend-negative'
                        }
                      >
                        {isPositive
                          ? `▲ +${changePercent.toFixed(1)}%`
                          : `▼ ${changePercent.toFixed(1)}%`}
                      </span>
                      {asset.sparklinePoints.length >= 2 ? (
                        <SparklineChart
                          points={asset.sparklinePoints}
                          width={42}
                          height={16}
                          strokeColor={trendStrokeColor}
                          strokeWidth={1.8}
                        />
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
