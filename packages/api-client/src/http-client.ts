import type {
  AcceptStaffInvitePayload,
  AcceptStaffInviteResponse,
  AdminAssetItem,
  AdminAuditLogItem,
  AdminFulfillmentQueueItem,
  AdminHoldingRow,
  AdminListResponse,
  AdminOperatorItem,
  AdminOverviewResponse,
  AdminSystemWalletResponse,
  AdminUserRow,
  AdvanceFulfillmentOrderPayload,
  ApiErrorResponse,
  ApiSuccessResponse,
  AssetsListQuery,
  AssetsListResponse,
  CancelListingResult,
  CatalogAssetDetail,
  ChangeLandPlanPayload,
  CreateAdminAssetPayload,
  CreateBankAccountPayload,
  CreateFarmUpdatePayload,
  CreateLandSubscriptionPayload,
  CreateShopListingPayload,
  CreateShopOrderPayload,
  CreateStaffOperatorPayload,
  CurrentUserProfile,
  DashboardSummaryResponse,
  DeleteCurrentUserAccountPayload,
  DeleteCurrentUserAccountResult,
  DeliverHoldingPayload,
  FarmerApplicationItem,
  FarmUpdateItem,
  FulfillmentMutationResult,
  FulfillmentOrderItem,
  HealthCheckResponse,
  HoldingDetail,
  HoldingsListQuery,
  HoldingsListResponse,
  InviteStaffOperatorPayload,
  InviteStaffOperatorResponse,
  LandPlanItem,
  LandSubscriptionItem,
  LandSubscriptionMutationResult,
  MyFarmerVerificationResponse,
  MyLandSubscriptionsResponse,
  NigerianBankOption,
  PaginatedResponse,
  PlaceShopOrderResult,
  ProcessHoldingPayload,
  PurchaseAssetPayload,
  PurchaseHoldingResult,
  RenewLandSubscriptionPayload,
  ReturnsListResponse,
  ReviewFarmerApplicationPayload,
  SavedBankAccountItem,
  SellerShopListingItem,
  SellerShopOrderItem,
  SellHoldingPayload,
  SellHoldingResult,
  ShopCatalogProductItem,
  ShopOrderMutationResult,
  ShopOrderRecord,
  ShopOrdersListQuery,
  ShopOrdersListResponse,
  ShopProductsListQuery,
  ShopProductsListResponse,
  StaffInviteItem,
  SubmitFarmerApplicationPayload,
  UpdateAdminAssetPayload,
  UpdateCurrentUserProfilePayload,
  UpdateHoldingStatusPayload,
  UpdateLandSubscriptionPayload,
  UpdateShopListingPayload,
  UpdateShopOrderStatusPayload,
  UpdateUserKycPayload,
  UpdateUserRolePayload,
  UpdateUserStatusPayload,
  UploadImagePayload,
  UploadImageResponse,
  VerifyStaffInviteResponse,
  WalletLedgerTransactionItem,
  WalletSummaryResponse,
  WalletTransactionsQuery,
  YieldPayoutItem,
} from '@agrochord/types';

export interface ApiClientConfig {
  baseUrl: string;
  credentials?: RequestCredentials;
  getAccessToken?: () => Promise<string | null> | string | null;
  getHeaders?: () =>
    | Promise<Record<string, string | undefined>>
    | Record<string, string | undefined>;
  onUnauthorized?: () => void | Promise<void>;
  fetchImpl?: typeof fetch;
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  credentials?: RequestCredentials;
  signal?: AbortSignal;
}

export class ApiClientError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: Record<string, unknown> | string[];

  public constructor(params: {
    statusCode: number;
    code: string;
    message: string;
    details?: Record<string, unknown> | string[];
  }) {
    super(params.message);
    this.name = 'ApiClientError';
    this.statusCode = params.statusCode;
    this.code = params.code;
    this.details = params.details;
  }
}

function buildQueryString(
  parameters: Record<string, string | number | boolean | undefined>,
): string {
  const searchParams = new URLSearchParams();
  for (const [paramKey, paramValue] of Object.entries(parameters)) {
    if (paramValue !== undefined && paramValue !== '') {
      searchParams.set(paramKey, String(paramValue));
    }
  }
  const encoded = searchParams.toString();
  return encoded.length > 0 ? `?${encoded}` : '';
}

function isErrorPayload(payload: unknown): payload is ApiErrorResponse {
  if (typeof payload !== 'object' || payload === null) {
    return false;
  }

  return 'success' in payload && payload.success === false;
}

export class AgrochordApiClient {
  private readonly baseUrl: string;
  private readonly credentials?: RequestCredentials;
  private readonly getAccessToken?: () => Promise<string | null> | string | null;
  private readonly getHeaders?: () =>
    | Promise<Record<string, string | undefined>>
    | Record<string, string | undefined>;
  private readonly onUnauthorized?: () => void | Promise<void>;
  private readonly fetchImpl: typeof fetch;

