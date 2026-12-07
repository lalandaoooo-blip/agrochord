import type { PortfolioSnapshot, PortfolioTimeframe } from './home';
import type { KoboAmount } from './money';

export type PortfolioFilter = 'All' | 'Growing' | 'Ready';

export type PortfolioHoldingStatus =
  | 'Growing'
  | 'Ready'
  | 'Minor Delay'
  | 'Loss Event'
  | 'Processing';

export type HoldingPerformanceTimeframe = '1M' | '3M' | '6M' | '1Y' | 'All';

export type HoldingRiskLevel = 'Low' | 'Medium' | 'High';

export type PortfolioHoldingImageKey =
  | 'holding-cattle-herd'
  | 'asset-maize'
  | 'asset-layer-hens'
  | 'asset-farmland'
  | 'asset-fish-farming';

export interface HoldingPerformanceSeries {
  changePercent: number;
  changeAmountKobo: KoboAmount;
  points: readonly number[];
}

export interface HoldingSummaryMetric {
  label: string;
  value: string;
}

export interface PortfolioHolding {
  id: string;
  assetId?: string;
  title: string;
  categoryLabel: string;
  subtitle: string;
  imageKey: PortfolioHoldingImageKey;
  status: PortfolioHoldingStatus;
  currentValueKobo: KoboAmount;
  originalPurchaseKobo?: KoboAmount;
  unitPriceNote?: string;
  changePercent: number;
  changeAmountKobo: KoboAmount;
  maturityProgress: number;
  maturityLabel: string;
  landUnitsUsed?: number;
  eggBalance?: number;
  layingRatePercent?: number;
  flockWeekCurrent?: number;
  flockWeekTotal?: number;
  totalPayoutsKobo?: KoboAmount;
  nextHarvestLabel?: string;
  leaseExpiresLabel?: string;
  delayNotice?: string;
  refundDueLabel?: string;
  metrics: readonly [
    HoldingSummaryMetric,
    HoldingSummaryMetric,
    HoldingSummaryMetric,
  ];
  purchaseDateLabel: string;
  expectedMaturityDateLabel: string;
  riskLevel: HoldingRiskLevel;
  careNotice: string;
  performanceByTimeframe: Record<
    HoldingPerformanceTimeframe,
    HoldingPerformanceSeries
  >;
}

export interface PortfolioScreenData {
  unreadNotificationsCount: number;
  snapshotsByTimeframe: Record<PortfolioTimeframe, PortfolioSnapshot>;
  holdings: readonly PortfolioHolding[];
}

export interface PlotCropAllocation {
  holdingId: string;
  cropName: string;
  landUnits: number;
}

export interface ActiveLandPlotSummary {
  planId: string;
  planName: string;
  areaSqm: number;
  totalLandUnits: number;
  usedLandUnits: number;
  renewalDateLabel: string;
  graceDays: number;
  cropsOnPlot: readonly PlotCropAllocation[];
}

export interface HarvestPayoutEntry {
  id: string;
  plantationName: string;
  yearLabel: string;
  harvestWeightKg: number;
  payoutKobo: KoboAmount;
}
