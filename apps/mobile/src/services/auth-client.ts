import { expoClient } from '@better-auth/expo/client';
import { emailOTPClient } from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const DEFAULT_API_BASE_URL =
  Platform.OS === 'android'
    ? 'http://10.0.2.2:4000'
    : 'http://localhost:4000';

const SESSION_FETCH_TIMEOUT_MS = 10000;
const DEFAULT_AUTH_TIMEOUT_MS = 20000;

export const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_URL?.trim() || DEFAULT_API_BASE_URL
).replace(/\/+$/, '');

async function fetchWithTimeout(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  const urlText = typeof input === 'string' ? input : input.toString();
  const timeoutMs = urlText.includes('/get-session')
    ? SESSION_FETCH_TIMEOUT_MS
    : DEFAULT_AUTH_TIMEOUT_MS;

  const controller = new AbortController();
  const timeoutHandle = setTimeout(() => controller.abort(), timeoutMs);

  const upstreamSignal = init?.signal;
  const handleUpstreamAbort = () => controller.abort();
  if (upstreamSignal) {
    if (upstreamSignal.aborted) {
      controller.abort();
    } else {
      upstreamSignal.addEventListener('abort', handleUpstreamAbort, {
        once: true,
      });
    }
  }

  try {
    return await fetch(input, {
      ...init,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeoutHandle);
    upstreamSignal?.removeEventListener('abort', handleUpstreamAbort);
  }
}

export const authClient = createAuthClient({
  baseURL: API_BASE_URL,
  fetchOptions: {
    customFetchImpl: fetchWithTimeout,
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

export function isRequestTimeoutError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }

  const normalizedMessage = error.message.toLowerCase();
  return (
    error.name === 'AbortError' ||
    normalizedMessage.includes('aborted') ||
    normalizedMessage.includes('timeout')
  );
}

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
