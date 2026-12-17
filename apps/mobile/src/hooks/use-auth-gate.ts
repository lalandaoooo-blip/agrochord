import { useQueryClient } from '@tanstack/react-query';
import { useRootNavigationState, useRouter, useSegments } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { clearAuthSession, useAuthSession } from '@/hooks/use-auth-session';
import { CURRENT_USER_QUERY_KEY } from '@/hooks/use-current-user';
import { subscribeUnauthorizedResponse } from '@/services/api-client';

const COOKIE_FALLBACK_WAIT_MS = 2500;
const REDIRECT_SETTLE_FALLBACK_MS = 400;

export function useAuthGate() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const segments = useSegments();
  const rootNavigationState = useRootNavigationState();
  const {
    data: sessionData,
    isLocalHydrated,
    needsFallbackNetworkCheck,
    isPending: isSessionPending,
  } = useAuthSession();

  const [isGateReady, setIsGateReady] = useState(false);
  const [hasFallbackTimedOut, setHasFallbackTimedOut] = useState(false);
  const hasCompletedInitialGateRef = useRef(false);
  const hasDispatchedInitialWelcomeRef = useRef(false);
  const hasDispatchedTabsRedirectRef = useRef(false);
  const pendingUnauthenticatedRouteRef = useRef<
    '/(auth)/welcome' | '/(auth)/sign-in'
  >('/(auth)/welcome');
  const isHandlingUnauthorizedRef = useRef(false);

  const isNavigationReady = Boolean(rootNavigationState?.key);
  const topSegment = segments[0];
  const nestedAuthScreen = segments[1];
  const isInAuthGroup = topSegment === '(auth)';
  const isOnWelcome = isInAuthGroup && nestedAuthScreen === 'welcome';
  const isOnVerifyEmail = isInAuthGroup && nestedAuthScreen === 'verify-email';

  const isInAuthGroupRef = useRef(isInAuthGroup);
  isInAuthGroupRef.current = isInAuthGroup;

  useEffect(() => {
    if (!needsFallbackNetworkCheck) {
      return;
    }

    const timer = setTimeout(() => {
      setHasFallbackTimedOut(true);
    }, COOKIE_FALLBACK_WAIT_MS);

    return () => {
      clearTimeout(timer);
    };
  }, [needsFallbackNetworkCheck]);

  useEffect(() => {
    return subscribeUnauthorizedResponse(async () => {
      if (isHandlingUnauthorizedRef.current || isInAuthGroupRef.current) {
        return;
      }

      isHandlingUnauthorizedRef.current = true;
      pendingUnauthenticatedRouteRef.current = '/(auth)/sign-in';
      hasDispatchedTabsRedirectRef.current = false;
      queryClient.removeQueries({ queryKey: CURRENT_USER_QUERY_KEY });
      await clearAuthSession(queryClient);
    });
  }, [queryClient]);

  useEffect(() => {
    if (!isNavigationReady || !isLocalHydrated) {
      return;
    }

    if (needsFallbackNetworkCheck && isSessionPending && !hasFallbackTimedOut) {
      return;
    }

    if (isInAuthGroup) {
      isHandlingUnauthorizedRef.current = false;
      pendingUnauthenticatedRouteRef.current = '/(auth)/welcome';
    }

    const activeUser = sessionData?.user;

    if (!activeUser) {
      hasDispatchedTabsRedirectRef.current = false;
      if (!hasCompletedInitialGateRef.current) {
        if (!isOnWelcome) {
          if (!hasDispatchedInitialWelcomeRef.current) {
            hasDispatchedInitialWelcomeRef.current = true;
            router.replace('/(auth)/welcome');
          }
          const settleTimer = setTimeout(() => {
            hasCompletedInitialGateRef.current = true;
            setIsGateReady(true);
          }, REDIRECT_SETTLE_FALLBACK_MS);

          return () => {
            clearTimeout(settleTimer);
          };
        }

        hasCompletedInitialGateRef.current = true;
        setIsGateReady(true);
        return;
      }

      if (!isInAuthGroup) {
        const targetRoute = pendingUnauthenticatedRouteRef.current;
        pendingUnauthenticatedRouteRef.current = '/(auth)/welcome';
        isHandlingUnauthorizedRef.current = false;
        router.replace(targetRoute);
      }
      setIsGateReady(true);
      return;
    }

    isHandlingUnauthorizedRef.current = false;
    pendingUnauthenticatedRouteRef.current = '/(auth)/welcome';

    if (!activeUser.emailVerified) {
      hasDispatchedTabsRedirectRef.current = false;
      hasCompletedInitialGateRef.current = true;
      if (!isOnVerifyEmail) {
        router.replace({
          pathname: '/(auth)/verify-email',
          params: { email: activeUser.email },
        });
      }
      setIsGateReady(true);
      return;
    }

    hasCompletedInitialGateRef.current = true;
    if (isInAuthGroup && !hasDispatchedTabsRedirectRef.current) {
      hasDispatchedTabsRedirectRef.current = true;
      router.replace('/(tabs)');
    }

    setIsGateReady(true);
  }, [
    hasFallbackTimedOut,
    isInAuthGroup,
    isLocalHydrated,
    isNavigationReady,
    isOnVerifyEmail,
    isOnWelcome,
    isSessionPending,
    needsFallbackNetworkCheck,
    router,
    sessionData,
  ]);

  return {
    isGateReady,
    isSessionPending,
    sessionData,
  };
}
