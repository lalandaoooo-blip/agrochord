import type {
  AssetCategory,
  CatalogRiskLevel,
  FarmerVerificationStatus,
  FulfillmentOrderStatus,
  FulfillmentOrderType,
  HoldingStatus,
  KycStatus,
  LedgerTransactionKind,
  LedgerTransactionStatus,
  UserRole,
} from './enums';

export interface AdminCategoryBreakdownItem {
  category: AssetCategory;
  label: string;
  valueKobo: number;
  sharePercent: number;
  unitsCount: number;
}

export interface AdminMonthlyInflowPoint {
  monthLabel: string;
  amountKobo: number;
}

export interface AdminFulfillmentQueueItem {
  id: string;
  reference: string;
  holdingId: string;
  investorName: string;
  investorLocation: string;
  assetName: string;
  assetSlug: string;
  quantity: number;
  type: FulfillmentOrderType;
  status: FulfillmentOrderStatus;
  optionLabel: string | null;
  feePaidKobo: number;
  createdAt: string;
}

export type AdminAlertKind = 'kyc' | 'withdrawal' | 'processing' | 'delivery';

export interface AdminAlertItem {
  id: string;
  kind: AdminAlertKind;
  title: string;
  subtitle: string;
  createdAt: string;
}

export interface AdminAuditLogItem {
  id: string;
  actorName: string;
  actorInitials: string;
  actorRole: UserRole;
  action: string;
  targetType: string;
  targetId: string;
  summary: string;
  createdAt: string;
}

export interface AdminOperatorItem {
  id: string;
  fullName: string;
  initials: string;
  email: string;
  phoneNumber: string | null;
  role: UserRole;
  isActive: boolean;
  locationLabel: string;
}

export interface AdminOverviewResponse {
  totalAumKobo: number;
  systemWalletBalanceKobo: number | null;
  activeHoldingsCount: number;
  pendingFulfillmentCount: number;
  pendingProcessingCount: number;
  pendingDeliveryCount: number;
  pendingKycCount: number;
  monthlyInflowKobo: number;
  categoryBreakdown: AdminCategoryBreakdownItem[];
  monthlyInflowSeries: AdminMonthlyInflowPoint[];
  pendingQueue: AdminFulfillmentQueueItem[];
  alerts: AdminAlertItem[];
  recentActivity: AdminAuditLogItem[];
  operators: AdminOperatorItem[];
}

export interface FarmUpdateMetrics {
  averageWeightKg?: number;
  weeklyEggsCount?: number;
  layingRatePercent?: number;
  mortalityPercent?: number;
  heightCm?: number;
  notes?: string;
}

export interface FarmUpdateItem {
  id: string;
  assetId: string;
  assetName: string;
  assetSlug: string;
  holdingId: string | null;
  authorName: string;
  authorInitials: string;
  authorRole: UserRole;
  title: string;
  notes: string;
  stageLabel: string;
  imageUrls: string[];
  metrics: FarmUpdateMetrics | null;
  createdAt: string;
}

export interface AdminHoldingRow {
  id: string;
  userId: string;
  investorName: string;
  investorEmail: string;
  assetId: string;
  assetSlug: string;
  assetName: string;
  category: AssetCategory;
  quantity: number;
  purchasePriceKobo: number;
  currentValueKobo: number;
  status: HoldingStatus;
  purchasedAt: string;
  estimatedMaturityAt: string;
  maturedAt: string | null;
  supportsRecurringYield: boolean;
  totalYieldEarnedKobo: number;
}

export interface AdminUserRow {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string | null;
  role: UserRole;
  kycStatus: KycStatus;
  farmerVerificationStatus: FarmerVerificationStatus;
  isActive: boolean;
  walletBalanceKobo: number;
  holdingsCount: number;
  createdAt: string;
}

export interface AdminSystemTransactionItem {
  id: string;
  reference: string;
  kind: LedgerTransactionKind;
  status: LedgerTransactionStatus;
  title: string;
  description: string;
  grossAmountKobo: number;
  feeKobo: number;
  netAmountKobo: number;
  assetLabel: string | null;
  createdAt: string;
}

export interface AdminSystemWalletResponse {
  accountCode: string;
  availableBalanceKobo: number;
  lockedBalanceKobo: number;
  recentTransactions: AdminSystemTransactionItem[];
}

export interface UploadImageResponse {
  url: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
}

export interface CreateFarmUpdatePayload {
  assetId: string;
  holdingId?: string;
  title: string;
  notes: string;
  stageLabel: string;
  imageUrls?: string[];
  metrics?: FarmUpdateMetrics;
}

export interface UpdateHoldingStatusPayload {
  status: HoldingStatus;
  notes?: string;
}

export interface AdvanceFulfillmentOrderPayload {
  status: FulfillmentOrderStatus;
  notes?: string;
}

