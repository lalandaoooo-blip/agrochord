import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { WalletLedgerBreakdownItem } from '@agrochord/types';
import {
  LedgerDirection,
  Prisma,
  type Wallet,
  WalletTransactionKind,
  WalletTransactionStatus,
  WalletType,
} from '@prisma/client';
import { PrismaService } from '../database/prisma.service';

export const SYSTEM_ACCOUNT_CODES = {
  DEPOSITS: 'SYSTEM_DEPOSITS',
  REVENUE: 'SYSTEM_REVENUE',
  HOLDINGS_ESCROW: 'SYSTEM_HOLDINGS_ESCROW',
} as const;

export type SystemAccountCode =
  (typeof SYSTEM_ACCOUNT_CODES)[keyof typeof SYSTEM_ACCOUNT_CODES];

export interface UserWalletMovementParams {
  userId: string;
  systemAccountCode: SystemAccountCode;
  amountKobo: bigint;
  grossAmountKobo?: bigint;
  feeKobo?: bigint;
  reference: string;
  kind: WalletTransactionKind;
  status?: WalletTransactionStatus;
  title: string;
  description: string;
  iconKind: string;
  assetLabel?: string | null;
  breakdownRows?: WalletLedgerBreakdownItem[];
  metadata?: Prisma.InputJsonValue;
}

export interface WalletMovementResult {
  transactionId: string;
  reference: string;
  replayed: boolean;
  userWallet: Wallet;
}

export interface UserLockFundsParams {
  userId: string;
  amountKobo: bigint;
}

export interface SettleLockedFundsParams extends UserWalletMovementParams {}

interface LockedWalletRow {
  id: string;
  availableBalanceKobo: bigint;
  lockedBalanceKobo: bigint;
}

const INTERACTIVE_TX_OPTIONS = {
  maxWait: 10000,
  timeout: 15000,
} as const;

export function formatNairaKobo(amountKobo: bigint): string {
  const isNegative = amountKobo < 0n;
  const absoluteKobo = isNegative ? -amountKobo : amountKobo;
  const wholeNaira = absoluteKobo / 100n;
  const remainingKobo = absoluteKobo % 100n;
  const formattedWhole = wholeNaira.toLocaleString('en-NG');
  const suffix =
    remainingKobo === 0n
      ? ''
      : `.${remainingKobo.toString().padStart(2, '0')}`;
  return `${isNegative ? '-' : ''}₦${formattedWhole}${suffix}`;
}

@Injectable()
export class LedgerService {
  public constructor(private readonly prismaService: PrismaService) {}

  private async runInTransaction<TResult>(
    externalTx: Prisma.TransactionClient | undefined,
    operation: (transactionClient: Prisma.TransactionClient) => Promise<TResult>,
  ): Promise<TResult> {
    if (externalTx) {
      return operation(externalTx);
    }

    return this.prismaService.$transaction(
      (transactionClient) => operation(transactionClient),
      INTERACTIVE_TX_OPTIONS,
    );
  }

  public async ensureUserWallet(
    userId: string,
    client: Prisma.TransactionClient | PrismaService = this.prismaService,
  ): Promise<Wallet> {
    const existing = await client.wallet.findUnique({ where: { userId } });
    if (existing) {
      return existing;
    }

    return client.wallet.upsert({
      where: { userId },
      update: {},
      create: {
        userId,
        type: WalletType.USER,
        currency: 'NGN',
        availableBalanceKobo: 0n,
        lockedBalanceKobo: 0n,
      },
    });
  }

  public async ensureSystemWallet(
    accountCode: SystemAccountCode,
    client: Prisma.TransactionClient | PrismaService = this.prismaService,
  ): Promise<Wallet> {
    const existing = await client.wallet.findUnique({ where: { accountCode } });
    if (existing) {
      return existing;
    }

    return client.wallet.upsert({
      where: { accountCode },
      update: {},
      create: {
        type: WalletType.SYSTEM,
        accountCode,
        currency: 'NGN',
        availableBalanceKobo: 0n,
        lockedBalanceKobo: 0n,
      },
    });
  }

  private async lockWalletsForUpdate(
    transactionClient: Prisma.TransactionClient,
    walletIds: readonly string[],
  ): Promise<Map<string, LockedWalletRow>> {
    // Sort wallet IDs deterministically so concurrent transactions never deadlock
    const sortedUniqueIds = Array.from(new Set(walletIds)).sort();
    const lockedRows = await transactionClient.$queryRaw<LockedWalletRow[]>(
      Prisma.sql`
        SELECT "id", "availableBalanceKobo", "lockedBalanceKobo"
        FROM "Wallet"
        WHERE "id" IN (${Prisma.join(sortedUniqueIds)})
        ORDER BY "id" ASC
        FOR UPDATE
      `,
    );

    const rowMap = new Map<string, LockedWalletRow>();
    for (const row of lockedRows) {
      rowMap.set(row.id, {
        id: row.id,
        availableBalanceKobo: BigInt(row.availableBalanceKobo),
        lockedBalanceKobo: BigInt(row.lockedBalanceKobo),
      });
    }
    return rowMap;
  }

