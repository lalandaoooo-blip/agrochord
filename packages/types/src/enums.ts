export enum UserRole {
  INVESTOR = 'INVESTOR',
  B2B_BUYER = 'B2B_BUYER',
  ADMIN = 'ADMIN',
  FARM_OPS = 'FARM_OPS',
}

export enum KycStatus {
  UNVERIFIED = 'UNVERIFIED',
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
}

export enum FarmerVerificationStatus {
  NONE = 'NONE',
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
}

export enum AssetCategory {
  LIVESTOCK = 'LIVESTOCK',
  CROP = 'CROP',
  PLANTATION = 'PLANTATION',
  LAND = 'LAND',
}

export enum CatalogRiskLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
}

export enum WalletAccountType {
  USER = 'USER',
  SYSTEM = 'SYSTEM',
}

export enum LedgerTransactionKind {
  TOP_UP = 'TOP_UP',
  WITHDRAWAL = 'WITHDRAWAL',
  LAND_SUBSCRIPTION = 'LAND_SUBSCRIPTION',
  LAND_RENEWAL = 'LAND_RENEWAL',
  LAND_UPGRADE = 'LAND_UPGRADE',
  ASSET_PURCHASE = 'ASSET_PURCHASE',
  ASSET_SALE = 'ASSET_SALE',
  YIELD_PAYOUT = 'YIELD_PAYOUT',
  SHOP_ORDER = 'SHOP_ORDER',
  REFUND = 'REFUND',
  ADJUSTMENT = 'ADJUSTMENT',
}

export enum LedgerTransactionStatus {
  PENDING = 'PENDING',
  SUCCESSFUL = 'SUCCESSFUL',
  FAILED = 'FAILED',
  REVERSED = 'REVERSED',
}

export enum HoldingStatus {
  ACTIVE_GROWING = 'ACTIVE_GROWING',
  MATURED = 'MATURED',
  LISTED_FOR_SALE = 'LISTED_FOR_SALE',
  PROCESSING_REQUESTED = 'PROCESSING_REQUESTED',
  DELIVERY_REQUESTED = 'DELIVERY_REQUESTED',
  SOLD = 'SOLD',
  DELIVERED = 'DELIVERED',
}

export enum FulfillmentType {
  SELL = 'SELL',
  PROCESSING = 'PROCESSING',
  PHYSICAL_DELIVERY = 'PHYSICAL_DELIVERY',
}

export enum LedgerDirection {
  DEBIT = 'DEBIT',
  CREDIT = 'CREDIT',
}

export enum SubscriptionStatus {
  ACTIVE = 'ACTIVE',
  EXPIRED = 'EXPIRED',
  CANCELLED = 'CANCELLED',
}

export enum MarketListingStatus {
  OPEN = 'OPEN',
  PARTIALLY_FILLED = 'PARTIALLY_FILLED',
  FILLED = 'FILLED',
  CANCELLED = 'CANCELLED',
}

export enum MarketSellerType {
  USER = 'USER',
  AGROCHORD = 'AGROCHORD',
}

export enum FulfillmentOrderType {
  PROCESSING = 'PROCESSING',
  DELIVERY = 'DELIVERY',
}

export enum FulfillmentOrderStatus {
  REQUESTED = 'REQUESTED',
  IN_PROGRESS = 'IN_PROGRESS',
  READY = 'READY',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum DeliveryTierType {
  STANDARD = 'STANDARD',
  EXPRESS = 'EXPRESS',
}

export enum ShopCatalogCategory {
  EGGS = 'EGGS',
  MEAT = 'MEAT',
  GRAINS = 'GRAINS',
  OILS = 'OILS',
}

export enum ShopOriginType {
  HARVEST = 'HARVEST',
  PROCESSED = 'PROCESSED',
  OTHER = 'OTHER',
}

export enum ShopFulfillmentMode {
  AGROCHORD = 'AGROCHORD',
  PICKUP = 'PICKUP',
}

export enum ShopProductStatus {
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  SOLD_OUT = 'SOLD_OUT',
}

export enum ShopShippingTier {
  STANDARD = 'STANDARD',
  EXPRESS = 'EXPRESS',
}

export enum ShopCheckoutMethod {
  WALLET = 'WALLET',
  CARD_TRANSFER = 'CARD_TRANSFER',
}

export enum ShopOrderLifecycleStatus {
  PLACED = 'PLACED',
  PACKED = 'PACKED',
  IN_TRANSIT = 'IN_TRANSIT',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
}

