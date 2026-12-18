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

export type AssetPurchaseLedgerParams = Omit<
  UserWalletMovementParams,
  'systemAccountCode' | 'kind'
>;

export interface SettleMarketSaleFromEscrowParams {
  sellerUserId: string;
  grossAmountKobo: bigint;
  feeAmountKobo: bigint;
  sellerNetAmountKobo: bigint;
  reference: string;
  title: string;
  description: string;
  iconKind: string;
  assetLabel?: string | null;
  breakdownRows?: WalletLedgerBreakdownItem[];
  metadata?: Prisma.InputJsonValue;
}

export type ShopOrderLedgerParams = Omit<
  UserWalletMovementParams,
  'systemAccountCode' | 'kind'
>;

export interface TransferEscrowToRevenueParams {
  amountKobo: bigint;
  reference: string;
  title: string;
  description: string;
  iconKind: string;
  assetLabel?: string | null;
  breakdownRows?: WalletLedgerBreakdownItem[];
  metadata?: Prisma.InputJsonValue;
}

interface EscrowSellerSplitParams extends SettleMarketSaleFromEscrowParams {
  kind: WalletTransactionKind;
}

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

  public async recordAssetPurchase(
    params: AssetPurchaseLedgerParams,
    externalTx?: Prisma.TransactionClient,
  ): Promise<WalletMovementResult> {
    return this.debitUserWallet(
      {
        ...params,
        systemAccountCode: SYSTEM_ACCOUNT_CODES.HOLDINGS_ESCROW,
        kind: WalletTransactionKind.ASSET_PURCHASE,
      },
      externalTx,
    );
  }

  private async settleEscrowSplit(
    params: EscrowSellerSplitParams,
    externalTx?: Prisma.TransactionClient,
  ): Promise<WalletMovementResult> {
    this.assertPositiveAmount(params.grossAmountKobo);
    this.assertPositiveAmount(params.sellerNetAmountKobo);

    if (
      params.feeAmountKobo < 0n ||
      params.sellerNetAmountKobo + params.feeAmountKobo !==
        params.grossAmountKobo
    ) {
      throw new BadRequestException({
        error: 'INVALID_SETTLEMENT_AMOUNTS',
        message: 'Settlement gross amount must equal seller net plus fee',
      });
    }

    return this.runInTransaction(externalTx, async (transactionClient) => {
      const sellerWallet = await this.ensureUserWallet(
        params.sellerUserId,
        transactionClient,
      );

      const existingTransaction =
        await transactionClient.ledgerTransaction.findUnique({
          where: { reference: params.reference },
          include: { entries: true },
        });

      if (existingTransaction) {
        const matchingSellerCredit = existingTransaction.entries.find(
          (entry) =>
            entry.walletId === sellerWallet.id &&
            entry.direction === LedgerDirection.CREDIT &&
            entry.amountKobo === params.sellerNetAmountKobo,
        );

        if (
          !matchingSellerCredit ||
          existingTransaction.kind !== params.kind
        ) {
          throw new ConflictException({
            error: 'IDEMPOTENCY_CONFLICT',
            message:
              'Settlement reference was already used for a different operation',
          });
        }

        return {
          transactionId: existingTransaction.id,
          reference: existingTransaction.reference,
          replayed: true,
          userWallet: sellerWallet,
        };
      }

      const escrowWallet = await this.ensureSystemWallet(
        SYSTEM_ACCOUNT_CODES.HOLDINGS_ESCROW,
        transactionClient,
      );
      const revenueWallet =
        params.feeAmountKobo > 0n
          ? await this.ensureSystemWallet(
              SYSTEM_ACCOUNT_CODES.REVENUE,
              transactionClient,
            )
          : null;

      const walletIdsToLock = revenueWallet
        ? [escrowWallet.id, sellerWallet.id, revenueWallet.id]
        : [escrowWallet.id, sellerWallet.id];

      const lockedMap = await this.lockWalletsForUpdate(
        transactionClient,
        walletIdsToLock,
      );
      const lockedEscrow = lockedMap.get(escrowWallet.id);
      const lockedSeller = lockedMap.get(sellerWallet.id);
      const lockedRevenue = revenueWallet
        ? lockedMap.get(revenueWallet.id)
        : undefined;

      if (
        !lockedEscrow ||
        !lockedSeller ||
        (revenueWallet && !lockedRevenue)
      ) {
        throw new NotFoundException({
          error: 'WALLET_NOT_FOUND',
          message: 'Required settlement wallet could not be locked',
        });
      }

      if (lockedEscrow.availableBalanceKobo < params.grossAmountKobo) {
        throw new ConflictException({
          error: 'INSUFFICIENT_ESCROW_FUNDS',
          message: 'Escrow balance is insufficient to settle seller proceeds',
        });
      }

      const nextEscrowBalance =
        lockedEscrow.availableBalanceKobo - params.grossAmountKobo;
      const nextSellerBalance =
        lockedSeller.availableBalanceKobo + params.sellerNetAmountKobo;

      await transactionClient.wallet.update({
        where: { id: escrowWallet.id },
        data: { availableBalanceKobo: nextEscrowBalance },
      });

      const updatedSellerWallet = await transactionClient.wallet.update({
        where: { id: sellerWallet.id },
        data: { availableBalanceKobo: nextSellerBalance },
      });

      const ledgerEntries: Array<{
        walletId: string;
        direction: LedgerDirection;
        amountKobo: bigint;
        balanceAfterKobo: bigint;
      }> = [
        {
          walletId: escrowWallet.id,
          direction: LedgerDirection.DEBIT,
          amountKobo: params.grossAmountKobo,
          balanceAfterKobo: nextEscrowBalance,
        },
        {
          walletId: sellerWallet.id,
          direction: LedgerDirection.CREDIT,
          amountKobo: params.sellerNetAmountKobo,
          balanceAfterKobo: nextSellerBalance,
        },
      ];

      if (revenueWallet && lockedRevenue && params.feeAmountKobo > 0n) {
        const nextRevenueBalance =
          lockedRevenue.availableBalanceKobo + params.feeAmountKobo;
        await transactionClient.wallet.update({
          where: { id: revenueWallet.id },
          data: { availableBalanceKobo: nextRevenueBalance },
        });
        ledgerEntries.push({
          walletId: revenueWallet.id,
          direction: LedgerDirection.CREDIT,
          amountKobo: params.feeAmountKobo,
          balanceAfterKobo: nextRevenueBalance,
        });
      }

      const createdTransaction =
        await transactionClient.ledgerTransaction.create({
          data: {
            reference: params.reference,
            kind: params.kind,
            status: WalletTransactionStatus.SUCCESSFUL,
            title: params.title,
            description: params.description,
            iconKind: params.iconKind,
            assetLabel: params.assetLabel ?? null,
            grossAmountKobo: params.grossAmountKobo,
            feeKobo: params.feeAmountKobo,
            netAmountKobo: params.sellerNetAmountKobo,
            breakdownJson: params.breakdownRows
              ? (params.breakdownRows as unknown as Prisma.InputJsonValue)
              : Prisma.JsonNull,
            metadata: params.metadata ?? Prisma.JsonNull,
            entries: {
              create: ledgerEntries,
            },
          },
        });

      return {
        transactionId: createdTransaction.id,
        reference: createdTransaction.reference,
        replayed: false,
        userWallet: updatedSellerWallet,
      };
    });
  }

  public async settleMarketSaleFromEscrow(
    params: SettleMarketSaleFromEscrowParams,
    externalTx?: Prisma.TransactionClient,
  ): Promise<WalletMovementResult> {
    return this.settleEscrowSplit(
      { ...params, kind: WalletTransactionKind.ASSET_SALE },
      externalTx,
    );
  }

  public async recordShopOrderPayment(
    params: ShopOrderLedgerParams,
    externalTx?: Prisma.TransactionClient,
  ): Promise<WalletMovementResult> {
    return this.debitUserWallet(
      {
        ...params,
        systemAccountCode: SYSTEM_ACCOUNT_CODES.HOLDINGS_ESCROW,
        kind: WalletTransactionKind.SHOP_ORDER,
      },
      externalTx,
    );
  }

  public async refundShopOrderFromEscrow(
    params: ShopOrderLedgerParams,
    externalTx?: Prisma.TransactionClient,
  ): Promise<WalletMovementResult> {
    return this.creditUserWallet(
      {
        ...params,
        systemAccountCode: SYSTEM_ACCOUNT_CODES.HOLDINGS_ESCROW,
        kind: WalletTransactionKind.REFUND,
      },
      externalTx,
    );
  }

  public async settleShopSellerPayoutFromEscrow(
    params: SettleMarketSaleFromEscrowParams,
    externalTx?: Prisma.TransactionClient,
  ): Promise<WalletMovementResult> {
    return this.settleEscrowSplit(
      { ...params, kind: WalletTransactionKind.SHOP_ORDER },
      externalTx,
    );
  }

  public async transferEscrowToRevenue(
    params: TransferEscrowToRevenueParams,
    externalTx?: Prisma.TransactionClient,
  ): Promise<{ transactionId: string; reference: string; replayed: boolean }> {
    this.assertPositiveAmount(params.amountKobo);

    return this.runInTransaction(externalTx, async (transactionClient) => {
      const escrowWallet = await this.ensureSystemWallet(
        SYSTEM_ACCOUNT_CODES.HOLDINGS_ESCROW,
        transactionClient,
      );
      const revenueWallet = await this.ensureSystemWallet(
        SYSTEM_ACCOUNT_CODES.REVENUE,
        transactionClient,
      );

      const existingTransaction =
        await transactionClient.ledgerTransaction.findUnique({
          where: { reference: params.reference },
          include: { entries: true },
        });

      if (existingTransaction) {
        const matchingCredit = existingTransaction.entries.find(
          (entry) =>
            entry.walletId === revenueWallet.id &&
            entry.direction === LedgerDirection.CREDIT &&
            entry.amountKobo === params.amountKobo,
        );
        if (
          !matchingCredit ||
          existingTransaction.kind !== WalletTransactionKind.SHOP_ORDER
        ) {
          throw new ConflictException({
            error: 'IDEMPOTENCY_CONFLICT',
            message:
              'Transfer reference was already used for a different operation',
          });
        }

        return {
          transactionId: existingTransaction.id,
          reference: existingTransaction.reference,
          replayed: true,
        };
      }

      const lockedMap = await this.lockWalletsForUpdate(transactionClient, [
        escrowWallet.id,
        revenueWallet.id,
      ]);
      const lockedEscrow = lockedMap.get(escrowWallet.id);
      const lockedRevenue = lockedMap.get(revenueWallet.id);

      if (!lockedEscrow || !lockedRevenue) {
        throw new NotFoundException({
          error: 'WALLET_NOT_FOUND',
          message: 'Required system wallet could not be locked',
        });
      }

      if (lockedEscrow.availableBalanceKobo < params.amountKobo) {
        throw new ConflictException({
          error: 'INSUFFICIENT_ESCROW_FUNDS',
          message: 'Escrow balance is insufficient to transfer revenue',
        });
      }

      const nextEscrowBalance =
        lockedEscrow.availableBalanceKobo - params.amountKobo;
      const nextRevenueBalance =
        lockedRevenue.availableBalanceKobo + params.amountKobo;

      await transactionClient.wallet.update({
        where: { id: escrowWallet.id },
        data: { availableBalanceKobo: nextEscrowBalance },
      });

      await transactionClient.wallet.update({
        where: { id: revenueWallet.id },
        data: { availableBalanceKobo: nextRevenueBalance },
      });

      const createdTransaction =
        await transactionClient.ledgerTransaction.create({
          data: {
            reference: params.reference,
            kind: WalletTransactionKind.SHOP_ORDER,
            status: WalletTransactionStatus.SUCCESSFUL,
            title: params.title,
            description: params.description,
            iconKind: params.iconKind,
            assetLabel: params.assetLabel ?? null,
            grossAmountKobo: params.amountKobo,
            feeKobo: 0n,
            netAmountKobo: params.amountKobo,
            breakdownJson: params.breakdownRows
              ? (params.breakdownRows as unknown as Prisma.InputJsonValue)
              : Prisma.JsonNull,
            metadata: params.metadata ?? Prisma.JsonNull,
            entries: {
              create: [
                {
                  walletId: escrowWallet.id,
                  direction: LedgerDirection.DEBIT,
                  amountKobo: params.amountKobo,
                  balanceAfterKobo: nextEscrowBalance,
                },
                {
                  walletId: revenueWallet.id,
                  direction: LedgerDirection.CREDIT,
                  amountKobo: params.amountKobo,
                  balanceAfterKobo: nextRevenueBalance,
                },
              ],
            },
          },
        });

      return {
        transactionId: createdTransaction.id,
        reference: createdTransaction.reference,
        replayed: false,
      };
    });
  }
}