  private assertPositiveAmount(amountKobo: bigint): void {
    if (amountKobo <= 0n) {
      throw new BadRequestException({
        error: 'INVALID_AMOUNT',
        message: 'Transaction amount must be greater than zero',
      });
    }
  }

  private async findIdempotentReplay(
    transactionClient: Prisma.TransactionClient,
    params: UserWalletMovementParams,
    userWallet: Wallet,
    expectedUserDirection: LedgerDirection,
  ): Promise<WalletMovementResult | null> {
    const existingTransaction =
      await transactionClient.ledgerTransaction.findUnique({
        where: { reference: params.reference },
        include: { entries: true },
      });

    if (!existingTransaction) {
      return null;
    }

    const matchingUserEntry = existingTransaction.entries.find(
      (entry) =>
        entry.walletId === userWallet.id &&
        entry.direction === expectedUserDirection &&
        entry.amountKobo === params.amountKobo,
    );

    if (!matchingUserEntry || existingTransaction.kind !== params.kind) {
      throw new ConflictException({
        error: 'IDEMPOTENCY_CONFLICT',
        message:
          'Transaction reference was already used for a different operation',
      });
    }

    return {
      transactionId: existingTransaction.id,
      reference: existingTransaction.reference,
      replayed: true,
      userWallet,
    };
  }

  public async creditUserWallet(
    params: UserWalletMovementParams,
    externalTx?: Prisma.TransactionClient,
  ): Promise<WalletMovementResult> {
    this.assertPositiveAmount(params.amountKobo);

    return this.runInTransaction(externalTx, async (transactionClient) => {
      const userWallet = await this.ensureUserWallet(
        params.userId,
        transactionClient,
      );
      const replay = await this.findIdempotentReplay(
        transactionClient,
        params,
        userWallet,
        LedgerDirection.CREDIT,
      );
      if (replay) {
        return replay;
      }

      const systemWallet = await this.ensureSystemWallet(
        params.systemAccountCode,
        transactionClient,
      );

      const lockedMap = await this.lockWalletsForUpdate(transactionClient, [
        userWallet.id,
        systemWallet.id,
      ]);
      const lockedUser = lockedMap.get(userWallet.id);
      const lockedSystem = lockedMap.get(systemWallet.id);

      if (!lockedUser || !lockedSystem) {
        throw new NotFoundException({
          error: 'WALLET_NOT_FOUND',
          message: 'Required ledger wallet could not be locked',
        });
      }

      const nextUserAvailable =
        lockedUser.availableBalanceKobo + params.amountKobo;
      const nextSystemAvailable =
        lockedSystem.availableBalanceKobo - params.amountKobo;

      const updatedUserWallet = await transactionClient.wallet.update({
        where: { id: userWallet.id },
        data: { availableBalanceKobo: nextUserAvailable },
      });

      await transactionClient.wallet.update({
        where: { id: systemWallet.id },
        data: { availableBalanceKobo: nextSystemAvailable },
      });

      const grossAmountKobo = params.grossAmountKobo ?? params.amountKobo;
      const feeKobo = params.feeKobo ?? 0n;

      const createdTransaction =
        await transactionClient.ledgerTransaction.create({
          data: {
            reference: params.reference,
            kind: params.kind,
            status: params.status ?? WalletTransactionStatus.SUCCESSFUL,
            title: params.title,
            description: params.description,
            iconKind: params.iconKind,
            assetLabel: params.assetLabel ?? null,
            grossAmountKobo,
            feeKobo,
            netAmountKobo: params.amountKobo,
            breakdownJson: params.breakdownRows
              ? (params.breakdownRows as unknown as Prisma.InputJsonValue)
              : Prisma.JsonNull,
            metadata: params.metadata ?? Prisma.JsonNull,
            entries: {
              create: [
                {
                  walletId: userWallet.id,
                  direction: LedgerDirection.CREDIT,
                  amountKobo: params.amountKobo,
                  balanceAfterKobo: nextUserAvailable,
                },
                {
                  walletId: systemWallet.id,
                  direction: LedgerDirection.DEBIT,
                  amountKobo: params.amountKobo,
                  balanceAfterKobo: nextSystemAvailable,
                },
              ],
            },
          },
        });

      return {
        transactionId: createdTransaction.id,
        reference: createdTransaction.reference,
        replayed: false,
        userWallet: updatedUserWallet,
      };
    });
  }

