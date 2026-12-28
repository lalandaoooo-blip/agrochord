import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { KycStatus, UserRole } from '@agrochord/types';
import { expo } from '@better-auth/expo';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { APIError } from 'better-auth/api';
import { fromNodeHeaders, toNodeHandler } from 'better-auth/node';
import { emailOTP } from 'better-auth/plugins';
import type { IncomingHttpHeaders } from 'node:http';
import type { ValidatedEnv } from '../config/env.validation';
import { PrismaService } from '../database/prisma.service';
import type {
  AuthenticatedSession,
  AuthenticatedUser,
  AuthSessionResult,
} from './auth.types';
import { EmailService } from './email.service';

interface SessionLookupOptions {
  disableCookieCache?: boolean;
}

function parseOriginList(rawOrigins: string): string[] {
  return rawOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);
}

function isUserRole(value: unknown): value is UserRole {
  return (
    typeof value === 'string' &&
    Object.values(UserRole).includes(value as UserRole)
  );
}

function isKycStatus(value: unknown): value is KycStatus {
  return (
    typeof value === 'string' &&
    Object.values(KycStatus).includes(value as KycStatus)
  );
}

function splitFullName(fullName: string): { firstName: string; lastName: string } {
  const trimmedName = fullName.trim();
  if (trimmedName.length === 0) {
    return { firstName: '', lastName: '' };
  }

  const parts = trimmedName.split(/\s+/);
  const firstName = parts[0] ?? '';
  const lastName = parts.slice(1).join(' ');
  return { firstName, lastName };
}

@Injectable()
export class BetterAuthService {
  private readonly logger = new Logger(BetterAuthService.name);
  public readonly auth: ReturnType<typeof this.createBetterAuthInstance>;

  public constructor(
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService<ValidatedEnv, true>,
    private readonly emailService: EmailService,
  ) {
    this.auth = this.createBetterAuthInstance();
  }

  private createBetterAuthInstance() {
    const secret = this.configService.get('BETTER_AUTH_SECRET', { infer: true });
    const baseURL = this.configService.get('BETTER_AUTH_URL', { infer: true });
    const nodeEnv = this.configService.get('NODE_ENV', { infer: true });
    const trustedOriginsRaw = this.configService.get('TRUSTED_ORIGINS', {
      infer: true,
    });
    const corsOriginsRaw = this.configService.get('CORS_ORIGINS', {
      infer: true,
    });

    const devOrigins =
      nodeEnv !== 'production'
        ? [
            'exp://*',
            'http://localhost:*',
            'http://127.0.0.1:*',
          ]
        : [];

    const trustedOrigins = Array.from(
      new Set([
        'agrochord://',
        'https://agrochord.com',
        'https://www.agrochord.com',
        'https://admin.agrochord.com',
        ...parseOriginList(trustedOriginsRaw),
        ...parseOriginList(corsOriginsRaw),
        ...devOrigins,
      ]),
    );

    return betterAuth({
      appName: 'Agrochord',
      secret,
      baseURL,
      basePath: '/api/auth',
      trustedOrigins,
      advanced: {
        ipAddress: {
          ipAddressHeaders: ['x-client-ip', 'x-forwarded-for'],
        },
      },
      rateLimit: {
        enabled: true,
        window: 60,
        max: 60,
        storage: 'memory',
        customRules: {
          '/sign-in/email': { window: 60, max: 10 },
          '/sign-up/email': { window: 60, max: 5 },
          '/email-otp/send-verification-otp': { window: 60, max: 5 },
          '/email-otp/verify-email': { window: 60, max: 5 },
          '/email-otp/check-verification-otp': { window: 60, max: 5 },
          '/email-otp/request-password-reset': { window: 60, max: 5 },
          '/email-otp/reset-password': { window: 60, max: 5 },
          '/change-password': { window: 60, max: 5 },
          '/get-session': { window: 60, max: 120 },
        },
      },
      database: prismaAdapter(this.prismaService, {
        provider: 'postgresql',
      }),
      emailAndPassword: {
        enabled: true,
        requireEmailVerification: true,
        minPasswordLength: 8,
        maxPasswordLength: 128,
      },
      emailVerification: {
        autoSignInAfterVerification: true,
      },
      session: {
        expiresIn: 60 * 60 * 24 * 7,
        updateAge: 60 * 60 * 24,
        cookieCache: {
          enabled: true,
          maxAge: 5 * 60,
          strategy: 'compact',
        },
      },
      user: {
        additionalFields: {
          firstName: {
            type: 'string',
            required: false,
            defaultValue: '',
            input: true,
          },
          lastName: {
            type: 'string',
            required: false,
            defaultValue: '',
            input: true,
          },
          phoneNumber: {
            type: 'string',
            required: false,
            input: true,
          },
          role: {
            type: 'string',
            required: false,
            defaultValue: UserRole.INVESTOR,
            input: false,
          },
          kycStatus: {
            type: 'string',
            required: false,
            defaultValue: KycStatus.UNVERIFIED,
            input: false,
          },
          isActive: {
            type: 'boolean',
            required: false,
            defaultValue: true,
            input: false,
          },
        },
      },
      plugins: [
        expo(),
        emailOTP({
          otpLength: 6,
          expiresIn: 600,
          allowedAttempts: 5,
          sendVerificationOnSignUp: true,
          overrideDefaultEmailVerification: true,
          sendVerificationOTP: async ({ email, otp, type }) => {
            await this.emailService.sendOtpEmail({ email, otp, type });
          },
        }),
      ],
      databaseHooks: {
        user: {
          create: {
            before: async (userRecord) => {
              const incomingRecord = userRecord as Record<string, unknown>;
              const rawFirstName =
                typeof incomingRecord.firstName === 'string'
                  ? incomingRecord.firstName.trim()
                  : '';
              const rawLastName =
                typeof incomingRecord.lastName === 'string'
                  ? incomingRecord.lastName.trim()
                  : '';
              const rawName =
                typeof userRecord.name === 'string'
                  ? userRecord.name.trim()
                  : '';

              const splitName = splitFullName(rawName);
              const firstName = rawFirstName || splitName.firstName;
              const lastName = rawLastName || splitName.lastName;
              const resolvedName =
                rawName || `${firstName} ${lastName}`.trim() || userRecord.email;

              const rawPhone =
                typeof incomingRecord.phoneNumber === 'string'
                  ? incomingRecord.phoneNumber.trim()
                  : '';

              return {
                data: {
                  ...userRecord,
                  name: resolvedName,
                  firstName,
                  lastName,
                  phoneNumber: rawPhone.length > 0 ? rawPhone : null,
                  role: UserRole.INVESTOR,
                  kycStatus: KycStatus.UNVERIFIED,
                  isActive: true,
                },
              };
            },
            after: async (createdUser) => {
              try {
                await this.prismaService.wallet.upsert({
                  where: { userId: createdUser.id },
                  update: {},
                  create: {
                    userId: createdUser.id,
                    currency: 'NGN',
                    availableBalanceKobo: 0n,
                    lockedBalanceKobo: 0n,
                  },
                });
              } catch (error: unknown) {
                const message =
                  error instanceof Error
                    ? error.message
                    : 'Unknown wallet provisioning error';
                this.logger.error(
                  `Failed to auto-provision NGN wallet for user ${createdUser.id}: ${message}`,
                );
                throw error;
              }
            },
          },
        },
        session: {
          create: {
            before: async (sessionRecord) => {
              const userRecord = await this.prismaService.user.findUnique({
                where: { id: sessionRecord.userId },
                select: { isActive: true },
              });

              if (userRecord && !userRecord.isActive) {
                throw new APIError('FORBIDDEN', {
                  message: 'This account has been deactivated.',
                });
              }

              return { data: sessionRecord };
            },
          },
        },
      },
    });
  }

