import { createAgrochordApiClient } from '@agrochord/api-client';
import type { UserRole } from '@agrochord/types';

export interface AdminSessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  image?: string | null;
}

export interface AdminSessionPayload {
  user: AdminSessionUser;
}

export const adminApiClient = createAgrochordApiClient({
  baseUrl: '',
  credentials: 'include',
});

export async function fetchAdminSession(): Promise<AdminSessionPayload | null> {
  const response = await fetch('/api/auth/get-session', {
    method: 'GET',
    credentials: 'include',
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    return null;
  }
  const payload = (await response.json()) as {
    user?: Partial<AdminSessionUser>;
  } | null;
  if (!payload?.user?.id || !payload.user.email) {
    return null;
  }
  return {
    user: {
      id: payload.user.id,
      name: payload.user.name ?? payload.user.email,
      email: payload.user.email,
      role: (payload.user.role ?? 'INVESTOR') as UserRole,
      image: payload.user.image ?? null,
    },
  };
}

export const ADMIN_QUERY_KEYS = {
  session: ['admin', 'session'] as const,
  overview: ['admin', 'overview'] as const,
  assets: ['admin', 'assets'] as const,
  holdings: (search: string, status: string) =>
    ['admin', 'holdings', search, status] as const,
  farmUpdates: (search: string) => ['admin', 'farm-updates', search] as const,
  orders: (search: string, status: string) =>
    ['admin', 'orders', search, status] as const,
  users: (search: string, status: string) =>
    ['admin', 'users', search, status] as const,
  systemWallet: ['admin', 'system-wallet'] as const,
  auditLogs: (search: string) => ['admin', 'audit-logs', search] as const,
};
