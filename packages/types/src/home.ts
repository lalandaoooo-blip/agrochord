import type { KoboAmount } from './money';

export type PortfolioTimeframe = '7D' | '30D' | '90D' | '1Y';

export type FeaturedAssetImageKey =
  | 'featured-cattle'
  | 'asset-layer-hens'
  | 'asset-farmland';

export type MarketOverviewImageKey =
  | 'asset-layer-hens'
  | 'asset-maize'
  | 'asset-farmland';

export type HoldingImageKey =
  | 'holding-cattle-herd'
  | 'asset-layer-hens'
  | 'asset-maize';

export interface PortfolioSnapshot {
  totalValueKobo: KoboAmount;
  changePercent: number;
  changeAmountKobo: KoboAmount;
  sparklinePoints: readonly number[];
}

export interface FeaturedSlide {
  id: string;
  badgeText: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  imageKey: FeaturedAssetImageKey;
  targetRoute: string;
}

export interface MarketOverviewItem {
  id: string;
  symbol: string;
  name: string;
  unitPriceKobo: KoboAmount;
  changePercent: number;
  imageKey: MarketOverviewImageKey;
  sparklinePoints: readonly number[];
}

export interface HoldingOverviewItem {
  id: string;
  title: string;
  quantity: number;
  changePercent: number;
  estimatedMaturityLabel: string;
  statusLabel: string;
  imageKey: HoldingImageKey;
}

export interface HomeDashboardData {
  unreadNotificationsCount: number;
  userDisplayName: string;
  snapshotsByTimeframe: Record<PortfolioTimeframe, PortfolioSnapshot>;
  featuredSlides: readonly FeaturedSlide[];
  marketOverview: readonly MarketOverviewItem[];
  holdings: readonly HoldingOverviewItem[];
}