  public constructor(config: ApiClientConfig) {
    this.baseUrl = config.baseUrl.replace(/\/+$/, '');
    this.credentials = config.credentials;
    this.getAccessToken = config.getAccessToken;
    this.getHeaders = config.getHeaders;
    this.onUnauthorized = config.onUnauthorized;
    this.fetchImpl =
      config.fetchImpl ?? ((input, init) => globalThis.fetch(input, init));
  }

  public async request<TResponse>(
    path: string,
    options: RequestOptions = {},
  ): Promise<TResponse> {
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    const url = `${this.baseUrl}${normalizedPath}`;
    const headers: Record<string, string> = {
      Accept: 'application/json',
    };

    if (this.getHeaders) {
      const dynamicHeaders = await this.getHeaders();
      for (const [headerName, headerValue] of Object.entries(dynamicHeaders)) {
        if (typeof headerValue === 'string' && headerValue.length > 0) {
          headers[headerName] = headerValue;
        }
      }
    }

    if (options.headers) {
      Object.assign(headers, options.headers);
    }

    if (options.body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }

    if (this.getAccessToken) {
      const token = await this.getAccessToken();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    const credentials = options.credentials ?? this.credentials;
    const response = await this.fetchImpl(url, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
      ...(credentials ? { credentials } : {}),
    });

    const rawText = await response.text();
    let parsedPayload: unknown = null;

    if (rawText.length > 0) {
      try {
        parsedPayload = JSON.parse(rawText) as unknown;
      } catch {
        throw new ApiClientError({
          statusCode: response.status,
          code: 'INVALID_JSON_RESPONSE',
          message: 'Received malformed JSON response from server',
        });
      }
    }

    if (!response.ok) {
      if (response.status === 401 && this.onUnauthorized) {
        void Promise.resolve(this.onUnauthorized()).catch(() => undefined);
      }

      if (isErrorPayload(parsedPayload)) {
        throw new ApiClientError({
          statusCode: parsedPayload.statusCode,
          code: parsedPayload.code,
          message: parsedPayload.message,
          details: parsedPayload.details,
        });
      }

      throw new ApiClientError({
        statusCode: response.status,
        code: 'HTTP_ERROR',
        message: response.statusText || 'Request failed',
      });
    }

    return parsedPayload as TResponse;
  }

  public async getHealthStatus(
    signal?: AbortSignal,
  ): Promise<HealthCheckResponse> {
    const envelope = await this.request<ApiSuccessResponse<HealthCheckResponse>>(
      '/api/v1/health',
      { signal },
    );
    return envelope.data;
  }

  public async getCurrentUser(
    signal?: AbortSignal,
  ): Promise<CurrentUserProfile> {
    const envelope = await this.request<ApiSuccessResponse<CurrentUserProfile>>(
      '/api/v1/users/me',
      { signal },
    );
    return envelope.data;
  }

  public async updateCurrentUser(
    payload: UpdateCurrentUserProfilePayload,
    signal?: AbortSignal,
  ): Promise<CurrentUserProfile> {
    const envelope = await this.request<ApiSuccessResponse<CurrentUserProfile>>(
      '/api/v1/users/me',
      {
        method: 'PATCH',
        body: payload,
        signal,
      },
    );
    return envelope.data;
  }

  public async deleteCurrentUser(
    payload: DeleteCurrentUserAccountPayload,
    signal?: AbortSignal,
  ): Promise<DeleteCurrentUserAccountResult> {
    const envelope =
      await this.request<ApiSuccessResponse<DeleteCurrentUserAccountResult>>(
        '/api/v1/users/me',
        {
          method: 'DELETE',
          body: payload,
          signal,
        },
      );
    return envelope.data;
  }

  public async getWalletSummary(
    signal?: AbortSignal,
  ): Promise<WalletSummaryResponse> {
    const envelope = await this.request<ApiSuccessResponse<WalletSummaryResponse>>(
      '/api/v1/wallet',
      { signal },
    );
    return envelope.data;
  }

  public async getWalletTransactions(
    query: WalletTransactionsQuery = {},
    signal?: AbortSignal,
  ): Promise<PaginatedResponse<WalletLedgerTransactionItem>> {
    const queryString = buildQueryString({
      direction: query.direction,
      status: query.status,
      kind: query.kind,
      search: query.search,
      page: query.page,
      limit: query.limit,
    });
    const envelope = await this.request<
      ApiSuccessResponse<PaginatedResponse<WalletLedgerTransactionItem>>
    >(`/api/v1/wallet/transactions${queryString}`, { signal });
    return envelope.data;
  }

  public async getWalletTransactionById(
    transactionId: string,
    signal?: AbortSignal,
  ): Promise<WalletLedgerTransactionItem> {
    const envelope = await this.request<
      ApiSuccessResponse<WalletLedgerTransactionItem>
    >(`/api/v1/wallet/transactions/${encodeURIComponent(transactionId)}`, {
      signal,
    });
    return envelope.data;
  }