export type AdminPriceCompositionTone =
  | 'forest'
  | 'success'
  | 'accent'
  | 'muted';

export interface AdminPriceCompositionSlice {
  id: string;
  label: string;
  percentage: number;
  tone: AdminPriceCompositionTone;
}

export interface AdminAssetItem {
  id: string;
  slug: string;
  symbol: string;
  name: string;
  category: AssetCategory;
  subcategory: string;
  riskLevel: CatalogRiskLevel;
  tagline: string;
  description: string;
  imageKey: string;
  imageUrl: string;
  unitPriceKobo: number;
  insuranceRateBps: number;
  requiredLandUnits: number;
  maturityDays: number;
  cycleValue: string;
  returnValue: string;
  locationValue: string;
  supportsRecurringYield: boolean;
  availableUnits: number;
  isInfiniteSupply: boolean;
  isActive: boolean;
  priceComposition: AdminPriceCompositionSlice[];
  priceUpdatedAt: string;
}

export interface CreateAdminAssetPayload {
  slug: string;
  symbol: string;
  name: string;
  category: AssetCategory;
  subcategory: string;
  riskLevel: CatalogRiskLevel;
  tagline: string;
  description: string;
  imageKey: string;
  imageUrl?: string;
  unitPriceKobo: number;
  insuranceRateBps: number;
  requiredLandUnits: number;
  maturityDays: number;
  cycleValue: string;
  returnValue: string;
  locationValue: string;
  supportsRecurringYield: boolean;
  availableUnits: number;
  isInfiniteSupply: boolean;
  priceComposition?: AdminPriceCompositionSlice[];
}

export interface UpdateAdminAssetPayload {
  name?: string;
  subcategory?: string;
  riskLevel?: CatalogRiskLevel;
  tagline?: string;
  description?: string;
  imageKey?: string;
  imageUrl?: string;
  unitPriceKobo?: number;
  insuranceRateBps?: number;
  requiredLandUnits?: number;
  maturityDays?: number;
  cycleValue?: string;
  returnValue?: string;
  locationValue?: string;
  supportsRecurringYield?: boolean;
  availableUnits?: number;
  isActive?: boolean;
  isInfiniteSupply?: boolean;
  priceComposition?: AdminPriceCompositionSlice[];
}

export interface UpdateUserKycPayload {
  kycStatus: KycStatus;
  notes?: string;
}

export interface UpdateUserRolePayload {
  role: UserRole;
}

export interface UpdateUserStatusPayload {
  isActive: boolean;
}

export interface CreateStaffOperatorPayload {
  name: string;
  email: string;
  password: string;
  phoneNumber?: string;
  role: UserRole.ADMIN | UserRole.FARM_OPS;
}

export interface UploadImagePayload {
  filename: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  dataBase64: string;
}

export interface AdminListResponse<ItemType> {
  items: ItemType[];
  total: number;
}

export type StaffInviteStatus = 'PENDING' | 'ACCEPTED' | 'REVOKED' | 'EXPIRED';

export interface StaffInviteItem {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  invitedByName: string;
  status: StaffInviteStatus;
  expiresAt: string;
  acceptedAt: string | null;
  createdAt: string;
}

export interface InviteStaffOperatorPayload {
  name: string;
  email: string;
  role: UserRole.ADMIN | UserRole.FARM_OPS;
}

export interface InviteStaffOperatorResponse {
  invite: StaffInviteItem;
  inviteUrl: string;
}

export interface VerifyStaffInviteResponse {
  valid: boolean;
  email: string;
  name: string;
  role: UserRole;
  expiresAt: string;
}

export interface AcceptStaffInvitePayload {
  token: string;
  password: string;
  phoneNumber?: string;
}

export interface AcceptStaffInviteResponse {
  email: string;
  name: string;
  role: UserRole;
}

export interface FarmerApplicationItem {
  id: string;
  userId: string;
  userEmail: string;
  fullName: string;
  phoneNumber: string;
  idNumber: string;
  stateName: string;
  townOrVillage: string;
  farmSize: string;
  selectedCrops: string[];
  photoUrls: string[];
  status: FarmerVerificationStatus;
  rejectionReason: string | null;
  reviewedByName: string | null;
  reviewedAt: string | null;
  createdAt: string;
}

export interface SubmitFarmerApplicationPayload {
  fullName: string;
  phoneNumber: string;
  idNumber: string;
  stateName: string;
  townOrVillage: string;
  farmSize: string;
  selectedCrops: string[];
  photoUrls: string[];
}

export interface ReviewFarmerApplicationPayload {
  decision: 'APPROVE' | 'REJECT';
  rejectionReason?: string;
}

export interface MyFarmerVerificationResponse {
  status: FarmerVerificationStatus;
  latestApplication: FarmerApplicationItem | null;
}
