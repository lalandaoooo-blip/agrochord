import { AgrochordApiClient } from '@agrochord/api-client';

export const agrochordWebApiClient = new AgrochordApiClient({
  baseUrl: '',
  credentials: 'include',
});

export interface WebSessionUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  firstName?: string;
  lastName?: string;
  image?: string | null;
}

export interface WebSessionPayload {
  user: WebSessionUser;
  session: {
    id: string;
    userId: string;
    expiresAt: string;
  };
}

export async function fetchWebAuthSession(): Promise<WebSessionPayload | null> {
  try {
    const response = await fetch('/api/auth/get-session', {
      method: 'GET',
      credentials: 'include',
      headers: {
        Accept: 'application/json',
      },
    });
    if (!response.ok) {
      return null;
    }
    const payload: unknown = await response.json();
    if (
      typeof payload === 'object' &&
      payload !== null &&
      'user' in payload &&
      payload.user !== null
    ) {
      return payload as WebSessionPayload;
    }
    return null;
  } catch {
    return null;
  }
}