  public async debitUserWallet(
    params: UserWalletMovementParams,
    externalTx?: Prisma.TransactionClient,
  ): Promise<WalletMovementResult> {
    this.assertPositiveAmount(params.amountKobo);

    return this.runInTransaction(externalTx, async (transactionClient) => {
      const userWallet = await this.ensureUserWallet(
        params.userId,
        transactionClient,
      );
      const replay = await this.findIdempotentReplay(
        transactionClient,
        params,
        userWallet,
        LedgerDirection.DEBIT,
      );
      if (replay) {
        return replay;
      }

      const systemWallet = await this.ensureSystemWallet(
        params.systemAccountCode,
        transactionClient,
      );

      const lockedMap = await this.lockWalletsForUpdate(transactionClient, [
        userWallet.id,
        systemWallet.id,
      ]);
      const lockedUser = lockedMap.get(userWallet.id);
      const lockedSystem = lockedMap.get(systemWallet.id);

      if (!lockedUser || !lockedSystem) {
        throw new NotFoundException({
          error: 'WALLET_NOT_FOUND',
          message: 'Required ledger wallet could not be locked',
        });
      }

      if (lockedUser.availableBalanceKobo < params.amountKobo) {
        throw new ConflictException({
          error: 'INSUFFICIENT_FUNDS',
          message: `Insufficient wallet balance. Available: ${formatNairaKobo(lockedUser.availableBalanceKobo)}, required: ${formatNairaKobo(params.amountKobo)}.`,
        });
      }

      const nextUserAvailable =
        lockedUser.availableBalanceKobo - params.amountKobo;
      const nextSystemAvailable =
        lockedSystem.availableBalanceKobo + params.amountKobo;

      const updatedUserWallet = await transactionClient.wallet.update({
        where: { id: userWallet.id },
        data: { availableBalanceKobo: nextUserAvailable },
      });

      await transactionClient.wallet.update({
        where: { id: systemWallet.id },
        data: { availableBalanceKobo: nextSystemAvailable },
      });

      const grossAmountKobo = params.grossAmountKobo ?? params.amountKobo;
      const feeKobo = params.feeKobo ?? 0n;

      const createdTransaction =
        await transactionClient.ledgerTransaction.create({
          data: {
            reference: params.reference,
            kind: params.kind,
            status: params.status ?? WalletTransactionStatus.SUCCESSFUL,
            title: params.title,
            description: params.description,
            iconKind: params.iconKind,
            assetLabel: params.assetLabel ?? null,
            grossAmountKobo,
            feeKobo,
            netAmountKobo: params.amountKobo,
            breakdownJson: params.breakdownRows
              ? (params.breakdownRows as unknown as Prisma.InputJsonValue)
              : Prisma.JsonNull,
            metadata: params.metadata ?? Prisma.JsonNull,
            entries: {
              create: [
                {
                  walletId: userWallet.id,
                  direction: LedgerDirection.DEBIT,
                  amountKobo: params.amountKobo,
                  balanceAfterKobo: nextUserAvailable,
                },
                {
                  walletId: systemWallet.id,
                  direction: LedgerDirection.CREDIT,
                  amountKobo: params.amountKobo,
                  balanceAfterKobo: nextSystemAvailable,
                },
              ],
            },
          },
        });

      return {
        transactionId: createdTransaction.id,
        reference: createdTransaction.reference,
        replayed: false,
        userWallet: updatedUserWallet,
      };
    });
  }

  public async lockUserFunds(
    params: UserLockFundsParams,
    externalTx?: Prisma.TransactionClient,
  ): Promise<Wallet> {
    this.assertPositiveAmount(params.amountKobo);

    return this.runInTransaction(externalTx, async (transactionClient) => {
      const userWallet = await this.ensureUserWallet(
        params.userId,
        transactionClient,
      );
      const lockedMap = await this.lockWalletsForUpdate(transactionClient, [
        userWallet.id,
      ]);
      const lockedUser = lockedMap.get(userWallet.id);

      if (!lockedUser) {
        throw new NotFoundException({
          error: 'WALLET_NOT_FOUND',
          message: 'Wallet could not be locked',
        });
      }

      if (lockedUser.availableBalanceKobo < params.amountKobo) {
        throw new ConflictException({
          error: 'INSUFFICIENT_FUNDS',
          message: 'Insufficient available balance to lock funds',
        });
      }

      return transactionClient.wallet.update({
        where: { id: userWallet.id },
        data: {
          availableBalanceKobo:
            lockedUser.availableBalanceKobo - params.amountKobo,
          lockedBalanceKobo: lockedUser.lockedBalanceKobo + params.amountKobo,
        },
      });
    });
  }

