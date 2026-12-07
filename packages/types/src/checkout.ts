import type { MarketAssetCategory, MarketAssetImageKey } from './markets';
import type { KoboAmount } from './money';

export type CheckoutMethod =
  | 'quantity'
  | 'amount'
  | 'subscription'
  | 'plantation_lease';

export type LandSubscriptionPeriodMonths = 1 | 6 | 12;

export interface LandSubscriptionOption {
  months: LandSubscriptionPeriodMonths;
  label: string;
}

export type PlantationLeasePeriodYears = 1 | 2 | 3;

export interface PlantationLeaseOption {
  years: PlantationLeasePeriodYears;
  label: string;
}

export interface PlantationLeasePerk {
  id: string;
  iconKey: 'trees' | 'yield' | 'renewal';
  title: string;
  subtitle: string;
}

export type CostBreakdownIconKey =
  | 'asset'
  | 'feed'
  | 'veterinary'
  | 'management'
  | 'operations'
  | 'insurance'
  | 'platform';

export interface CostBreakdownLine {
  id: string;
  label: string;
  amountKobo: KoboAmount;
  iconKey: CostBreakdownIconKey;
}

export type BuyMetricIconKey =
  | 'price'
  | 'growth'
  | 'maturity'
  | 'area'
  | 'capacity';

export interface BuyMetricItem {
  id: string;
  iconKey: BuyMetricIconKey;
  value: string;
  label: string;
}

export interface LandPlanPerk {
  id: string;
  iconKey: 'capacity' | 'crops' | 'renewal';
  title: string;
  subtitle: string;
}

export interface OrderReceipt {
  orderId: string;
  assetId: string;
  assetName: string;
  category: MarketAssetCategory;
  imageKey: MarketAssetImageKey;
  badgeLabel: string;
  totalPaidKobo: KoboAmount;
  dateTimeLabel: string;
  paymentMethodLabel: string;
  headline: string;
  confirmationMessage: string;
}

export type SellMethod = 'market' | 'custom' | 'bulk' | 'process' | 'deliver';

export type DeliveryTier = 'standard' | 'express';

export interface ProcessingProductOption {
  id: string;
  name: string;
  subtitle: string;
  flatFeeKobo: KoboAmount;
  turnaroundLabel: string;
}
