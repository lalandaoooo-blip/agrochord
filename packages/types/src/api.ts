import type {
  AssetCategory,
  CatalogRiskLevel,
  DeliveryTierType,
  FulfillmentOrderStatus,
  FulfillmentOrderType,
  HoldingStatus,
  KycStatus,
  LedgerDirection,
  LedgerTransactionKind,
  LedgerTransactionStatus,
  MarketListingStatus,
  MarketSellerType,
  ShopCatalogCategory,
  ShopCheckoutMethod,
  ShopFulfillmentMode,
  ShopOrderLifecycleStatus,
  ShopOriginType,
  ShopProductStatus,
  ShopShippingTier,
  SubscriptionStatus,
  UserRole,
} from './enums';
import type { KoboAmount } from './money';

export interface ApiSuccessResponse<TData> {
  success: true;
  data: TData;
  timestamp: string;
}

export interface ApiErrorResponse {
  success: false;
  statusCode: number;
  code: string;
  message: string;
  details?: Record<string, unknown> | string[];
  timestamp: string;
  path: string;
}

export interface HealthCheckResponse {
  status: 'ok' | 'degraded';
  service: string;
  version: string;
  timestamp: string;
  database: 'connected' | 'disconnected';
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
}

export interface PaginatedResponse<TItem> {
  items: TItem[];
  pagination: PaginationMeta;
}

export interface CurrentUserWalletSummary {
  id: string;
  currency: string;
  availableBalanceKobo: KoboAmount;
  lockedBalanceKobo: KoboAmount;
  totalBalanceKobo: KoboAmount;
}

export interface CurrentUserProfile {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  emailVerified: boolean;
  phoneNumber: string | null;
  image: string | null;
  role: UserRole;
  kycStatus: KycStatus;
  isActive: boolean;
  createdAt: string;
  wallet: CurrentUserWalletSummary;
}

export interface UpdateCurrentUserProfilePayload {
  fullName: string;
  phoneNumber?: string | null;
}

export interface DeleteCurrentUserAccountPayload {
  password: string;
}

export interface DeleteCurrentUserAccountResult {
  deactivated: boolean;
}

export interface WalletSummaryResponse {
  id: string;
  currency: string;
  availableBalanceKobo: KoboAmount;
  lockedBalanceKobo: KoboAmount;
  totalBalanceKobo: KoboAmount;
  transactionCount: number;
}

export interface WalletLedgerBreakdownItem {
  label: string;
  value: string;
  tone?: 'default' | 'error' | 'success';
}

export interface WalletLedgerTransactionItem {
  id: string;
  entryId: string;
  reference: string;
  kind: LedgerTransactionKind;
  status: LedgerTransactionStatus;
  direction: LedgerDirection;
  title: string;
  description: string;
  iconKind: string;
  assetLabel: string | null;
  amountKobo: KoboAmount;
  grossAmountKobo: KoboAmount;
  feeKobo: KoboAmount;
  netAmountKobo: KoboAmount;
  balanceAfterKobo: KoboAmount;
  breakdownRows: WalletLedgerBreakdownItem[];
  createdAt: string;
}

export interface WalletTransactionsQuery {
  direction?: LedgerDirection;
  status?: LedgerTransactionStatus;
  kind?: LedgerTransactionKind;
  search?: string;
  page?: number;
  limit?: number;
}

export interface NigerianBankOption {
  bankCode: string;
  bankName: string;
  shortCode: string;
  accentColor: string;
}

export interface SavedBankAccountItem {
  id: string;
  bankCode: string;
  bankName: string;
  shortCode: string;
  accentColor: string;
  maskedAccountNumber: string;
  accountHolderName: string;
  isDefault: boolean;
  createdAt: string;
}

export interface CreateBankAccountPayload {
  bankCode: string;
  accountNumber: string;
  accountHolderName: string;
}

export interface DevCreditWalletPayload {
  amountKobo: KoboAmount;
  reference?: string;
  description?: string;
}

export interface AssetPriceCompositionItem {
  id: string;
  label: string;
  percentage: number;
  tone: 'forest' | 'success' | 'accent' | 'muted';
}

