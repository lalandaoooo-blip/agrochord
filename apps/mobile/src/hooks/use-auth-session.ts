import {
  type QueryClient,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { authClient } from '@/services/auth-client';
import {
  type AuthSessionData,
  type AuthSessionUser,
  clearStoredAuthSession,
  hydrateLocalAuthState,
  type LocalAuthHydrationState,
  normalizeAuthSessionData,
  readStoredAuthSession,
  saveStoredAuthSession,
} from '@/services/session-storage';

export const AUTH_SESSION_QUERY_KEY = ['auth-session'] as const;

export type { AuthSessionData, AuthSessionUser };

let cachedHydrationState: LocalAuthHydrationState | null = null;
let pendingHydrationPromise: Promise<LocalAuthHydrationState> | null = null;
const hydrationListeners = new Set<(state: LocalAuthHydrationState) => void>();

function setCachedHydrationState(nextState: LocalAuthHydrationState): void {
  cachedHydrationState = nextState;
  for (const listener of hydrationListeners) {
    listener(nextState);
  }
}

function getLocalHydrationPromise(): Promise<LocalAuthHydrationState> {
  if (cachedHydrationState) {
    return Promise.resolve(cachedHydrationState);
  }
  if (!pendingHydrationPromise) {
    pendingHydrationPromise = hydrateLocalAuthState()
      .then((resolvedState) => {
        setCachedHydrationState(resolvedState);
        return resolvedState;
      })
      .finally(() => {
        pendingHydrationPromise = null;
      });
  }
  return pendingHydrationPromise;
}

export async function persistAuthSession(
  queryClient: QueryClient,
  rawSession: Parameters<typeof normalizeAuthSessionData>[0],
): Promise<AuthSessionData | null> {
  const normalized = normalizeAuthSessionData(rawSession);
  if (!normalized) {
    return null;
  }

  await queryClient.cancelQueries({ queryKey: AUTH_SESSION_QUERY_KEY });
  setCachedHydrationState({
    session: normalized,
    hasStoredCookie: true,
  });
  await saveStoredAuthSession(normalized);
  queryClient.setQueryData<AuthSessionData | null>(
    AUTH_SESSION_QUERY_KEY,
    normalized,
  );
  return normalized;
}

export async function clearAuthSession(
  queryClient: QueryClient,
): Promise<void> {
  setCachedHydrationState({
    session: null,
    hasStoredCookie: false,
  });
  await clearStoredAuthSession();
  queryClient.setQueryData<AuthSessionData | null>(
    AUTH_SESSION_QUERY_KEY,
    null,
  );
}

async function resolvePreservedSession(
  queryClient: QueryClient,
): Promise<AuthSessionData | null> {
  const cachedInQuery = queryClient.getQueryData<AuthSessionData | null>(
    AUTH_SESSION_QUERY_KEY,
  );
  if (cachedInQuery) {
    return cachedInQuery;
  }
  if (cachedHydrationState?.session) {
    return cachedHydrationState.session;
  }
  return readStoredAuthSession();
}

async function revalidateAuthSession(
  queryClient: QueryClient,
): Promise<AuthSessionData | null> {
  const localState = await getLocalHydrationPromise();

  if (
    Platform.OS !== 'web' &&
    !localState.hasStoredCookie &&
    !queryClient.getQueryData<AuthSessionData | null>(AUTH_SESSION_QUERY_KEY)
  ) {
    return null;
  }

  try {
    const response = await authClient.getSession();

    if (response.error) {
      if (response.error.status === 401) {
        await clearStoredAuthSession();
        setCachedHydrationState({ session: null, hasStoredCookie: false });
        return null;
      }

      return resolvePreservedSession(queryClient);
    }

    const normalized = normalizeAuthSessionData(response.data);
    if (!normalized) {
      await clearStoredAuthSession();
      setCachedHydrationState({ session: null, hasStoredCookie: false });
      return null;
    }

    setCachedHydrationState({ session: normalized, hasStoredCookie: true });
    await saveStoredAuthSession(normalized);
    return normalized;
  } catch (error: unknown) {
    if (__DEV__) {
      console.warn('[Agrochord Network] revalidateAuthSession:', error);
    }
    return resolvePreservedSession(queryClient);
  }
}

export function useAuthSession() {
  const queryClient = useQueryClient();
  const [hydrationState, setHydrationState] =
    useState<LocalAuthHydrationState | null>(() => cachedHydrationState);

  useEffect(() => {
    const handleHydrationChange = (nextState: LocalAuthHydrationState) => {
      setHydrationState(nextState);
    };
    hydrationListeners.add(handleHydrationChange);

    if (hydrationState) {
      if (
        hydrationState.session &&
        queryClient.getQueryData<AuthSessionData | null>(
          AUTH_SESSION_QUERY_KEY,
        ) === undefined
      ) {
        queryClient.setQueryData<AuthSessionData | null>(
          AUTH_SESSION_QUERY_KEY,
          hydrationState.session,
        );
      }
      return () => {
        hydrationListeners.delete(handleHydrationChange);
      };
    }

    let isMounted = true;
    void getLocalHydrationPromise().then((resolvedState) => {
      if (!isMounted) {
        return;
      }
      if (
        resolvedState.session &&
        queryClient.getQueryData<AuthSessionData | null>(
          AUTH_SESSION_QUERY_KEY,
        ) === undefined
      ) {
        queryClient.setQueryData<AuthSessionData | null>(
          AUTH_SESSION_QUERY_KEY,
          resolvedState.session,
        );
      }
      setHydrationState(resolvedState);
    });

    return () => {
      isMounted = false;
      hydrationListeners.delete(handleHydrationChange);
    };
  }, [hydrationState, queryClient]);

  useEffect(() => {
    const sessionSignalAtom = authClient.$store.atoms.$sessionSignal;
    if (!sessionSignalAtom) {
      return undefined;
    }

    return sessionSignalAtom.listen(() => {
      void queryClient.invalidateQueries({ queryKey: AUTH_SESSION_QUERY_KEY });
    });
  }, [queryClient]);

  const isLocalHydrated = hydrationState !== null;
  const shouldRevalidateInBackground =
    isLocalHydrated &&
    (Platform.OS === 'web' ||
      hydrationState.hasStoredCookie ||
      Boolean(hydrationState.session));

  const query = useQuery<AuthSessionData | null>({
    queryKey: AUTH_SESSION_QUERY_KEY,
    queryFn: () => revalidateAuthSession(queryClient),
    enabled: shouldRevalidateInBackground,
    staleTime: 60_000,
    retry: false,
    refetchOnWindowFocus: false,
  });

  const needsFallbackNetworkCheck =
    isLocalHydrated &&
    hydrationState.hasStoredCookie &&
    !hydrationState.session;

  const resolvedData =
    query.data !== undefined ? query.data : (hydrationState?.session ?? null);

  return {
    data: resolvedData,
    isLocalHydrated,
    needsFallbackNetworkCheck,
    isPending: !isLocalHydrated || (needsFallbackNetworkCheck && query.isPending),
    refetch: query.refetch,
  };
}
