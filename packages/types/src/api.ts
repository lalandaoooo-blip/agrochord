import type { KycStatus, UserRole } from './enums';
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
