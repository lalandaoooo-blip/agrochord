import type {
  ApiErrorResponse,
  ApiSuccessResponse,
  HealthCheckResponse,
} from '@agrochord/types';

export interface ApiClientConfig {
  baseUrl: string;
  getAccessToken?: () => Promise<string | null> | string | null;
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

function isErrorPayload(payload: unknown): payload is ApiErrorResponse {
  if (typeof payload !== 'object' || payload === null) {
    return false;
  }

  return 'success' in payload && payload.success === false;
}

export class AgrochordApiClient {
  private readonly baseUrl: string;
  private readonly getAccessToken?: () => Promise<string | null> | string | null;

  public constructor(config: ApiClientConfig) {
    this.baseUrl = config.baseUrl.replace(/\/+$/, '');
    this.getAccessToken = config.getAccessToken;
  }

  public async request<TResponse>(
    path: string,
    options: RequestOptions = {},
  ): Promise<TResponse> {
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    const url = `${this.baseUrl}${normalizedPath}`;
    const headers: Record<string, string> = {
      Accept: 'application/json',
      ...options.headers,
    };

    if (options.body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }

    if (this.getAccessToken) {
      const token = await this.getAccessToken();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    const response = await fetch(url, {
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

  public async getHealthStatus(signal?: AbortSignal): Promise<HealthCheckResponse> {
    const envelope = await this.request<ApiSuccessResponse<HealthCheckResponse>>(
      '/api/v1/health',
      { signal },
    );
    return envelope.data;
  }
}

export function createAgrochordApiClient(config: ApiClientConfig): AgrochordApiClient {
  return new AgrochordApiClient(config);
}