  public async releaseLockedFunds(
    params: UserLockFundsParams,
    externalTx?: Prisma.TransactionClient,
  ): Promise<Wallet> {
    this.assertPositiveAmount(params.amountKobo);

    return this.runInTransaction(externalTx, async (transactionClient) => {
      const userWallet = await this.ensureUserWallet(
        params.userId,
        transactionClient,
      );
      const lockedMap = await this.lockWalletsForUpdate(transactionClient, [
        userWallet.id,
      ]);
      const lockedUser = lockedMap.get(userWallet.id);

      if (!lockedUser) {
        throw new NotFoundException({
          error: 'WALLET_NOT_FOUND',
          message: 'Wallet could not be locked',
        });
      }

      if (lockedUser.lockedBalanceKobo < params.amountKobo) {
        throw new ConflictException({
          error: 'INSUFFICIENT_LOCKED_FUNDS',
          message: 'Insufficient locked balance to release funds',
        });
      }

      return transactionClient.wallet.update({
        where: { id: userWallet.id },
        data: {
          availableBalanceKobo:
            lockedUser.availableBalanceKobo + params.amountKobo,
          lockedBalanceKobo: lockedUser.lockedBalanceKobo - params.amountKobo,
        },
      });
    });
  }

  public async settleLockedFunds(
    params: SettleLockedFundsParams,
    externalTx?: Prisma.TransactionClient,
  ): Promise<WalletMovementResult> {
    this.assertPositiveAmount(params.amountKobo);

    return this.runInTransaction(externalTx, async (transactionClient) => {
      const userWallet = await this.ensureUserWallet(
        params.userId,
        transactionClient,
      );
      const replay = await this.findIdempotentReplay(
        transactionClient,
        params,
        userWallet,
        LedgerDirection.DEBIT,
      );
      if (replay) {
        return replay;
      }

      const systemWallet = await this.ensureSystemWallet(
        params.systemAccountCode,
        transactionClient,
      );
      const lockedMap = await this.lockWalletsForUpdate(transactionClient, [
        userWallet.id,
        systemWallet.id,
      ]);
      const lockedUser = lockedMap.get(userWallet.id);
      const lockedSystem = lockedMap.get(systemWallet.id);

      if (!lockedUser || !lockedSystem) {
        throw new NotFoundException({
          error: 'WALLET_NOT_FOUND',
          message: 'Required ledger wallet could not be locked',
        });
      }

      if (lockedUser.lockedBalanceKobo < params.amountKobo) {
        throw new ConflictException({
          error: 'INSUFFICIENT_LOCKED_FUNDS',
          message: 'Insufficient locked balance to settle transaction',
        });
      }

      const nextUserLocked = lockedUser.lockedBalanceKobo - params.amountKobo;
      const nextSystemAvailable =
        lockedSystem.availableBalanceKobo + params.amountKobo;

      const updatedUserWallet = await transactionClient.wallet.update({
        where: { id: userWallet.id },
        data: { lockedBalanceKobo: nextUserLocked },
      });

      await transactionClient.wallet.update({
        where: { id: systemWallet.id },
        data: { availableBalanceKobo: nextSystemAvailable },
      });

      const createdTransaction =
        await transactionClient.ledgerTransaction.create({
          data: {
            reference: params.reference,
            kind: params.kind,
            status: params.status ?? WalletTransactionStatus.SUCCESSFUL,
            title: params.title,
            description: params.description,
            iconKind: params.iconKind,
            assetLabel: params.assetLabel ?? null,
            grossAmountKobo: params.grossAmountKobo ?? params.amountKobo,
            feeKobo: params.feeKobo ?? 0n,
            netAmountKobo: params.amountKobo,
            breakdownJson: params.breakdownRows
              ? (params.breakdownRows as unknown as Prisma.InputJsonValue)
              : Prisma.JsonNull,
            metadata: params.metadata ?? Prisma.JsonNull,
            entries: {
              create: [
                {
                  walletId: userWallet.id,
                  direction: LedgerDirection.DEBIT,
                  amountKobo: params.amountKobo,
                  balanceAfterKobo: lockedUser.availableBalanceKobo,
                },
                {
                  walletId: systemWallet.id,
                  direction: LedgerDirection.CREDIT,
                  amountKobo: params.amountKobo,
                  balanceAfterKobo: nextSystemAvailable,
                },
              ],
            },
          },
        });

      return {
        transactionId: createdTransaction.id,
        reference: createdTransaction.reference,
        replayed: false,
        userWallet: updatedUserWallet,
      };
    });
  }
}
