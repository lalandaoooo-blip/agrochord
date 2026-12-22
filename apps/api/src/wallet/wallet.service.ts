import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type {
  LedgerDirection as SharedLedgerDirection,
  LedgerTransactionKind as SharedLedgerTransactionKind,
  LedgerTransactionStatus as SharedLedgerTransactionStatus,
  NigerianBankOption,
  PaginatedResponse,
  SavedBankAccountItem,
  WalletLedgerBreakdownItem,
  WalletLedgerTransactionItem,
  WalletSummaryResponse,
} from '@agrochord/types';
import type {
  CreateBankAccountInput,
  DevCreditWalletInput,
  WalletTransactionsQueryInput,
} from '@agrochord/validators';
import {
  type BankAccount,
  type LedgerEntry,
  type LedgerTransaction,
  Prisma,
  WalletTransactionKind,
} from '@prisma/client';
import { randomUUID } from 'node:crypto';
import type { ValidatedEnv } from '../config/env.validation';
import { PrismaService } from '../database/prisma.service';
import {
  formatNairaKobo,
  LedgerService,
  SYSTEM_ACCOUNT_CODES,
} from './ledger.service';
import { findBankByCode, NIGERIAN_BANKS } from './nigerian-banks';

const INTERACTIVE_TX_OPTIONS = {
  maxWait: 10000,
  timeout: 15000,
} as const;

type LedgerEntryWithTransaction = LedgerEntry & {
  transaction: LedgerTransaction;
};

function maskNubanAccountNumber(accountNumber: string): string {
  return `${accountNumber.slice(0, 3)}•••${accountNumber.slice(-4)}`;
}

function parseBreakdownRows(
  rawBreakdown: Prisma.JsonValue | null,
): WalletLedgerBreakdownItem[] {
  if (!Array.isArray(rawBreakdown)) {
    return [];
  }

  const parsedRows: WalletLedgerBreakdownItem[] = [];
  for (const row of rawBreakdown) {
    if (typeof row === 'object' && row !== null) {
      const candidate = row as Record<string, unknown>;
      if (
        typeof candidate.label === 'string' &&
        typeof candidate.value === 'string'
      ) {
        const tone =
          candidate.tone === 'error' ||
          candidate.tone === 'success' ||
          candidate.tone === 'default'
            ? candidate.tone
            : undefined;
        parsedRows.push({
          label: candidate.label,
          value: candidate.value,
          ...(tone ? { tone } : {}),
        });
      }
    }
  }

  return parsedRows;
}

function serializeBankAccount(record: BankAccount): SavedBankAccountItem {
  return {
    id: record.id,
    bankCode: record.bankCode,
    bankName: record.bankName,
    shortCode: record.shortCode,
    accentColor: record.accentColor,
    maskedAccountNumber: record.maskedAccountNumber,
    accountHolderName: record.accountHolderName,
    isDefault: record.isDefault,
    createdAt: record.createdAt.toISOString(),
  };
}

function serializeLedgerEntry(
  entry: LedgerEntryWithTransaction,
): WalletLedgerTransactionItem {
  const transaction = entry.transaction;
  const parsedBreakdown = parseBreakdownRows(transaction.breakdownJson);
  const netAmount =
    transaction.netAmountKobo > 0n
      ? transaction.netAmountKobo
      : entry.amountKobo;
  const grossAmount =
    transaction.grossAmountKobo > 0n
      ? transaction.grossAmountKobo
      : entry.amountKobo;

  const fallbackTitle = transaction.description || 'Wallet movement';
  return {
    id: transaction.id,
    entryId: entry.id,
    reference: transaction.reference,
    kind: transaction.kind as SharedLedgerTransactionKind,
    status: transaction.status as SharedLedgerTransactionStatus,
    direction: entry.direction as SharedLedgerDirection,
    title: transaction.title.trim() || fallbackTitle,
    description: transaction.description,
    iconKind: transaction.iconKind,
    assetLabel: transaction.assetLabel,
    amountKobo: Number(entry.amountKobo),
    grossAmountKobo: Number(grossAmount),
    feeKobo: Number(transaction.feeKobo),
    netAmountKobo: Number(netAmount),
    balanceAfterKobo: Number(entry.balanceAfterKobo),
    breakdownRows:
      parsedBreakdown.length > 0
        ? parsedBreakdown
        : [
            {
              label: 'Amount',
              value: formatNairaKobo(entry.amountKobo),
            },
          ],
    createdAt: transaction.createdAt.toISOString(),
  };
}

@Injectable()
export class WalletService {
  public constructor(
    private readonly prismaService: PrismaService,
    private readonly ledgerService: LedgerService,
    private readonly configService: ConfigService<ValidatedEnv, true>,
  ) {}

