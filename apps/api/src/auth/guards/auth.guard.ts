import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  ALLOW_UNVERIFIED_EMAIL_KEY,
  type AuthRequest,
  IS_PUBLIC_KEY,
  REQUIRE_FRESH_SESSION_KEY,
} from '../auth.types';
import { BetterAuthService } from '../better-auth.service';

@Injectable()
export class AuthGuard implements CanActivate {
  public constructor(
    private readonly reflector: Reflector,
    private readonly betterAuthService: BetterAuthService,
  ) {}

  public async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthRequest>();
    const requireFreshSession = this.reflector.getAllAndOverride<boolean>(
      REQUIRE_FRESH_SESSION_KEY,
      [context.getHandler(), context.getClass()],
    );

    const sessionResult = await this.betterAuthService.getSession(
      request.headers,
      { disableCookieCache: Boolean(requireFreshSession) },
    );

    if (!sessionResult) {
      throw new UnauthorizedException({
        error: 'UNAUTHORIZED',
        message: 'Authentication required',
      });
    }

    if (!sessionResult.user.isActive) {
      throw new ForbiddenException({
        error: 'ACCOUNT_DISABLED',
        message: 'This account has been deactivated',
      });
    }

    const allowUnverifiedEmail = this.reflector.getAllAndOverride<boolean>(
      ALLOW_UNVERIFIED_EMAIL_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!allowUnverifiedEmail && !sessionResult.user.emailVerified) {
      throw new ForbiddenException({
        error: 'EMAIL_NOT_VERIFIED',
        message: 'Please verify your email address before continuing',
      });
    }

    request.authUser = sessionResult.user;
    request.authSession = sessionResult.session;
    return true;
  }
}
