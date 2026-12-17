import type { KycStatus, UserRole } from '@agrochord/types';
import type { Request } from 'express';

export const IS_PUBLIC_KEY = 'agrochord:isPublic';
export const ALLOW_UNVERIFIED_EMAIL_KEY = 'agrochord:allowUnverifiedEmail';
export const REQUIRE_FRESH_SESSION_KEY = 'agrochord:requireFreshSession';
export const ROLES_KEY = 'agrochord:roles';

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  firstName: string;
  lastName: string;
  phoneNumber: string | null;
  role: UserRole;
  kycStatus: KycStatus;
  isActive: boolean;
}

export interface AuthenticatedSession {
  id: string;
  token: string;
  userId: string;
  expiresAt: Date;
  ipAddress: string | null;
  userAgent: string | null;
}

export interface AuthSessionResult {
  user: AuthenticatedUser;
  session: AuthenticatedSession;
}

export interface AuthRequest extends Request {
  authUser?: AuthenticatedUser;
  authSession?: AuthenticatedSession;
}
