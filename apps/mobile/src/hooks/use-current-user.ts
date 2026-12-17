import type { CurrentUserProfile } from '@agrochord/types';
import { useQuery } from '@tanstack/react-query';
import { useAuthSession } from '@/hooks/use-auth-session';
import { agrochordApiClient } from '@/services/api-client';

export const CURRENT_USER_QUERY_KEY = ['current-user'] as const;

export function useCurrentUser() {
  const { data: sessionData } = useAuthSession();
  const isVerifiedUser = Boolean(sessionData?.user?.emailVerified);

  return useQuery<CurrentUserProfile>({
    queryKey: CURRENT_USER_QUERY_KEY,
    queryFn: ({ signal }) => agrochordApiClient.getCurrentUser(signal),
    enabled: isVerifiedUser,
    staleTime: 60_000,
    retry: 1,
  });
}
