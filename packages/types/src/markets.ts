import type { KoboAmount } from './money';

export type MarketCategoryTab =
  | 'All'
  | 'Livestock'
  | 'Crops'
  | 'Plantations'
  | 'Land';

export type MarketAssetCategory = Exclude<MarketCategoryTab, 'All'>;

export type MarketAssetSubcategory =
  | 'Farm Livestock'
  | 'Poultry'
  | 'Aquaculture'
  | 'Micro-Livestock & Bees'
  | 'Grains & Legumes'
  | 'Roots, Tubers & Spices'
  | 'Vegetables & Fruits'
  | 'Fodder & Feed'
  | 'Perennial Trees'
  | 'Farmland Plots';

export type MarketSortOption =
  | 'featured'
  | 'price_asc'
  | 'price_desc'
  | 'change_desc';

export type MarketRiskLevel = 'Low Risk' | 'Medium Risk' | 'High Risk';

export type MarketAssetImageKey =
  | 'holding-cattle-herd'
  | 'asset-layer-hens'
  | 'asset-maize'
  | 'asset-farmland'
  | 'asset-fish-farming';

export interface MarketCapSummary {
  totalCapLabel: string;
  changePercent: number;
  timeframeLabel: string;
  barSeries: readonly number[];
}

export interface MarketAssetRow {
  id: string;
  symbol: string;
  name: string;
  category: MarketAssetCategory;
  subcategory: MarketAssetSubcategory;
  riskLevel: MarketRiskLevel;
  unitPriceKobo: KoboAmount;
  changePercent: number;
  imageKey: MarketAssetImageKey;
  sparklinePoints: readonly number[];
  timeframeCaption: string;
  subtitle?: string;
  priceSuffix?: string;
  landAreaSqm?: number;
  landCapacityUnits?: number;
  requiredLandUnits?: number;
  treesPerUnit?: number;
  unitAreaSqm?: number;
  isCoreLaunch?: boolean;
  regionTag?: string;
}

export interface MarketsScreenData {
  marketCap: MarketCapSummary;
  assets: readonly MarketAssetRow[];
}