  public async getSupportedBanks(
    signal?: AbortSignal,
  ): Promise<NigerianBankOption[]> {
    const envelope = await this.request<ApiSuccessResponse<NigerianBankOption[]>>(
      '/api/v1/wallet/banks',
      { signal },
    );
    return envelope.data;
  }

  public async getBankAccounts(
    signal?: AbortSignal,
  ): Promise<SavedBankAccountItem[]> {
    const envelope = await this.request<ApiSuccessResponse<SavedBankAccountItem[]>>(
      '/api/v1/wallet/bank-accounts',
      { signal },
    );
    return envelope.data;
  }

  public async createBankAccount(
    payload: CreateBankAccountPayload,
    signal?: AbortSignal,
  ): Promise<SavedBankAccountItem> {
    const envelope = await this.request<ApiSuccessResponse<SavedBankAccountItem>>(
      '/api/v1/wallet/bank-accounts',
      {
        method: 'POST',
        body: payload,
        signal,
      },
    );
    return envelope.data;
  }

  public async setDefaultBankAccount(
    bankAccountId: string,
    signal?: AbortSignal,
  ): Promise<SavedBankAccountItem> {
    const envelope = await this.request<ApiSuccessResponse<SavedBankAccountItem>>(
      `/api/v1/wallet/bank-accounts/${encodeURIComponent(bankAccountId)}/default`,
      {
        method: 'PATCH',
        signal,
      },
    );
    return envelope.data;
  }

  public async deleteBankAccount(
    bankAccountId: string,
    signal?: AbortSignal,
  ): Promise<{ deleted: boolean }> {
    const envelope = await this.request<ApiSuccessResponse<{ deleted: boolean }>>(
      `/api/v1/wallet/bank-accounts/${encodeURIComponent(bankAccountId)}`,
      {
        method: 'DELETE',
        signal,
      },
    );
    return envelope.data;
  }

  public async getAssets(
    query: AssetsListQuery = {},
    signal?: AbortSignal,
  ): Promise<AssetsListResponse> {
    const queryString = buildQueryString({
      category: query.category,
      subcategory: query.subcategory,
      riskLevel: query.riskLevel,
      search: query.search,
      coreOnly: query.coreOnly,
      sort: query.sort,
      page: query.page,
      limit: query.limit,
    });
    const envelope = await this.request<ApiSuccessResponse<AssetsListResponse>>(
      `/api/v1/assets${queryString}`,
      { signal },
    );
    return envelope.data;
  }

  public async getAssetDetail(
    slugOrId: string,
    signal?: AbortSignal,
  ): Promise<CatalogAssetDetail> {
    const envelope = await this.request<ApiSuccessResponse<CatalogAssetDetail>>(
      `/api/v1/assets/${encodeURIComponent(slugOrId)}`,
      { signal },
    );
    return envelope.data;
  }

  public async getLandPlans(signal?: AbortSignal): Promise<LandPlanItem[]> {
    const envelope = await this.request<ApiSuccessResponse<LandPlanItem[]>>(
      '/api/v1/land/plans',
      { signal },
    );
    return envelope.data;
  }

  public async getMyLandSubscriptions(
    signal?: AbortSignal,
  ): Promise<MyLandSubscriptionsResponse> {
    const envelope = await this.request<
      ApiSuccessResponse<MyLandSubscriptionsResponse>
    >('/api/v1/land/subscriptions/me', { signal });
    return envelope.data;
  }

  public async subscribeToLandPlan(
    payload: CreateLandSubscriptionPayload,
    signal?: AbortSignal,
  ): Promise<LandSubscriptionMutationResult> {
    const envelope = await this.request<
      ApiSuccessResponse<LandSubscriptionMutationResult>
    >('/api/v1/land/subscriptions', {
      method: 'POST',
      body: payload,
      signal,
    });
    return envelope.data;
  }

  public async changeLandPlan(
    payload: ChangeLandPlanPayload,
    signal?: AbortSignal,
  ): Promise<LandSubscriptionMutationResult> {
    const envelope = await this.request<
      ApiSuccessResponse<LandSubscriptionMutationResult>
    >('/api/v1/land/subscriptions/me/change-plan', {
      method: 'POST',
      body: payload,
      signal,
    });
    return envelope.data;
  }

  public async renewLandSubscription(
    payload: RenewLandSubscriptionPayload = {},
    signal?: AbortSignal,
  ): Promise<LandSubscriptionMutationResult> {
    const envelope = await this.request<
      ApiSuccessResponse<LandSubscriptionMutationResult>
    >('/api/v1/land/subscriptions/me/renew', {
      method: 'POST',
      body: payload,
      signal,
    });
    return envelope.data;
  }

  public async updateLandSubscription(
    payload: UpdateLandSubscriptionPayload,
    signal?: AbortSignal,
  ): Promise<LandSubscriptionItem> {
    const envelope = await this.request<ApiSuccessResponse<LandSubscriptionItem>>(
      '/api/v1/land/subscriptions/me',
      {
        method: 'PATCH',
        body: payload,
        signal,
      },
    );
    return envelope.data;
  }

