import type { KoboAmount } from './money';

export type MarketCategoryTab = 'All' | 'Livestock' | 'Crops' | 'Land';

export type MarketAssetCategory = Exclude<MarketCategoryTab, 'All'>;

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
}

export interface MarketsScreenData {
  marketCap: MarketCapSummary;
  assets: readonly MarketAssetRow[];
}
