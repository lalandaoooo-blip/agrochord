import { useQuery } from '@tanstack/react-query';
import type { HealthCheckResponse } from '@agrochord/types';
import { agrochordApiClient } from '@/services/api-client';

export function useApiHealth() {
  return useQuery<HealthCheckResponse>({
    queryKey: ['api-health'],
    queryFn: ({ signal }) => agrochordApiClient.getHealthStatus(signal),
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

