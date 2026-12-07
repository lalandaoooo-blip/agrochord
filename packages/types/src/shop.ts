import type { KoboAmount } from './money';

export type ShopCategory = 'All' | 'Eggs' | 'Meat' | 'Grains' | 'Oils';

export type ShopProductCategory = Exclude<ShopCategory, 'All'>;

export type ShopListingSource =
  | 'Verified farmer'
  | 'Processed by Agrochord'
  | 'Investor listing';

export type ShopListingOriginTab = 'harvest' | 'processed' | 'other';

export type ShopDeliveryOption = 'standard' | 'express';

export type ShopPaymentMethod = 'wallet' | 'card_transfer';

export type SellerDeliveryMode = 'agrochord' | 'pickup';

export interface ShopSellerProfile {
  id: string;
  name: string;
  location: string;
  farmName: string;
  verifiedLabel: string;
  rating: string;
  activeProduceCount: number;
  phoneDisplay: string;
  avatarImageKey: string;
}

export interface ShopTraceability {
  harvestedLabel: string;
  packedLabel: string;
  batchId: string;
}

export interface ShopProduct {
  id: string;
  name: string;
  packLabel: string;
  category: ShopProductCategory;
  priceKobo: KoboAmount;
  sourceLabel: ShopListingSource;
  stockCount: number;
  imageKey: string;
  galleryImageKeys: string[];
  seller: ShopSellerProfile;
  traceability: ShopTraceability;
  isUserListing?: boolean;
}

export interface ShopCartItem {
  productId: string;
  quantity: number;
}

export interface ShopDeliveryAddress {
  street: string;
  region: string;
}

export interface ShopOrderItem {
  productId: string;
  name: string;
  packLabel: string;
  quantity: number;
  unitPriceKobo: KoboAmount;
  imageKey: string;
}

export type ShopOrderStageState = 'completed' | 'current' | 'upcoming';

export interface ShopOrderStage {
  key: 'placed' | 'packed' | 'transit' | 'delivered';
  title: string;
  subtitle: string;
  state: ShopOrderStageState;
}

export interface ShopOrder {
  id: string;
  referenceCode: string;
  items: ShopOrderItem[];
  subtotalKobo: KoboAmount;
  deliveryFeeKobo: KoboAmount;
  totalKobo: KoboAmount;
  deliveryOption: ShopDeliveryOption;
  paymentMethod: ShopPaymentMethod;
  paymentMethodLabel: string;
  transactionDateLabel: string;
  arrivalBannerLabel: string;
  deliveryAddress: ShopDeliveryAddress;
  seller: ShopSellerProfile;
  stages: ShopOrderStage[];
}

export interface SellerListing {
  id: string;
  productId: string;
  name: string;
  packLabel: string;
  category: ShopProductCategory;
  originTab: ShopListingOriginTab;
  quantityAvailable: number;
  priceKobo: KoboAmount;
  imageKeys: string[];
  deliveryMode: SellerDeliveryMode;
  status: 'active' | 'sold_out';
  ordersWaiting: number;
  createdAtLabel: string;
}