  public async purchaseAsset(
    payload: PurchaseAssetPayload,
    signal?: AbortSignal,
  ): Promise<PurchaseHoldingResult> {
    const envelope = await this.request<ApiSuccessResponse<PurchaseHoldingResult>>(
      '/api/v1/holdings/purchase',
      {
        method: 'POST',
        body: payload,
        signal,
      },
    );
    return envelope.data;
  }

  public async listHoldings(
    query: HoldingsListQuery = {},
    signal?: AbortSignal,
  ): Promise<HoldingsListResponse> {
    const searchParams = new URLSearchParams();
    if (query.status) {
      searchParams.set('status', query.status);
    }
    if (query.category) {
      searchParams.set('category', query.category);
    }
    if (query.page !== undefined) {
      searchParams.set('page', String(query.page));
    }
    if (query.limit !== undefined) {
      searchParams.set('limit', String(query.limit));
    }

    const queryString = searchParams.toString();
    const path = queryString
      ? `/api/v1/holdings?${queryString}`
      : '/api/v1/holdings';

    const envelope = await this.request<ApiSuccessResponse<HoldingsListResponse>>(
      path,
      {
        method: 'GET',
        signal,
      },
    );
    return envelope.data;
  }

  public async getHoldingDetail(
    holdingId: string,
    signal?: AbortSignal,
  ): Promise<HoldingDetail> {
    const envelope = await this.request<ApiSuccessResponse<HoldingDetail>>(
      `/api/v1/holdings/${encodeURIComponent(holdingId)}`,
      {
        method: 'GET',
        signal,
      },
    );
    return envelope.data;
  }

  public async sellHolding(
    holdingId: string,
    payload: SellHoldingPayload,
    signal?: AbortSignal,
  ): Promise<SellHoldingResult> {
    const envelope = await this.request<ApiSuccessResponse<SellHoldingResult>>(
      `/api/v1/holdings/${encodeURIComponent(holdingId)}/sell`,
      {
        method: 'POST',
        body: payload,
        signal,
      },
    );
    return envelope.data;
  }

  public async cancelHoldingListing(
    holdingId: string,
    signal?: AbortSignal,
  ): Promise<CancelListingResult> {
    const envelope = await this.request<ApiSuccessResponse<CancelListingResult>>(
      `/api/v1/holdings/${encodeURIComponent(holdingId)}/listing/cancel`,
      {
        method: 'POST',
        signal,
      },
    );
    return envelope.data;
  }

  public async processHolding(
    holdingId: string,
    payload: ProcessHoldingPayload,
    signal?: AbortSignal,
  ): Promise<FulfillmentMutationResult> {
    const envelope = await this.request<ApiSuccessResponse<FulfillmentMutationResult>>(
      `/api/v1/holdings/${encodeURIComponent(holdingId)}/process`,
      {
        method: 'POST',
        body: payload,
        signal,
      },
    );
    return envelope.data;
  }

  public async deliverHolding(
    holdingId: string,
    payload: DeliverHoldingPayload,
    signal?: AbortSignal,
  ): Promise<FulfillmentMutationResult> {
    const envelope = await this.request<ApiSuccessResponse<FulfillmentMutationResult>>(
      `/api/v1/holdings/${encodeURIComponent(holdingId)}/deliver`,
      {
        method: 'POST',
        body: payload,
        signal,
      },
    );
    return envelope.data;
  }

  public async getHoldingFulfillment(
    holdingId: string,
    signal?: AbortSignal,
  ): Promise<FulfillmentOrderItem[]> {
    const envelope = await this.request<ApiSuccessResponse<FulfillmentOrderItem[]>>(
      `/api/v1/holdings/${encodeURIComponent(holdingId)}/fulfillment`,
      {
        method: 'GET',
        signal,
      },
    );
    return envelope.data;
  }

  public async getHoldingYields(
    holdingId: string,
    signal?: AbortSignal,
  ): Promise<YieldPayoutItem[]> {
    const envelope = await this.request<ApiSuccessResponse<YieldPayoutItem[]>>(
      `/api/v1/holdings/${encodeURIComponent(holdingId)}/yields`,
      {
        method: 'GET',
        signal,
      },
    );
    return envelope.data;
  }

  public async listReturns(
    query: { holdingId?: string; page?: number; limit?: number } = {},
    signal?: AbortSignal,
  ): Promise<ReturnsListResponse> {
    const searchParams = new URLSearchParams();
    if (query.holdingId) {
      searchParams.set('holdingId', query.holdingId);
    }
    if (query.page !== undefined) {
      searchParams.set('page', String(query.page));
    }
    if (query.limit !== undefined) {
      searchParams.set('limit', String(query.limit));
    }

    const queryString = searchParams.toString();
    const path = queryString
      ? `/api/v1/returns?${queryString}`
      : '/api/v1/returns';

    const envelope = await this.request<ApiSuccessResponse<ReturnsListResponse>>(
      path,
      {
        method: 'GET',
        signal,
      },
    );
    return envelope.data;
  }