export interface AssetPriceAuditItem {
  id: string;
  previousPriceKobo: KoboAmount;
  updatedPriceKobo: KoboAmount;
  reason: string;
  recordedAt: string;
}

export interface CatalogAssetItem {
  id: string;
  slug: string;
  symbol: string;
  name: string;
  category: AssetCategory;
  subcategory: string;
  riskLevel: CatalogRiskLevel;
  tagline: string;
  subtitle: string | null;
  imageUrl: string;
  imageKey: string;
  unitPriceKobo: KoboAmount;
  priceSuffix: string | null;
  changePercentBps: number;
  insuranceRateBps: number;
  requiredLandUnits: number;
  maturityDays: number;
  cycleValue: string;
  cycleLabel: string;
  returnValue: string;
  returnLabel: string;
  locationValue: string;
  locationLabel: string;
  regionTag: string | null;
  treesPerUnit: number | null;
  unitAreaSqm: number | null;
  supportsRecurringYield: boolean;
  availableUnits: number;
  userListedUnits: number;
  isInfiniteSupply: boolean;
  isCoreLaunch: boolean;
  sparklinePoints: number[];
  priceUpdatedAt: string;
}

export interface CatalogAssetDetail extends CatalogAssetItem {
  description: string;
  earlyExitPolicy: string | null;
  plantableExamples: string[];
  priceComposition: AssetPriceCompositionItem[];
  auditTrail: AssetPriceAuditItem[];
  userTotalLandUnits: number | null;
  userFreeLandUnits: number | null;
}

export interface MarketCapApiSummary {
  totalMarketCapKobo: KoboAmount;
  totalActiveAssets: number;
  coreLaunchCount: number;
  livestockCount: number;
  cropCount: number;
  plantationCount: number;
  landCount: number;
}

export interface AssetsListResponse extends PaginatedResponse<CatalogAssetItem> {
  summary: MarketCapApiSummary;
}

export type CatalogSortOption =
  | 'featured'
  | 'price_asc'
  | 'price_desc'
  | 'change_desc';

export interface AssetsListQuery {
  category?: AssetCategory;
  subcategory?: string;
  riskLevel?: CatalogRiskLevel;
  search?: string;
  coreOnly?: boolean;
  sort?: CatalogSortOption;
  page?: number;
  limit?: number;
}

export interface UpdateAssetPricePayload {
  unitPriceKobo: KoboAmount;
  reason: string;
}

export interface LandPlanItem {
  id: string;
  slug: string;
  name: string;
  areaSqm: number;
  description: string;
  sortOrder: number;
  totalCapacityUnits: number;
  priceKobo: KoboAmount;
  durationDays: number;
}

export interface AllocatedLandHoldingItem {
  holdingId: string;
  assetId: string;
  assetSlug: string;
  assetName: string;
  quantity: number;
  allocatedLandUnits: number;
  status: HoldingStatus;
}

export interface LandSubscriptionItem {
  id: string;
  status: SubscriptionStatus;
  totalCapacityUnits: number;
  usedCapacityUnits: number;
  freeCapacityUnits: number;
  autoRenew: boolean;
  startsAt: string;
  expiresAt: string;
  cancelledAt: string | null;
  createdAt: string;
  plan: LandPlanItem;
  allocatedHoldings: AllocatedLandHoldingItem[];
}

export interface MyLandSubscriptionsResponse {
  activeSubscription: LandSubscriptionItem | null;
  history: LandSubscriptionItem[];
}

export interface CreateLandSubscriptionPayload {
  landPlanSlug: string;
  autoRenew?: boolean;
  idempotencyKey?: string;
}

export interface ChangeLandPlanPayload {
  targetPlanSlug: string;
  idempotencyKey?: string;
}

export interface RenewLandSubscriptionPayload {
  idempotencyKey?: string;
}

export interface UpdateLandSubscriptionPayload {
  autoRenew: boolean;
}

export interface LandSubscriptionMutationResult {
  subscription: LandSubscriptionItem;
  transactionReference: string | null;
  chargedAmountKobo: KoboAmount;
}

