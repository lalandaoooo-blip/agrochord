import { expoClient } from '@better-auth/expo/client';
import { emailOTPClient } from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import {
  classifyRequestError,
  isTimeoutError,
  mobileFetch,
} from '@/services/network';

const DEFAULT_API_BASE_URL =
  Platform.OS === 'android'
    ? 'http://10.0.2.2:4000'
    : 'http://localhost:4000';

export const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_URL?.trim() || DEFAULT_API_BASE_URL
).replace(/\/+$/, '');

export const authClient = createAuthClient({
  baseURL: API_BASE_URL,
  fetchOptions: {
    customFetchImpl: mobileFetch,
  },
  plugins: [
    expoClient({
      scheme: 'agrochord',
      storagePrefix: 'agrochord',
      storage: SecureStore,
    }),
    emailOTPClient(),
  ],
});

interface AuthClientErrorShape {
  message?: string | null;
  code?: string | null;
  status?: number | null;
  statusText?: string | null;
}

export { classifyRequestError, isTimeoutError as isRequestTimeoutError };

export function extractAuthErrorMessage(
  error: AuthClientErrorShape | null | undefined,
  fallbackMessage: string,
): string {
  if (error?.message && error.message.trim().length > 0) {
    return error.message.trim();
  }
  return fallbackMessage;
}

export function isUnverifiedEmailError(
  error: AuthClientErrorShape | null | undefined,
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