  public async getDashboard(
    signal?: AbortSignal,
  ): Promise<DashboardSummaryResponse> {
    const envelope = await this.request<ApiSuccessResponse<DashboardSummaryResponse>>(
      '/api/v1/dashboard',
      {
        method: 'GET',
        signal,
      },
    );
    return envelope.data;
  }

  public async listShopProducts(
    query: ShopProductsListQuery = {},
    signal?: AbortSignal,
  ): Promise<ShopProductsListResponse> {
    const searchParams = new URLSearchParams();
    if (query.category) {
      searchParams.set('category', query.category);
    }
    if (query.origin) {
      searchParams.set('origin', query.origin);
    }
    if (query.sellerUserId) {
      searchParams.set('sellerUserId', query.sellerUserId);
    }
    if (query.search) {
      searchParams.set('search', query.search);
    }
    if (query.includeSoldOut !== undefined) {
      searchParams.set('includeSoldOut', String(query.includeSoldOut));
    }
    if (query.sort) {
      searchParams.set('sort', query.sort);
    }
    if (query.page !== undefined) {
      searchParams.set('page', String(query.page));
    }
    if (query.limit !== undefined) {
      searchParams.set('limit', String(query.limit));
    }

    const queryString = searchParams.toString();
    const path = queryString
      ? `/api/v1/shop/products?${queryString}`
      : '/api/v1/shop/products';

    const envelope = await this.request<ApiSuccessResponse<ShopProductsListResponse>>(
      path,
      {
        method: 'GET',
        signal,
      },
    );
    return envelope.data;
  }

  public async getShopProduct(
    idOrSlug: string,
    signal?: AbortSignal,
  ): Promise<ShopCatalogProductItem> {
    const envelope = await this.request<ApiSuccessResponse<ShopCatalogProductItem>>(
      `/api/v1/shop/products/${encodeURIComponent(idOrSlug)}`,
      {
        method: 'GET',
        signal,
      },
    );
    return envelope.data;
  }

  public async listMyShopListings(
    signal?: AbortSignal,
  ): Promise<SellerShopListingItem[]> {
    const envelope = await this.request<ApiSuccessResponse<SellerShopListingItem[]>>(
      '/api/v1/shop/seller/listings',
      {
        method: 'GET',
        signal,
      },
    );
    return envelope.data;
  }

  public async createShopListing(
    payload: CreateShopListingPayload,
    signal?: AbortSignal,
  ): Promise<SellerShopListingItem> {
    const envelope = await this.request<ApiSuccessResponse<SellerShopListingItem>>(
      '/api/v1/shop/seller/listings',
      {
        method: 'POST',
        body: payload,
        signal,
      },
    );
    return envelope.data;
  }

  public async updateShopListing(
    listingId: string,
    payload: UpdateShopListingPayload,
    signal?: AbortSignal,
  ): Promise<SellerShopListingItem> {
    const envelope = await this.request<ApiSuccessResponse<SellerShopListingItem>>(
      `/api/v1/shop/seller/listings/${encodeURIComponent(listingId)}`,
      {
        method: 'PATCH',
        body: payload,
        signal,
      },
    );
    return envelope.data;
  }

  public async listMyShopSellerOrders(
    query: ShopOrdersListQuery = {},
    signal?: AbortSignal,
  ): Promise<PaginatedResponse<SellerShopOrderItem>> {
    const searchParams = new URLSearchParams();
    if (query.status) {
      searchParams.set('status', query.status);
    }
    if (query.page !== undefined) {
      searchParams.set('page', String(query.page));
    }
    if (query.limit !== undefined) {
      searchParams.set('limit', String(query.limit));
    }

    const queryString = searchParams.toString();
    const path = queryString
      ? `/api/v1/shop/seller/orders?${queryString}`
      : '/api/v1/shop/seller/orders';

    const envelope = await this.request<
      ApiSuccessResponse<PaginatedResponse<SellerShopOrderItem>>
    >(path, {
      method: 'GET',
      signal,
    });
    return envelope.data;
  }

  public async placeShopOrder(
    payload: CreateShopOrderPayload,
    signal?: AbortSignal,
  ): Promise<PlaceShopOrderResult> {
    const envelope = await this.request<ApiSuccessResponse<PlaceShopOrderResult>>(
      '/api/v1/shop/orders',
      {
        method: 'POST',
        body: payload,
        signal,
      },
    );
    return envelope.data;
  }

  public async listMyShopOrders(
    query: ShopOrdersListQuery = {},
    signal?: AbortSignal,
  ): Promise<ShopOrdersListResponse> {
    const searchParams = new URLSearchParams();
    if (query.status) {
      searchParams.set('status', query.status);
    }
    if (query.page !== undefined) {
      searchParams.set('page', String(query.page));
    }
    if (query.limit !== undefined) {
      searchParams.set('limit', String(query.limit));
    }

    const queryString = searchParams.toString();
    const path = queryString
      ? `/api/v1/shop/orders?${queryString}`
      : '/api/v1/shop/orders';

    const envelope = await this.request<ApiSuccessResponse<ShopOrdersListResponse>>(
      path,
      {
        method: 'GET',
        signal,
      },
    );
    return envelope.data;
  }

