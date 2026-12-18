import type {
  ApiErrorResponse,
  ApiSuccessResponse,
  AssetsListQuery,
  AssetsListResponse,
  CancelListingResult,
  CatalogAssetDetail,
  ChangeLandPlanPayload,
  CreateBankAccountPayload,
  CreateLandSubscriptionPayload,
  CurrentUserProfile,
  DashboardSummaryResponse,
  DeleteCurrentUserAccountPayload,
  DeleteCurrentUserAccountResult,
  DeliverHoldingPayload,
  FulfillmentMutationResult,
  FulfillmentOrderItem,
  HealthCheckResponse,
  HoldingDetail,
  HoldingsListQuery,
  HoldingsListResponse,
  LandPlanItem,
  LandSubscriptionItem,
  LandSubscriptionMutationResult,
  MyLandSubscriptionsResponse,
  NigerianBankOption,
  PaginatedResponse,
  ProcessHoldingPayload,
  PurchaseAssetPayload,
  PurchaseHoldingResult,
  RenewLandSubscriptionPayload,
  ReturnsListResponse,
  SavedBankAccountItem,
  SellHoldingPayload,
  SellHoldingResult,
  UpdateCurrentUserProfilePayload,
  UpdateLandSubscriptionPayload,
  WalletLedgerTransactionItem,
  WalletSummaryResponse,
  WalletTransactionsQuery,
  YieldPayoutItem,
} from '@agrochord/types';

export interface ApiClientConfig {
  baseUrl: string;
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
  private readonly getAccessToken?: () => Promise<string | null> | string | null;
  private readonly getHeaders?: () =>
    | Promise<Record<string, string | undefined>>
    | Record<string, string | undefined>;
  private readonly onUnauthorized?: () => void | Promise<void>;
  private readonly fetchImpl: typeof fetch;

  public constructor(config: ApiClientConfig) {
    this.baseUrl = config.baseUrl.replace(/\/+$/, '');
    this.getAccessToken = config.getAccessToken;
    this.getHeaders = config.getHeaders;
    this.onUnauthorized = config.onUnauthorized;
    this.fetchImpl = config.fetchImpl ?? fetch;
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

    const response = await this.fetchImpl(url, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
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
}

export function createAgrochordApiClient(
  config: ApiClientConfig,
): AgrochordApiClient {
  return new AgrochordApiClient(config);
}
