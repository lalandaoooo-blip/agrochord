import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { KycStatus, UserRole } from '@agrochord/types';
import type { DeleteAccountInput, UpdateProfileInput } from '@agrochord/validators';
import { Prisma } from '@prisma/client';
import { verifyPassword } from 'better-auth/crypto';
import { PrismaService } from '../database/prisma.service';

export interface WalletBalanceSummary {
  id: string;
  currency: string;
  availableBalanceKobo: bigint;
  lockedBalanceKobo: bigint;
  totalBalanceKobo: bigint;
}

export interface UserProfileSummary {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  emailVerified: boolean;
  phoneNumber: string | null;
  image: string | null;
  role: UserRole;
  kycStatus: KycStatus;
  isActive: boolean;
  createdAt: string;
  wallet: WalletBalanceSummary;
}

function splitFullName(fullName: string): {
  firstName: string;
  lastName: string;
} {
  const trimmedName = fullName.trim();
  const parts = trimmedName.split(/\s+/).filter(Boolean);
  return {
    firstName: parts[0] ?? '',
    lastName: parts.slice(1).join(' '),
  };
}

@Injectable()
export class UsersService {
  public constructor(private readonly prismaService: PrismaService) {}

  public async getProfileWithWallet(userId: string): Promise<UserProfileSummary> {
    const userRecord = await this.prismaService.user.findUnique({
      where: { id: userId },
      include: { wallet: true },
    });

    if (!userRecord) {
      throw new NotFoundException({
        error: 'USER_NOT_FOUND',
        message: 'User account could not be found',
      });
    }

    const wallet =
      userRecord.wallet ??
      (await this.prismaService.wallet.upsert({
        where: { userId: userRecord.id },
        update: {},
        create: {
          userId: userRecord.id,
          currency: 'NGN',
          availableBalanceKobo: 0n,
          lockedBalanceKobo: 0n,
        },
      }));

    return {
      id: userRecord.id,
      name: userRecord.name,
      firstName: userRecord.firstName,
      lastName: userRecord.lastName,
      email: userRecord.email,
      emailVerified: userRecord.emailVerified,
      phoneNumber: userRecord.phoneNumber,
      image: userRecord.image,
      role: userRecord.role as UserRole,
      kycStatus: userRecord.kycStatus as KycStatus,
      isActive: userRecord.isActive,
      createdAt: userRecord.createdAt.toISOString(),
      wallet: {
        id: wallet.id,
        currency: wallet.currency,
        availableBalanceKobo: wallet.availableBalanceKobo,
        lockedBalanceKobo: wallet.lockedBalanceKobo,
        totalBalanceKobo:
          wallet.availableBalanceKobo + wallet.lockedBalanceKobo,
      },
    };
  }

  public async updateProfile(
    userId: string,
    input: UpdateProfileInput,
  ): Promise<UserProfileSummary> {
    const trimmedFullName = input.fullName.trim();
    const { firstName, lastName } = splitFullName(trimmedFullName);

    try {
      await this.prismaService.user.update({
        where: { id: userId },
        data: {
          name: trimmedFullName,
          firstName,
          lastName,
          ...(input.phoneNumber !== undefined
            ? { phoneNumber: input.phoneNumber }
            : {}),
        },
      });
    } catch (error: unknown) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException({
          error: 'PHONE_IN_USE',
          message: 'This phone number is already linked to another account.',
        });
      }
      throw error;
    }

    return this.getProfileWithWallet(userId);
  }

  public async deactivateAccount(
    userId: string,
    input: DeleteAccountInput,
  ): Promise<{ deactivated: boolean }> {
    const [userRecord, activeHoldingsCount] = await Promise.all([
      this.prismaService.user.findUnique({
        where: { id: userId },
        include: {
          wallet: true,
          accounts: {
            where: { providerId: 'credential' },
            select: { password: true },
          },
        },
      }),
      this.prismaService.assetHolding.count({
        where: {
          userId,
          status: { notIn: ['SOLD', 'DELIVERED'] },
        },
      }),
    ]);

    if (!userRecord) {
      throw new NotFoundException({
        error: 'USER_NOT_FOUND',
        message: 'User account could not be found',
      });
    }

    const credentialPasswordHash =
      userRecord.accounts.find((account) => Boolean(account.password))
        ?.password ?? null;

    if (!credentialPasswordHash) {
      throw new BadRequestException({
        error: 'PASSWORD_UNAVAILABLE',
        message: 'Set an account password before closing your account.',
      });
    }

    const isPasswordValid = await verifyPassword({
      hash: credentialPasswordHash,
      password: input.password,
    });

    if (!isPasswordValid) {
      throw new BadRequestException({
        error: 'INVALID_PASSWORD',
        message: 'Incorrect password. Please try again.',
      });
    }

    if (
      userRecord.wallet &&
      (userRecord.wallet.availableBalanceKobo > 0n ||
        userRecord.wallet.lockedBalanceKobo > 0n)
    ) {
      throw new ConflictException({
        error: 'NON_ZERO_WALLET_BALANCE',
        message:
          'Withdraw your remaining wallet balance before closing your account.',
      });
    }

    if (activeHoldingsCount > 0) {
      throw new ConflictException({
        error: 'ACTIVE_HOLDINGS_EXIST',
        message:
          'Sell or settle your active farm holdings before closing your account.',
      });
    }

    const releasedEmail = `deleted_${userId}_${Date.now()}@deleted.agrochord.local`;

    await this.prismaService.$transaction([
      this.prismaService.user.update({
        where: { id: userId },
        data: {
          isActive: false,
          email: releasedEmail,
          phoneNumber: null,
        },
      }),
      this.prismaService.session.deleteMany({
        where: { userId },
      }),
    ]);

    return { deactivated: true };
  }
}
