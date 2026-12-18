import { createAgrochordApiClient } from '@agrochord/api-client';
import { API_BASE_URL, authClient } from '@/services/auth-client';
import { mobileFetch } from '@/services/network';

export { API_BASE_URL };

type UnauthorizedListener = () => void | Promise<void>;

const unauthorizedListeners = new Set<UnauthorizedListener>();

export function subscribeUnauthorizedResponse(
  listener: UnauthorizedListener,
): () => void {
  unauthorizedListeners.add(listener);
  return () => {
    unauthorizedListeners.delete(listener);
  };
}

export const agrochordApiClient = createAgrochordApiClient({
  baseUrl: API_BASE_URL,
  fetchImpl: mobileFetch,
  getHeaders: async () => {
    const cookieHeader = await authClient.getCookie();
    return cookieHeader ? { Cookie: cookieHeader } : {};
  },
  onUnauthorized: () => {
    for (const listener of unauthorizedListeners) {
      void Promise.resolve(listener()).catch(() => undefined);
    }
  },
});