  public async getShopOrderDetail(
    orderId: string,
    signal?: AbortSignal,
  ): Promise<ShopOrderRecord> {
    const envelope = await this.request<ApiSuccessResponse<ShopOrderRecord>>(
      `/api/v1/shop/orders/${encodeURIComponent(orderId)}`,
      {
        method: 'GET',
        signal,
      },
    );
    return envelope.data;
  }

  public async confirmShopOrderDelivery(
    orderId: string,
    signal?: AbortSignal,
  ): Promise<ShopOrderMutationResult> {
    const envelope = await this.request<ApiSuccessResponse<ShopOrderMutationResult>>(
      `/api/v1/shop/orders/${encodeURIComponent(orderId)}/confirm-delivery`,
      {
        method: 'POST',
        signal,
      },
    );
    return envelope.data;
  }

  public async cancelShopOrder(
    orderId: string,
    signal?: AbortSignal,
  ): Promise<ShopOrderMutationResult> {
    const envelope = await this.request<ApiSuccessResponse<ShopOrderMutationResult>>(
      `/api/v1/shop/orders/${encodeURIComponent(orderId)}/cancel`,
      {
        method: 'POST',
        signal,
      },
    );
    return envelope.data;
  }

  public async updateShopOrderStatus(
    orderId: string,
    payload: UpdateShopOrderStatusPayload,
    signal?: AbortSignal,
  ): Promise<ShopOrderMutationResult> {
    const envelope = await this.request<ApiSuccessResponse<ShopOrderMutationResult>>(
      `/api/v1/shop/orders/${encodeURIComponent(orderId)}/status`,
      {
        method: 'PATCH',
        body: payload,
        signal,
      },
    );
    return envelope.data;
  }

  public async getAdminOverview(
    signal?: AbortSignal,
  ): Promise<AdminOverviewResponse> {
    const envelope = await this.request<ApiSuccessResponse<AdminOverviewResponse>>(
      '/api/v1/admin/overview',
      { method: 'GET', signal },
    );
    return envelope.data;
  }

  public async listAdminHoldings(
    query: Record<string, string | number | undefined> = {},
    signal?: AbortSignal,
  ): Promise<AdminListResponse<AdminHoldingRow>> {
    const queryString = buildQueryString(query);
    const envelope = await this.request<
      ApiSuccessResponse<AdminListResponse<AdminHoldingRow>>
    >(`/api/v1/admin/holdings${queryString}`, { method: 'GET', signal });
    return envelope.data;
  }

  public async updateAdminHoldingStatus(
    holdingId: string,
    payload: UpdateHoldingStatusPayload,
    signal?: AbortSignal,
  ): Promise<AdminHoldingRow> {
    const envelope = await this.request<ApiSuccessResponse<AdminHoldingRow>>(
      `/api/v1/admin/holdings/${encodeURIComponent(holdingId)}/status`,
      { method: 'PATCH', body: payload, signal },
    );
    return envelope.data;
  }

  public async listAdminFarmUpdates(
    query: Record<string, string | number | undefined> = {},
    signal?: AbortSignal,
  ): Promise<AdminListResponse<FarmUpdateItem>> {
    const queryString = buildQueryString(query);
    const envelope = await this.request<
      ApiSuccessResponse<AdminListResponse<FarmUpdateItem>>
    >(`/api/v1/admin/farm-updates${queryString}`, { method: 'GET', signal });
    return envelope.data;
  }

  public async createAdminFarmUpdate(
    payload: CreateFarmUpdatePayload,
    signal?: AbortSignal,
  ): Promise<FarmUpdateItem> {
    const envelope = await this.request<ApiSuccessResponse<FarmUpdateItem>>(
      '/api/v1/admin/farm-updates',
      { method: 'POST', body: payload, signal },
    );
    return envelope.data;
  }

  public async listAssetFarmUpdates(
    slugOrId: string,
    signal?: AbortSignal,
  ): Promise<FarmUpdateItem[]> {
    const envelope = await this.request<ApiSuccessResponse<FarmUpdateItem[]>>(
      `/api/v1/assets/${encodeURIComponent(slugOrId)}/updates`,
      { method: 'GET', signal },
    );
    return envelope.data;
  }

  public async listHoldingFarmUpdates(
    holdingId: string,
    signal?: AbortSignal,
  ): Promise<FarmUpdateItem[]> {
    const envelope = await this.request<ApiSuccessResponse<FarmUpdateItem[]>>(
      `/api/v1/holdings/${encodeURIComponent(holdingId)}/updates`,
      { method: 'GET', signal },
    );
    return envelope.data;
  }