export type SellHoldingChannel = 'MARKET' | 'BULK';

export interface PurchaseAssetPayload {
  assetId: string;
  quantity: number;
  leaseYears?: number;
  idempotencyKey?: string;
}

export interface HoldingsListQuery {
  status?: HoldingStatus;
  category?: AssetCategory;
  page?: number;
  limit?: number;
}

export interface SellHoldingPayload {
  channel: SellHoldingChannel;
  quantity?: number;
  idempotencyKey?: string;
}

export interface ProcessHoldingPayload {
  optionId: string;
  notes?: string;
  idempotencyKey?: string;
}

export interface DeliverHoldingPayload {
  deliveryTier: DeliveryTierType;
  recipientName: string;
  recipientPhone: string;
  deliveryAddress: string;
  deliveryState: string;
  notes?: string;
  idempotencyKey?: string;
}

export interface CreateYieldPayoutPayload {
  amountKobo: KoboAmount;
  cycleIndex?: number;
  description?: string;
  idempotencyKey?: string;
}

export interface MarketListingItem {
  id: string;
  holdingId: string;
  sellerUserId: string;
  assetId: string;
  assetSlug: string;
  assetName: string;
  originalQuantity: number;
  remainingQuantity: number;
  unitPriceKobo: KoboAmount;
  channel: SellHoldingChannel;
  status: MarketListingStatus;
  cancelledAt: string | null;
  filledAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MarketTradeItem {
  id: string;
  assetId: string;
  buyerHoldingId: string;
  buyerUserId: string;
  sellerType: MarketSellerType;
  sellerUserId: string | null;
  marketListingId: string | null;
  quantity: number;
  unitPriceKobo: KoboAmount;
  grossAmountKobo: KoboAmount;
  feeAmountKobo: KoboAmount;
  sellerNetAmountKobo: KoboAmount;
  reference: string;
  createdAt: string;
}

export interface FulfillmentTimelineStep {
  status: FulfillmentOrderStatus;
  label: string;
  description: string;
  completed: boolean;
  timestamp: string | null;
}

export interface FulfillmentOptionItem {
  id: string;
  title: string;
  description: string;
  feeKobo: KoboAmount;
  estimatedDays: number;
  availableCategories: AssetCategory[];
}

export interface FulfillmentOrderItem {
  id: string;
  holdingId: string;
  userId: string;
  type: FulfillmentOrderType;
  status: FulfillmentOrderStatus;
  optionId: string | null;
  optionLabel: string | null;
  deliveryTier: DeliveryTierType | null;
  recipientName: string | null;
  recipientPhone: string | null;
  deliveryAddress: string | null;
  deliveryState: string | null;
  feePaidKobo: KoboAmount;
  reference: string;
  notes: string | null;
  timeline: FulfillmentTimelineStep[];
  createdAt: string;
  updatedAt: string;
}

export interface YieldPayoutItem {
  id: string;
  holdingId: string;
  userId: string;
  assetId: string;
  assetName: string;
  assetSlug: string;
  amountKobo: KoboAmount;
  cycleIndex: number;
  reference: string;
  description: string | null;
  paidAt: string;
}

export interface HoldingItem {
  id: string;
  userId: string;
  assetId: string;
  landSubscriptionId: string | null;
  quantity: number;
  soldQuantity: number;
  remainingQuantity: number;
  allocatedLandUnits: number;
  leaseYears: number | null;
  unitPriceKobo: KoboAmount;
  currentValueKobo: KoboAmount;
  purchasePriceKobo: KoboAmount;
  insurancePaidKobo: KoboAmount;
  totalYieldEarnedKobo: KoboAmount;
  purchaseReference: string | null;
  status: HoldingStatus;
  maturityProgressPercent: number;
  purchasedAt: string;
  estimatedMaturityAt: string;
  maturedAt: string | null;
  createdAt: string;
  updatedAt: string;
  asset: CatalogAssetItem;
  activeListing: MarketListingItem | null;
  latestFulfillmentOrder: FulfillmentOrderItem | null;
}

export interface HoldingDetail extends HoldingItem {
  listings: MarketListingItem[];
  buyerTrades: MarketTradeItem[];
  fulfillmentOrders: FulfillmentOrderItem[];
  yieldPayouts: YieldPayoutItem[];
  availableProcessingOptions: FulfillmentOptionItem[];
}

export interface HoldingsSummary {
  totalHoldings: number;
  activeGrowingCount: number;
  maturedCount: number;
  listedCount: number;
  fulfillmentCount: number;
  completedCount: number;
  totalPortfolioValueKobo: KoboAmount;
  totalPrincipalKobo: KoboAmount;
  totalYieldEarnedKobo: KoboAmount;
}

export interface HoldingsListResponse extends PaginatedResponse<HoldingItem> {
  summary: HoldingsSummary;
}

export interface PurchaseHoldingResult {
  holding: HoldingItem;
  trades: MarketTradeItem[];
  transactionReference: string;
  principalKobo: KoboAmount;
  insurancePaidKobo: KoboAmount;
  totalChargedKobo: KoboAmount;
  walletAvailableBalanceKobo: KoboAmount;
}

export interface SellHoldingResult {
  holding: HoldingItem;
  listing: MarketListingItem;
  estimatedNetProceedsKobo: KoboAmount;
  platformFeeRateBps: number;
}

export interface CancelListingResult {
  holding: HoldingItem;
  listing: MarketListingItem;
}

export interface FulfillmentMutationResult {
  holding: HoldingItem;
  order: FulfillmentOrderItem;
  transactionReference: string;
  walletAvailableBalanceKobo: KoboAmount;
}

export interface CreateYieldPayoutResult {
  yieldPayout: YieldPayoutItem;
  transactionReference: string;
  walletAvailableBalanceKobo: KoboAmount;
}

export interface ReturnsSummary {
  totalYieldEarnedKobo: KoboAmount;
  payoutCount: number;
  recurringHoldingsCount: number;
}

export interface ReturnsListResponse extends PaginatedResponse<YieldPayoutItem> {
  summary: ReturnsSummary;
}

export interface DashboardHoldingHighlight {
  holdingId: string;
  assetId: string;
  assetName: string;
  assetCategory: AssetCategory;
  quantity: number;
  remainingQuantity: number;
  currentValueKobo: KoboAmount;
  status: HoldingStatus;
  maturityProgressPercent: number;
  estimatedMaturityAt: string;
}

export interface DashboardSummaryResponse {
  walletAvailableBalanceKobo: KoboAmount;
  walletLockedBalanceKobo: KoboAmount;
  portfolioValueKobo: KoboAmount;
  totalPrincipalKobo: KoboAmount;
  totalYieldEarnedKobo: KoboAmount;
  unrealizedGainKobo: KoboAmount;
  activeHoldingsCount: number;
  maturedHoldingsCount: number;
  listedHoldingsCount: number;
  activeLandSubscription: LandSubscriptionItem | null;
  recentHoldings: DashboardHoldingHighlight[];
  recentTransactions: WalletLedgerTransactionItem[];
  recentYieldPayouts: YieldPayoutItem[];
}

export interface ShopProductSellerSummary {
  userId: string | null;
  name: string;
  location: string;
  farmName: string;
  verifiedLabel: string;
  rating: string;
  phoneDisplay: string;
  avatarImageKey: string;
}

export interface ShopProductTraceability {
  harvestedLabel: string;
  packedLabel: string;
  batchId: string;
}

export interface ShopCatalogProductItem {
  id: string;
  slug: string;
  sellerUserId: string | null;
  holdingId: string | null;
  name: string;
  packLabel: string;
  category: ShopCatalogCategory;
  origin: ShopOriginType;
  sourceLabel: string;
  priceKobo: KoboAmount;
  stockCount: number;
  deliveryMode: ShopFulfillmentMode;
  status: ShopProductStatus;
  imageKey: string;
  galleryImageKeys: string[];
  isUserListing: boolean;
  seller: ShopProductSellerSummary;
  traceability: ShopProductTraceability;
  createdAt: string;
  updatedAt: string;
}

export type ShopProductsSortOption =
  | 'featured'
  | 'price_asc'
  | 'price_desc'
  | 'newest';

export interface ShopProductsListQuery {
  category?: ShopCatalogCategory;
  origin?: ShopOriginType;
  sellerUserId?: string;
  search?: string;
  includeSoldOut?: boolean;
  sort?: ShopProductsSortOption;
  page?: number;
  limit?: number;
}

export interface ShopProductsListResponse
  extends PaginatedResponse<ShopCatalogProductItem> {}

export interface CreateShopListingPayload {
  name: string;
  packLabel: string;
  category: ShopCatalogCategory;
  origin?: ShopOriginType;
  priceKobo: KoboAmount;
  stockCount: number;
  deliveryMode?: ShopFulfillmentMode;
  imageKeys?: string[];
  holdingId?: string;
  farmName?: string;
  location?: string;
}

export interface UpdateShopListingPayload {
  name?: string;
  packLabel?: string;
  priceKobo?: KoboAmount;
  stockCount?: number;
  deliveryMode?: ShopFulfillmentMode;
  status?: ShopProductStatus;
}

export interface SellerShopListingItem extends ShopCatalogProductItem {
  ordersWaiting: number;
}

export interface CreateShopOrderItemPayload {
  productId: string;
  quantity: number;
}

export interface CreateShopOrderPayload {
  items: CreateShopOrderItemPayload[];
  deliveryOption: ShopShippingTier;
  paymentMethod?: ShopCheckoutMethod;
  deliveryStreet: string;
  deliveryRegion: string;
  recipientPhone?: string;
  notes?: string;
  idempotencyKey?: string;
}

export interface ShopOrderLineItem {
  id: string;
  productId: string;
  sellerUserId: string | null;
  productName: string;
  packLabel: string;
  imageKey: string;
  quantity: number;
  unitPriceKobo: KoboAmount;
  lineTotalKobo: KoboAmount;
  platformFeeKobo: KoboAmount;
  sellerNetKobo: KoboAmount;
}

export interface ShopOrderTrackingStage {
  status: ShopOrderLifecycleStatus;
  title: string;
  subtitle: string;
  completed: boolean;
  timestamp: string | null;
}

export interface ShopOrderRecord {
  id: string;
  referenceCode: string;
  buyerUserId: string;
  subtotalKobo: KoboAmount;
  deliveryFeeKobo: KoboAmount;
  totalKobo: KoboAmount;
  deliveryOption: ShopShippingTier;
  paymentMethod: ShopCheckoutMethod;
  status: ShopOrderLifecycleStatus;
  deliveryStreet: string;
  deliveryRegion: string;
  recipientPhone: string | null;
  notes: string | null;
  escrowSettledAt: string | null;
  packedAt: string | null;
  dispatchedAt: string | null;
  deliveredAt: string | null;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
  items: ShopOrderLineItem[];
  stages: ShopOrderTrackingStage[];
}

export interface ShopOrdersListQuery {
  status?: ShopOrderLifecycleStatus;
  page?: number;
  limit?: number;
}

export interface ShopOrdersListResponse
  extends PaginatedResponse<ShopOrderRecord> {}

export interface SellerShopOrderItem {
  orderId: string;
  referenceCode: string;
  status: ShopOrderLifecycleStatus;
  deliveryOption: ShopShippingTier;
  deliveryStreet: string;
  deliveryRegion: string;
  recipientPhone: string | null;
  escrowSettledAt: string | null;
  createdAt: string;
  updatedAt: string;
  sellerGrossKobo: KoboAmount;
  sellerFeeKobo: KoboAmount;
  sellerNetKobo: KoboAmount;
  items: ShopOrderLineItem[];
}

export interface UpdateShopOrderStatusPayload {
  status: ShopOrderLifecycleStatus;
}

export interface PlaceShopOrderResult {
  order: ShopOrderRecord;
  transactionReference: string;
  walletAvailableBalanceKobo: KoboAmount;
}

export interface ShopOrderMutationResult {
  order: ShopOrderRecord;
  settlementOrRefundReference: string | null;
  walletAvailableBalanceKobo: KoboAmount;
}
