import type { HoldingItem } from '@agrochord/types';
import { Link } from '@tanstack/react-router';
import { ArrowRight, Briefcase, TrendingUp } from 'lucide-react';
import { resolveWebAssetImageUrl } from '~/utils/asset-images';
import { mapHoldingToWebHomePreview } from '~/utils/home-mappers';

interface HoldingsPreviewSectionProps {
  holdings: readonly HoldingItem[];
}

export function HoldingsPreviewSection({
  holdings,
}: HoldingsPreviewSectionProps) {
  return (
    <section aria-labelledby="holdings-preview-heading">
      <div className="section-header-row">
        <div className="section-title-group">
          <Briefcase size={18} strokeWidth={2.2} />
          <h2 id="holdings-preview-heading" className="section-heading">
            Your Holdings
          </h2>
        </div>

        <Link to="/portfolio" className="section-link">
          <span>View Portfolio</span>
          <ArrowRight size={14} strokeWidth={2.4} />
        </Link>
      </div>

      {holdings.length === 0 ? (
        <div className="empty-portfolio-card">
          <h3 className="empty-portfolio-title">
            Start growing your farm portfolio
          </h3>
          <p className="empty-portfolio-copy">
            You do not own any farm assets yet. Pick livestock, crops, or land
            to start earning returns.
          </p>
          <Link to="/markets" className="primary-pill-btn">
            <span>Explore Markets</span>
            <ArrowRight size={14} strokeWidth={2.4} />
          </Link>
        </div>
      ) : (
        <div className="holdings-list">
          {holdings.map((rawHolding) => {
            const holding = mapHoldingToWebHomePreview(rawHolding);
            return (
              <Link
                key={holding.id}
                to="/holding/$id"
                params={{ id: holding.id }}
                className="holding-preview-card"
              >
                <img
                  src={resolveWebAssetImageUrl(
                    holding.imageKey,
                    holding.category,
                  )}
                  alt={holding.title}
                  className="holding-preview-thumb"
                />
                <div className="holding-preview-body">
                  <div className="holding-preview-top">
                    <span className="holding-preview-title">
                      {holding.title}
                    </span>
                    <span className="holding-status-pill">
                      <TrendingUp size={12} strokeWidth={2.4} />
                      <span>{holding.statusLabel}</span>
                    </span>
                  </div>
                  <div className="holding-preview-meta tabular-nums">
                    {holding.changePercent !== 0 ? (
                      <>
                        <span
                          className={
                            holding.changePercent > 0
                              ? 'trend-positive'
                              : 'trend-negative'
                          }
                        >
                          {holding.changePercent > 0
                            ? `▲ +${holding.changePercent.toFixed(1)}%`
                            : `▼ ${holding.changePercent.toFixed(1)}%`}
                        </span>
                        <span>• {holding.estimatedMaturityLabel}</span>
                      </>
                    ) : (
                      <span>{holding.estimatedMaturityLabel}</span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
