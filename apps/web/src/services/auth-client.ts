import { emailOTPClient } from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';

function resolveWebAuthBaseUrl(): string {
  if (typeof window !== 'undefined' && window.location.origin) {
    return window.location.origin;
  }
  return 'http://localhost:3000';
}

export const webAuthClient = createAuthClient({
  baseURL: resolveWebAuthBaseUrl(),
  basePath: '/api/auth',
  plugins: [emailOTPClient()],
});

export interface WebAuthErrorShape {
  message?: string | null;
  code?: string | null;
  status?: number | null;
  statusText?: string | null;
}

export function extractWebAuthErrorMessage(
  error: WebAuthErrorShape | null | undefined,
  fallbackMessage: string,
): string {
  if (error?.message && error.message.trim().length > 0) {
    return error.message.trim();
  }
  return fallbackMessage;
}

export function isUnverifiedWebEmailError(
  error: WebAuthErrorShape | null | undefined,
): boolean {
  if (!error) {
    return false;
  }
  const normalizedCode = (error.code ?? '').toUpperCase();
  const normalizedMessage = (error.message ?? '').toLowerCase();
  return (
    error.status === 403 &&
    (normalizedCode.includes('EMAIL_NOT_VERIFIED') ||
      normalizedMessage.includes('verify') ||
      normalizedMessage.includes('verified'))
  );
}
