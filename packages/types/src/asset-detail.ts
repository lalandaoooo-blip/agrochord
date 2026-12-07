import type {
  MarketAssetCategory,
  MarketAssetImageKey,
  MarketAssetSubcategory,
} from './markets';
import type { KoboAmount } from './money';

export type AssetDetailTab = 'overview' | 'chart' | 'audit';

export type AssetChartTimeframe = '1D' | '1W' | '1M' | '3M' | '1Y' | 'All';

export type AssetRiskLevel = 'Low Risk' | 'Medium Risk' | 'High Risk';

export type PriceAlertDirection = 'above' | 'below';

export interface PriceSourceWeight {
  id: string;
  label: string;
  percentage: number;
  tone: 'forest' | 'success' | 'accent' | 'muted';
}

export interface PriceAuditEntry {
  id: string;
  timestampLabel: string;
  previousPriceKobo: KoboAmount;
  updatedPriceKobo: KoboAmount;
  reason: string;
}

export interface AssetTimeframeSeries {
  changePercent: number;
  changeAmountKobo: KoboAmount;
  highKobo: KoboAmount;
  lowKobo: KoboAmount;
  points: readonly number[];
}

export interface AssetDetailData {
  id: string;
  symbol: string;
  name: string;
  tagline: string;
  category: MarketAssetCategory;
  subcategory: MarketAssetSubcategory;
  imageKey: MarketAssetImageKey;
  riskLevel: AssetRiskLevel;
  unitPriceKobo: KoboAmount;
  priceSuffix?: string;
  cycleValue: string;
  cycleLabel: string;
  returnValue: string;
  returnLabel: string;
  locationValue: string;
  locationLabel: string;
  requiredLandUnits?: number;
  userFreeLandUnits?: number;
  userTotalLandUnits?: number;
  landAreaSqm?: number;
  landCapacityUnits?: number;
  treesPerUnit?: number;
  unitAreaSqm?: number;
  regionTag?: string;
  plantableExamples?: readonly string[];
  earlyExitPolicy?: string;
  priceUpdatedDate: string;
  priceUpdatedTime: string;
  priceUpdateBadge: string;
  priceComposition: readonly PriceSourceWeight[];
  seriesByTimeframe: Record<AssetChartTimeframe, AssetTimeframeSeries>;
  auditTrail: readonly PriceAuditEntry[];
  ctaLabel: string;
}