  public async listAdminFulfillmentOrders(
    query: Record<string, string | number | undefined> = {},
    signal?: AbortSignal,
  ): Promise<AdminListResponse<AdminFulfillmentQueueItem>> {
    const queryString = buildQueryString(query);
    const envelope = await this.request<
      ApiSuccessResponse<AdminListResponse<AdminFulfillmentQueueItem>>
    >(`/api/v1/admin/fulfillment-orders${queryString}`, {
      method: 'GET',
      signal,
    });
    return envelope.data;
  }

  public async advanceAdminFulfillmentOrder(
    orderId: string,
    payload: AdvanceFulfillmentOrderPayload,
    signal?: AbortSignal,
  ): Promise<AdminFulfillmentQueueItem> {
    const envelope = await this.request<
      ApiSuccessResponse<AdminFulfillmentQueueItem>
    >(
      `/api/v1/admin/fulfillment-orders/${encodeURIComponent(orderId)}/status`,
      { method: 'PATCH', body: payload, signal },
    );
    return envelope.data;
  }

  public async listAdminAssets(
    signal?: AbortSignal,
  ): Promise<AdminAssetItem[]> {
    const envelope = await this.request<ApiSuccessResponse<AdminAssetItem[]>>(
      '/api/v1/admin/assets',
      { method: 'GET', signal },
    );
    return envelope.data;
  }

  public async createAdminAsset(
    payload: CreateAdminAssetPayload,
    signal?: AbortSignal,
  ): Promise<AdminAssetItem> {
    const envelope = await this.request<ApiSuccessResponse<AdminAssetItem>>(
      '/api/v1/admin/assets',
      { method: 'POST', body: payload, signal },
    );
    return envelope.data;
  }

  public async updateAdminAsset(
    assetId: string,
    payload: UpdateAdminAssetPayload,
    signal?: AbortSignal,
  ): Promise<AdminAssetItem> {
    const envelope = await this.request<ApiSuccessResponse<AdminAssetItem>>(
      `/api/v1/admin/assets/${encodeURIComponent(assetId)}`,
      {
        method: 'PATCH',
        body: payload,
        signal,
      },
    );
    return envelope.data;
  }

  public async updateAssetPrice(
    slugOrId: string,
    payload: { unitPriceKobo: number; reason: string },
    signal?: AbortSignal,
  ): Promise<CatalogAssetDetail> {
    const envelope = await this.request<ApiSuccessResponse<CatalogAssetDetail>>(
      `/api/v1/assets/${encodeURIComponent(slugOrId)}/price`,
      { method: 'PATCH', body: payload, signal },
    );
    return envelope.data;
  }

  public async recordHoldingYieldPayout(
    holdingId: string,
    payload: {
      amountKobo: number;
      cycleIndex: number;
      description?: string;
      idempotencyKey: string;
    },
    signal?: AbortSignal,
  ): Promise<{ payout: YieldPayoutItem }> {
    const envelope = await this.request<
      ApiSuccessResponse<{ payout: YieldPayoutItem }>
    >(`/api/v1/holdings/${encodeURIComponent(holdingId)}/yields`, {
      method: 'POST',
      body: payload,
      signal,
    });
    return envelope.data;
  }

  public async listAdminUsers(
    query: Record<string, string | number | undefined> = {},
    signal?: AbortSignal,
  ): Promise<AdminListResponse<AdminUserRow>> {
    const queryString = buildQueryString(query);
    const envelope = await this.request<
      ApiSuccessResponse<AdminListResponse<AdminUserRow>>
    >(`/api/v1/admin/users${queryString}`, { method: 'GET', signal });
    return envelope.data;
  }

  public async updateAdminUserKyc(
    userId: string,
    payload: UpdateUserKycPayload,
    signal?: AbortSignal,
  ): Promise<AdminUserRow> {
    const envelope = await this.request<ApiSuccessResponse<AdminUserRow>>(
      `/api/v1/admin/users/${encodeURIComponent(userId)}/kyc`,
      { method: 'PATCH', body: payload, signal },
    );
    return envelope.data;
  }

  public async updateAdminUserRole(
    userId: string,
    payload: UpdateUserRolePayload,
    signal?: AbortSignal,
  ): Promise<AdminUserRow> {
    const envelope = await this.request<ApiSuccessResponse<AdminUserRow>>(
      `/api/v1/admin/users/${encodeURIComponent(userId)}/role`,
      { method: 'PATCH', body: payload, signal },
    );
    return envelope.data;
  }

  public async updateAdminUserStatus(
    userId: string,
    payload: UpdateUserStatusPayload,
    signal?: AbortSignal,
  ): Promise<AdminUserRow> {
    const envelope = await this.request<ApiSuccessResponse<AdminUserRow>>(
      `/api/v1/admin/users/${encodeURIComponent(userId)}/status`,
      { method: 'PATCH', body: payload, signal },
    );
    return envelope.data;
  }

  public async createAdminStaffOperator(
    payload: CreateStaffOperatorPayload,
    signal?: AbortSignal,
  ): Promise<AdminOperatorItem> {
    const envelope = await this.request<ApiSuccessResponse<AdminOperatorItem>>(
      '/api/v1/admin/staff',
      { method: 'POST', body: payload, signal },
    );
    return envelope.data;
  }