  private async ensureDevStarterBalance(userId: string): Promise<void> {
    const isProduction =
      this.configService.get('NODE_ENV', { infer: true }) === 'production';
    const isTestStarterEnabled = this.configService.get(
      'ENABLE_TEST_STARTER_BALANCE',
      { infer: true },
    );
    if (
      (isProduction && !isTestStarterEnabled) ||
      process.env.DISABLE_DEV_STARTER_BALANCE === 'true'
    ) {
      return;
    }

    const starterReference = `DEV-STARTER-${userId}`;
    const existingStarterTx =
      await this.prismaService.ledgerTransaction.findUnique({
        where: { reference: starterReference },
        select: { id: true },
      });

    if (existingStarterTx) {
      return;
    }

    const starterAmountKobo = 100_000_000n;
    await this.ledgerService.creditUserWallet({
      userId,
      systemAccountCode: SYSTEM_ACCOUNT_CODES.DEPOSITS,
      amountKobo: starterAmountKobo,
      grossAmountKobo: starterAmountKobo,
      feeKobo: 0n,
      reference: starterReference,
      kind: WalletTransactionKind.TOP_UP,
      title: 'Test Starter Balance',
      description: 'Temporary ₦1,000,000 balance for app testing',
      iconKind: 'top_up',
      breakdownRows: [
        { label: 'Test Credit', value: '₦1,000,000', tone: 'success' },
      ],
    });
  }

  public async getWalletSummary(
    userId: string,
  ): Promise<WalletSummaryResponse> {
    await this.ensureDevStarterBalance(userId);
    const wallet = await this.ledgerService.ensureUserWallet(userId);
    const transactionCount = await this.prismaService.ledgerEntry.count({
      where: { walletId: wallet.id },
    });

    return {
      id: wallet.id,
      currency: wallet.currency,
      availableBalanceKobo: Number(wallet.availableBalanceKobo),
      lockedBalanceKobo: Number(wallet.lockedBalanceKobo),
      totalBalanceKobo: Number(
        wallet.availableBalanceKobo + wallet.lockedBalanceKobo,
      ),
      transactionCount,
    };
  }

