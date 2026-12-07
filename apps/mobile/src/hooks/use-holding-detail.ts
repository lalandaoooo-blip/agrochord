import type { HoldingPerformanceTimeframe } from '@agrochord/types';
import { useMemo, useState } from 'react';
import { MOCK_PORTFOLIO_HOLDINGS } from '@/data/mock-portfolio';

export const HOLDING_PERFORMANCE_TIMEFRAMES: readonly HoldingPerformanceTimeframe[] =
  ['1M', '3M', '6M', '1Y', 'All'];

export function useHoldingDetail(holdingId?: string) {
  const [selectedTimeframe, setSelectedTimeframe] =
    useState<HoldingPerformanceTimeframe>('1M');

  const holding = useMemo(() => {
    const matched = MOCK_PORTFOLIO_HOLDINGS.find(
      (entry) => entry.id === holdingId,
    );
    return matched ?? MOCK_PORTFOLIO_HOLDINGS[0]!;
  }, [holdingId]);

  const activePerformance = holding.performanceByTimeframe[selectedTimeframe];

  return {
    holding,
    selectedTimeframe,
    setSelectedTimeframe,
    activePerformance,
  };
}