  public async getAdminSystemWallet(
    signal?: AbortSignal,
  ): Promise<AdminSystemWalletResponse> {
    const envelope = await this.request<
      ApiSuccessResponse<AdminSystemWalletResponse>
    >('/api/v1/admin/wallet/system', { method: 'GET', signal });
    return envelope.data;
  }

  public async listAdminAuditLogs(
    query: Record<string, string | number | undefined> = {},
    signal?: AbortSignal,
  ): Promise<AdminListResponse<AdminAuditLogItem>> {
    const queryString = buildQueryString(query);
    const envelope = await this.request<
      ApiSuccessResponse<AdminListResponse<AdminAuditLogItem>>
    >(`/api/v1/admin/audit-logs${queryString}`, { method: 'GET', signal });
    return envelope.data;
  }

  public async uploadAdminImage(
    payload: UploadImagePayload,
    signal?: AbortSignal,
  ): Promise<UploadImageResponse> {
    const envelope = await this.request<
      ApiSuccessResponse<UploadImageResponse>
    >('/api/v1/admin/uploads/image', { method: 'POST', body: payload, signal });
    return envelope.data;
  }

  public async listAdminStaffInvites(
    signal?: AbortSignal,
  ): Promise<StaffInviteItem[]> {
    const envelope = await this.request<ApiSuccessResponse<StaffInviteItem[]>>(
      '/api/v1/admin/staff/invites',
      { method: 'GET', signal },
    );
    return envelope.data;
  }

  public async inviteAdminStaffOperator(
    payload: InviteStaffOperatorPayload,
    signal?: AbortSignal,
  ): Promise<InviteStaffOperatorResponse> {
    const envelope = await this.request<
      ApiSuccessResponse<InviteStaffOperatorResponse>
    >('/api/v1/admin/staff/invites', { method: 'POST', body: payload, signal });
    return envelope.data;
  }

  public async revokeAdminStaffInvite(
    inviteId: string,
    signal?: AbortSignal,
  ): Promise<StaffInviteItem> {
    const envelope = await this.request<ApiSuccessResponse<StaffInviteItem>>(
      `/api/v1/admin/staff/invites/${encodeURIComponent(inviteId)}`,
      { method: 'DELETE', signal },
    );
    return envelope.data;
  }

  public async verifyStaffInvite(
    token: string,
    signal?: AbortSignal,
  ): Promise<VerifyStaffInviteResponse> {
    const queryString = buildQueryString({ token });
    const envelope = await this.request<
      ApiSuccessResponse<VerifyStaffInviteResponse>
    >(`/api/v1/admin/staff/invites/verify${queryString}`, {
      method: 'GET',
      signal,
    });
    return envelope.data;
  }

  public async acceptStaffInvite(
    payload: AcceptStaffInvitePayload,
    signal?: AbortSignal,
  ): Promise<AcceptStaffInviteResponse> {
    const envelope = await this.request<
      ApiSuccessResponse<AcceptStaffInviteResponse>
    >('/api/v1/admin/staff/invites/accept', {
      method: 'POST',
      body: payload,
      signal,
    });
    return envelope.data;
  }

  public async getMyFarmerVerification(
    signal?: AbortSignal,
  ): Promise<MyFarmerVerificationResponse> {
    const envelope = await this.request<
      ApiSuccessResponse<MyFarmerVerificationResponse>
    >('/api/v1/verification/farmer', { method: 'GET', signal });
    return envelope.data;
  }

  public async submitFarmerApplication(
    payload: SubmitFarmerApplicationPayload,
    signal?: AbortSignal,
  ): Promise<MyFarmerVerificationResponse> {
    const envelope = await this.request<
      ApiSuccessResponse<MyFarmerVerificationResponse>
    >('/api/v1/verification/farmer', {
      method: 'POST',
      body: payload,
      signal,
    });
    return envelope.data;
  }

  public async listAdminFarmerApplications(
    query: Record<string, string | number | undefined> = {},
    signal?: AbortSignal,
  ): Promise<AdminListResponse<FarmerApplicationItem>> {
    const queryString = buildQueryString(query);
    const envelope = await this.request<
      ApiSuccessResponse<AdminListResponse<FarmerApplicationItem>>
    >(`/api/v1/admin/farmer-applications${queryString}`, {
      method: 'GET',
      signal,
    });
    return envelope.data;
  }

  public async reviewAdminFarmerApplication(
    applicationId: string,
    payload: ReviewFarmerApplicationPayload,
    signal?: AbortSignal,
  ): Promise<FarmerApplicationItem> {
    const envelope = await this.request<
      ApiSuccessResponse<FarmerApplicationItem>
    >(
      `/api/v1/admin/farmer-applications/${encodeURIComponent(applicationId)}/review`,
      { method: 'PATCH', body: payload, signal },
    );
    return envelope.data;
  }
}

export function createAgrochordApiClient(
  config: ApiClientConfig,
): AgrochordApiClient {
  return new AgrochordApiClient(config);
}
