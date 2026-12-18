import { ApiClientError } from '@agrochord/api-client';

export const READ_TIMEOUT_MS = 15000;
export const MUTATION_TIMEOUT_MS = 25000;
export const RETRY_DELAY_MS = 600;

const SAFE_READ_METHODS = new Set(['GET', 'HEAD']);

export function isTimeoutError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }

  const normalizedMessage = error.message.toLowerCase();
  return (
    error.name === 'AbortError' ||
    normalizedMessage.includes('aborted') ||
    normalizedMessage.includes('timeout') ||
    normalizedMessage.includes('timed out')
  );
}

export function isNetworkError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }

  const normalizedMessage = error.message.toLowerCase();
  return (
    normalizedMessage.includes('network request failed') ||
    normalizedMessage.includes('failed to fetch') ||
    normalizedMessage.includes('load failed') ||
    normalizedMessage.includes('network error') ||
    normalizedMessage.includes('could not connect') ||
    normalizedMessage.includes('connection')
  );
}

function waitForDelay(durationMs: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, durationMs);
  });
}

async function performTimedFetch(
  input: RequestInfo | URL,
  init: RequestInit | undefined,
  timeoutMs: number,
): Promise<Response> {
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

export async function mobileFetch(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  const method = (init?.method ?? 'GET').toUpperCase();
  const isSafeRead = SAFE_READ_METHODS.has(method);
  const timeoutMs = isSafeRead ? READ_TIMEOUT_MS : MUTATION_TIMEOUT_MS;
  const maxAttempts = isSafeRead ? 2 : 1;

  for (let attemptIndex = 0; attemptIndex < maxAttempts; attemptIndex += 1) {
    try {
      return await performTimedFetch(input, init, timeoutMs);
    } catch (error: unknown) {
      const hasMoreAttempts = attemptIndex + 1 < maxAttempts;
      const upstreamAborted = Boolean(init?.signal?.aborted);
      const shouldRetry =
        isSafeRead &&
        hasMoreAttempts &&
        !upstreamAborted &&
        (isTimeoutError(error) || isNetworkError(error));

      if (!shouldRetry) {
        throw error;
      }

      await waitForDelay(RETRY_DELAY_MS);
    }
  }

  throw new Error('Request failed unexpectedly');
}

export function classifyRequestError(
  error: unknown,
  context: string,
  fallbackMessage: string,
): string {
  if (__DEV__) {
    console.warn(`[Agrochord Network] ${context}:`, error);
  }

  if (error instanceof ApiClientError) {
    return error.message;
  }

  if (isTimeoutError(error)) {
    return 'The server took too long to respond. Please try again.';
  }

  if (isNetworkError(error)) {
    return 'Could not reach Agrochord servers. Check your internet connection and try again.';
  }

  return fallbackMessage;
}