  public getNodeHandler() {
    return toNodeHandler(this.auth);
  }

  public async getSession(
    headers: IncomingHttpHeaders,
    options?: SessionLookupOptions,
  ): Promise<AuthSessionResult | null> {
    const rawSession = await this.auth.api.getSession({
      headers: fromNodeHeaders(headers),
      ...(options?.disableCookieCache
        ? { query: { disableCookieCache: true } }
        : {}),
    });

    if (!rawSession) {
      return null;
    }

    const userRecord = rawSession.user as Record<string, unknown>;
    const sessionRecord = rawSession.session;

    const authenticatedUser: AuthenticatedUser = {
      id: rawSession.user.id,
      name: rawSession.user.name,
      email: rawSession.user.email,
      emailVerified: Boolean(rawSession.user.emailVerified),
      image: rawSession.user.image ?? null,
      firstName:
        typeof userRecord.firstName === 'string' ? userRecord.firstName : '',
      lastName:
        typeof userRecord.lastName === 'string' ? userRecord.lastName : '',
      phoneNumber:
        typeof userRecord.phoneNumber === 'string'
          ? userRecord.phoneNumber
          : null,
      role: isUserRole(userRecord.role) ? userRecord.role : UserRole.INVESTOR,
      kycStatus: isKycStatus(userRecord.kycStatus)
        ? userRecord.kycStatus
        : KycStatus.UNVERIFIED,
      isActive:
        typeof userRecord.isActive === 'boolean' ? userRecord.isActive : true,
    };

    const authenticatedSession: AuthenticatedSession = {
      id: sessionRecord.id,
      token: sessionRecord.token,
      userId: sessionRecord.userId,
      expiresAt: new Date(sessionRecord.expiresAt),
      ipAddress: sessionRecord.ipAddress ?? null,
      userAgent: sessionRecord.userAgent ?? null,
    };

    return {
      user: authenticatedUser,
      session: authenticatedSession,
    };
  }
}
