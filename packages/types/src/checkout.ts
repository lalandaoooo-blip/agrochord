import type { MarketAssetCategory, MarketAssetImageKey } from './markets';
import type { KoboAmount } from './money';

export type CheckoutMethod = 'quantity' | 'amount' | 'subscription';

export type LandSubscriptionPeriodMonths = 1 | 6 | 12;

export interface LandSubscriptionOption {
  months: LandSubscriptionPeriodMonths;
  label: string;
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
