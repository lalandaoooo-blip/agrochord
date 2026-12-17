import {
  createParamDecorator,
  ExecutionContext,
  SetMetadata,
  UnauthorizedException,
} from '@nestjs/common';
import type { UserRole } from '@agrochord/types';
import {
  ALLOW_UNVERIFIED_EMAIL_KEY,
  type AuthenticatedUser,
  type AuthRequest,
  IS_PUBLIC_KEY,
  REQUIRE_FRESH_SESSION_KEY,
  ROLES_KEY,
} from '../auth.types';

export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

export const AllowUnverifiedEmail = () =>
  SetMetadata(ALLOW_UNVERIFIED_EMAIL_KEY, true);

export const RequireFreshSession = () =>
  SetMetadata(REQUIRE_FRESH_SESSION_KEY, true);

export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);

export const CurrentUser = createParamDecorator(
  (
    property: keyof AuthenticatedUser | undefined,
    context: ExecutionContext,
  ): AuthenticatedUser | AuthenticatedUser[keyof AuthenticatedUser] => {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    const user = request.authUser;

    if (!user) {
      throw new UnauthorizedException({
        error: 'UNAUTHORIZED',
        message: 'Authenticated user context is missing',
      });
    }

    return property ? user[property] : user;
  },
);
