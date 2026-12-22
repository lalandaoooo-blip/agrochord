import type {
  HoldingDetail,
  HoldingPerformanceTimeframe,
  PortfolioHolding,
} from '@agrochord/types';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import {
  AGROCHORD_QUERY_KEYS,
  invalidateAgrochordQueries,
} from '@/hooks/use-live-queries';
import { agrochordApiClient } from '@/services/api-client';
import { mapHoldingToPortfolioHolding } from '@/utils/api-mappers';

export const HOLDING_PERFORMANCE_TIMEFRAMES: readonly HoldingPerformanceTimeframe[] =
  ['1M', '3M', '6M', '1Y', 'All'];

const EMPTY_PERFORMANCE_SERIES = {
  changePercent: 0,
  changeAmountKobo: 0,
  points: [0, 0],
};

const EMPTY_HOLDING: PortfolioHolding = {
  id: '',
  title: 'Loading holding...',
  categoryLabel: 'Investment',
  subtitle: 'Loading...',
  imageKey: 'holding-cattle-herd',
  status: 'Growing',
  currentValueKobo: 0,
  changePercent: 0,
  changeAmountKobo: 0,
  maturityProgress: 0,
  maturityLabel: 'Loading...',
  metrics: [
    { label: 'Quantity', value: '-' },
    { label: 'Cycle', value: '-' },
    { label: 'Yields', value: '₦0' },
  ],
  purchaseDateLabel: '-',
  expectedMaturityDateLabel: '-',
  riskLevel: 'Low',
  careNotice: 'Fetching holding details from server...',
  performanceByTimeframe: {
    '1M': EMPTY_PERFORMANCE_SERIES,
    '3M': EMPTY_PERFORMANCE_SERIES,
    '6M': EMPTY_PERFORMANCE_SERIES,
    '1Y': EMPTY_PERFORMANCE_SERIES,
    All: EMPTY_PERFORMANCE_SERIES,
  },
};

export function useHoldingDetail(holdingId?: string) {
  const queryClient = useQueryClient();
  const [selectedTimeframe, setSelectedTimeframe] =
    useState<HoldingPerformanceTimeframe>('1M');
  const [isCancellingListing, setIsCancellingListing] = useState(false);

  const detailQuery = useQuery<HoldingDetail>({
    queryKey: AGROCHORD_QUERY_KEYS.holdingDetail(holdingId ?? ''),
    queryFn: () => agrochordApiClient.getHoldingDetail(holdingId ?? ''),
    enabled: Boolean(holdingId),
  });

  const holding = useMemo(() => {
    if (!detailQuery.data) {
      return EMPTY_HOLDING;
    }
    return mapHoldingToPortfolioHolding(detailQuery.data);
  }, [detailQuery.data]);

  const activePerformance = holding.performanceByTimeframe[selectedTimeframe];

  const cancelOpenListing = async () => {
    if (!detailQuery.data || isCancellingListing) {
      return;
    }
    setIsCancellingListing(true);
    try {
      await agrochordApiClient.cancelHoldingListing(detailQuery.data.id);
      await invalidateAgrochordQueries(queryClient);
    } finally {
      setIsCancellingListing(false);
    }
  };

  return {
    holding,
    rawHolding: detailQuery.data ?? null,
    selectedTimeframe,
    setSelectedTimeframe,
    activePerformance,
    isLoading: detailQuery.isLoading,
    isCancellingListing,
    cancelOpenListing,
  };
}
