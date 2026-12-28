import type { PortfolioSnapshot, PortfolioTimeframe } from '@agrochord/types';
import { ArrowDown, ArrowUp, ChevronDown, Eye, EyeOff } from 'lucide-react';
import { SparklineChart } from '~/components/shared/sparkline-chart';
import { formatNairaWhole } from '~/utils/home-mappers';

interface PortfolioValueCardProps {
  snapshot: PortfolioSnapshot;
  selectedTimeframe: PortfolioTimeframe;
  isBalanceHidden: boolean;
  onToggleBalance: () => void;
  onCycleTimeframe: () => void;
}

const POSITIVE_TREND_COLOR = '#35C96B';
const NEGATIVE_TREND_COLOR = '#F87171';

export function PortfolioValueCard({
  snapshot,
  selectedTimeframe,
  isBalanceHidden,
  onToggleBalance,
  onCycleTimeframe,
}: PortfolioValueCardProps) {
  const formattedTotal = isBalanceHidden
    ? '••••••••'
    : formatNairaWhole(snapshot.totalValueKobo);
  const hasTrend =
    snapshot.changeAmountKobo !== 0 || snapshot.changePercent !== 0;
  const isPositive =
    snapshot.changeAmountKobo >= 0 && snapshot.changePercent >= 0;
  const trendColor = isPositive ? POSITIVE_TREND_COLOR : NEGATIVE_TREND_COLOR;
  const formattedGain = isBalanceHidden
    ? '(••••)'
    : `(${isPositive ? '+' : '-'}${formatNairaWhole(Math.abs(snapshot.changeAmountKobo))})`;
  const formattedPercent = `${isPositive ? '+' : ''}${snapshot.changePercent.toFixed(1)}%`;

  return (
    <div className="portfolio-value-card">
      <div className="portfolio-card-top">
        <button
          type="button"
          onClick={onToggleBalance}
          className="portfolio-label-btn"
          aria-label="Toggle portfolio balance visibility"
        >
          <span>Total Portfolio Value</span>
          {isBalanceHidden ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>

        <button
          type="button"
          onClick={onCycleTimeframe}
          className="timeframe-pill"
          aria-label="Switch portfolio timeframe"
        >
          <span>{selectedTimeframe}</span>
          <ChevronDown size={14} />
        </button>
      </div>

      <p className="portfolio-amount tabular-nums">{formattedTotal}</p>

      {hasTrend ? (
        <div className="portfolio-delta-row tabular-nums">
          {isPositive ? (
            <ArrowUp color={trendColor} size={14} strokeWidth={2.6} />
          ) : (
            <ArrowDown color={trendColor} size={14} strokeWidth={2.6} />
          )}
          <span
            className={
              isPositive ? 'portfolio-delta-positive' : 'portfolio-delta-negative'
            }
          >
            {formattedPercent}
          </span>
          <span className="portfolio-delta-amount">{formattedGain}</span>
        </div>
      ) : null}

      {hasTrend && snapshot.sparklinePoints.length >= 2 ? (
        <div className="portfolio-chart-overlay">
          <SparklineChart
            points={snapshot.sparklinePoints}
            width={122}
            height={54}
            strokeColor={trendColor}
            strokeWidth={2.5}
            showAreaFill
            showEndDot
          />
        </div>
      ) : null}
    </div>
  );
}
