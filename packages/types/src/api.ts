import type {
  AssetCategory,
  CatalogRiskLevel,
  HoldingStatus,
  KycStatus,
  LedgerDirection,
  LedgerTransactionKind,
  LedgerTransactionStatus,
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