  public async listTransactions(
    userId: string,
    query: WalletTransactionsQueryInput,
  ): Promise<PaginatedResponse<WalletLedgerTransactionItem>> {
    const wallet = await this.ledgerService.ensureUserWallet(userId);
    const trimmedSearch = query.search?.trim();

    const transactionWhere: Prisma.LedgerTransactionWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.kind ? { kind: query.kind } : {}),
      ...(trimmedSearch
        ? {
            OR: [
              { title: { contains: trimmedSearch, mode: 'insensitive' } },
              { reference: { contains: trimmedSearch, mode: 'insensitive' } },
              {
                description: {
                  contains: trimmedSearch,
                  mode: 'insensitive',
                },
              },
              {
                assetLabel: {
                  contains: trimmedSearch,
                  mode: 'insensitive',
                },
              },
            ],
          }
        : {}),
    };

    const whereClause: Prisma.LedgerEntryWhereInput = {
      walletId: wallet.id,
      ...(query.direction ? { direction: query.direction } : {}),
      ...(Object.keys(transactionWhere).length > 0
        ? { transaction: transactionWhere }
        : {}),
    };

    const skipCount = (query.page - 1) * query.limit;

    const [totalItems, entries] = await Promise.all([
      this.prismaService.ledgerEntry.count({ where: whereClause }),
      this.prismaService.ledgerEntry.findMany({
        where: whereClause,
        include: { transaction: true },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: skipCount,
        take: query.limit,
      }),
    ]);

    const totalPages = Math.max(1, Math.ceil(totalItems / query.limit));

    return {
      items: entries.map(serializeLedgerEntry),
      pagination: {
        page: query.page,
        limit: query.limit,
        totalItems,
        totalPages,
        hasNextPage: query.page < totalPages,
      },
    };
  }

  public async getTransactionById(
    userId: string,
    transactionId: string,
  ): Promise<WalletLedgerTransactionItem> {
    const wallet = await this.ledgerService.ensureUserWallet(userId);
    const entry = await this.prismaService.ledgerEntry.findFirst({
      where: {
        walletId: wallet.id,
        transactionId,
      },
      include: { transaction: true },
    });

    if (!entry) {
      throw new NotFoundException({
        error: 'TRANSACTION_NOT_FOUND',
        message: 'Wallet transaction not found',
      });
    }

    return serializeLedgerEntry(entry);
  }

  public listSupportedBanks(): NigerianBankOption[] {
    return [...NIGERIAN_BANKS];
  }

  public async listBankAccounts(
    userId: string,
  ): Promise<SavedBankAccountItem[]> {
    const accounts = await this.prismaService.bankAccount.findMany({
      where: { userId },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
    });

    return accounts.map(serializeBankAccount);
  }

  public async createBankAccount(
    userId: string,
    input: CreateBankAccountInput,
  ): Promise<SavedBankAccountItem> {
    const selectedBank = findBankByCode(input.bankCode);
    if (!selectedBank) {
      throw new BadRequestException({
        error: 'UNSUPPORTED_BANK',
        message: 'Selected bank code is not supported',
      });
    }

    const normalizedHolderName = input.accountHolderName.trim().toUpperCase();

    return this.prismaService.$transaction(
      async (transactionClient) => {
        const existingCount = await transactionClient.bankAccount.count({
          where: { userId },
        });

        try {
          const created = await transactionClient.bankAccount.create({
            data: {
              userId,
              bankCode: selectedBank.bankCode,
              bankName: selectedBank.bankName,
              shortCode: selectedBank.shortCode,
              accentColor: selectedBank.accentColor,
              accountNumber: input.accountNumber,
              maskedAccountNumber: maskNubanAccountNumber(input.accountNumber),
              accountHolderName: normalizedHolderName,
              isDefault: existingCount === 0,
            },
          });

          return serializeBankAccount(created);
        } catch (error: unknown) {
          if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === 'P2002'
          ) {
            throw new ConflictException({
              error: 'DUPLICATE_BANK_ACCOUNT',
              message: 'This bank account is already saved to your profile',
            });
          }
          throw error;
        }
      },
      INTERACTIVE_TX_OPTIONS,
    );
  }

  public async setDefaultBankAccount(
    userId: string,
    bankAccountId: string,
  ): Promise<SavedBankAccountItem> {
    return this.prismaService.$transaction(
      async (transactionClient) => {
        const targetAccount = await transactionClient.bankAccount.findFirst({
          where: { id: bankAccountId, userId },
        });

        if (!targetAccount) {
          throw new NotFoundException({
            error: 'BANK_ACCOUNT_NOT_FOUND',
            message: 'Bank account not found',
          });
        }

        await transactionClient.bankAccount.updateMany({
          where: { userId, isDefault: true },
          data: { isDefault: false },
        });

        const updated = await transactionClient.bankAccount.update({
          where: { id: targetAccount.id },
          data: { isDefault: true },
        });

        return serializeBankAccount(updated);
      },
      INTERACTIVE_TX_OPTIONS,
    );
  }

  public async deleteBankAccount(
    userId: string,
    bankAccountId: string,
  ): Promise<{ deleted: boolean }> {
    return this.prismaService.$transaction(
      async (transactionClient) => {
        const targetAccount = await transactionClient.bankAccount.findFirst({
          where: { id: bankAccountId, userId },
        });

        if (!targetAccount) {
          throw new NotFoundException({
            error: 'BANK_ACCOUNT_NOT_FOUND',
            message: 'Bank account not found',
          });
        }

        await transactionClient.bankAccount.delete({
          where: { id: targetAccount.id },
        });

        if (targetAccount.isDefault) {
          const nextAccount = await transactionClient.bankAccount.findFirst({
            where: { userId },
            orderBy: { createdAt: 'desc' },
          });
          if (nextAccount) {
            await transactionClient.bankAccount.update({
              where: { id: nextAccount.id },
              data: { isDefault: true },
            });
          }
        }

        return { deleted: true };
      },
      INTERACTIVE_TX_OPTIONS,
    );
  }

  public async creditWalletInDev(
    userId: string,
    input: DevCreditWalletInput,
  ): Promise<{
    wallet: WalletSummaryResponse;
    transactionId: string;
    reference: string;
    replayed: boolean;
  }> {
    if (this.configService.get('NODE_ENV', { infer: true }) === 'production') {
      throw new ForbiddenException({
        error: 'DEV_ENDPOINT_DISABLED',
        message: 'Test wallet credit is disabled in production',
      });
    }

    const amountKobo = BigInt(input.amountKobo);
    const reference =
      input.reference?.trim() || `DEV-TOPUP-${randomUUID().toUpperCase()}`;
    const description = input.description?.trim() || 'Development test top up';

    const movement = await this.ledgerService.creditUserWallet({
      userId,
      systemAccountCode: SYSTEM_ACCOUNT_CODES.DEPOSITS,
      amountKobo,
      grossAmountKobo: amountKobo,
      feeKobo: 0n,
      reference,
      kind: WalletTransactionKind.TOP_UP,
      title: 'Top up (Dev)',
      description,
      iconKind: 'top_up',
      breakdownRows: [
        { label: 'Payment method', value: 'Sandbox dev credit' },
        { label: 'Funding amount', value: formatNairaKobo(amountKobo) },
        { label: 'Fee', value: '₦0' },
      ],
    });

    const walletSummary = await this.getWalletSummary(userId);
    return {
      wallet: walletSummary,
      transactionId: movement.transactionId,
      reference: movement.reference,
      replayed: movement.replayed,
    };
  }
}
