import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { authClient } from '@/services/auth-client';

const LOCAL_SESSION_STORAGE_KEY = 'agrochord_local_session_v1';

export interface AuthSessionUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string | null;
}

export interface AuthSessionData {
  user: AuthSessionUser;
  session: {
    id: string;
    token: string;
    userId: string;
    expiresAt: string;
  };
}

export interface LocalAuthHydrationState {
  session: AuthSessionData | null;
  hasStoredCookie: boolean;
}

interface RawSessionPayload {
  user?: {
    id?: unknown;
    name?: unknown;
    email?: unknown;
    emailVerified?: unknown;
    image?: unknown;
  } | null;
  session?: {
    id?: unknown;
    token?: unknown;
    userId?: unknown;
    expiresAt?: unknown;
  } | null;
}

function normalizeExpiresAt(rawExpiresAt: unknown): string | null {
  if (rawExpiresAt instanceof Date) {
    return Number.isNaN(rawExpiresAt.getTime())
      ? null
      : rawExpiresAt.toISOString();
  }
  if (typeof rawExpiresAt === 'string' && rawExpiresAt.trim().length > 0) {
    const parsedTime = Date.parse(rawExpiresAt);
    return Number.isNaN(parsedTime) ? null : new Date(parsedTime).toISOString();
  }
  if (typeof rawExpiresAt === 'number' && Number.isFinite(rawExpiresAt)) {
    return new Date(rawExpiresAt).toISOString();
  }
  return null;
}

export function normalizeAuthSessionData(
  payload: RawSessionPayload | null | undefined,
): AuthSessionData | null {
  if (!payload?.user || !payload?.session) {
    return null;
  }

  const userId = payload.user.id;
  const userEmail = payload.user.email;
  const sessionId = payload.session.id;
  const expiresAtIso = normalizeExpiresAt(payload.session.expiresAt);

  if (
    typeof userId !== 'string' ||
    userId.length === 0 ||
    typeof userEmail !== 'string' ||
    userEmail.length === 0 ||
    typeof sessionId !== 'string' ||
    sessionId.length === 0 ||
    !expiresAtIso
  ) {
    return null;
  }

  if (Date.parse(expiresAtIso) <= Date.now()) {
    return null;
  }

  return {
    user: {
      id: userId,
      name: typeof payload.user.name === 'string' ? payload.user.name : '',
      email: userEmail,
      emailVerified: Boolean(payload.user.emailVerified),
      image:
        typeof payload.user.image === 'string' || payload.user.image === null
          ? payload.user.image
          : null,
    },
    session: {
      id: sessionId,
      token:
        typeof payload.session.token === 'string' ? payload.session.token : '',
      userId:
        typeof payload.session.userId === 'string'
          ? payload.session.userId
          : userId,
      expiresAt: expiresAtIso,
    },
  };
}

async function readRawStorageValue(key: string): Promise<string | null> {
  try {
    if (Platform.OS === 'web') {
      return typeof window !== 'undefined'
        ? window.localStorage.getItem(key)
        : null;
    }
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

async function writeRawStorageValue(key: string, value: string): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, value);
      }
      return;
    }
    await SecureStore.setItemAsync(key, value);
  } catch {
    // Ignore storage write errors so auth flow stays responsive
  }
}

async function deleteRawStorageValue(key: string): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(key);
      }
      return;
    }
    await SecureStore.deleteItemAsync(key);
  } catch {
    // Ignore storage delete errors
  }
}

export async function readStoredAuthSession(): Promise<AuthSessionData | null> {
  const rawValue = await readRawStorageValue(LOCAL_SESSION_STORAGE_KEY);
  if (!rawValue) {
    return null;
  }

  try {
    const parsed = JSON.parse(rawValue) as RawSessionPayload;
    const normalized = normalizeAuthSessionData(parsed);
    if (!normalized) {
      await deleteRawStorageValue(LOCAL_SESSION_STORAGE_KEY);
      return null;
    }
    return normalized;
  } catch {
    await deleteRawStorageValue(LOCAL_SESSION_STORAGE_KEY);
    return null;
  }
}

export async function saveStoredAuthSession(
  sessionData: AuthSessionData,
): Promise<void> {
  await writeRawStorageValue(
    LOCAL_SESSION_STORAGE_KEY,
    JSON.stringify(sessionData),
  );
}

export async function clearStoredAuthSession(): Promise<void> {
  await deleteRawStorageValue(LOCAL_SESSION_STORAGE_KEY);
}

export async function hydrateLocalAuthState(): Promise<LocalAuthHydrationState> {
  const [storedSession, cookieHeader] = await Promise.all([
    readStoredAuthSession(),
    authClient.getCookie().catch(() => ''),
  ]);

  const hasStoredCookie =
    typeof cookieHeader === 'string' && cookieHeader.trim().length > 0;

  if (Platform.OS === 'web') {
    return {
      session: storedSession,
      hasStoredCookie: Boolean(storedSession),
    };
  }

  if (!hasStoredCookie) {
    if (storedSession) {
      await clearStoredAuthSession();
    }
    return {
      session: null,
      hasStoredCookie: false,
    };
  }

  return {
    session: storedSession,
    hasStoredCookie: true,
  };
}
