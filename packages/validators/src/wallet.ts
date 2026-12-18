import {
  LedgerDirection,
  LedgerTransactionKind,
  LedgerTransactionStatus,
} from '@agrochord/types';
import { z } from 'zod';
import { koboAmountSchema, paginationQuerySchema } from './common';

export const walletTransactionsQuerySchema = paginationQuerySchema.extend({
  direction: z.nativeEnum(LedgerDirection).optional(),
  status: z.nativeEnum(LedgerTransactionStatus).optional(),
  kind: z.nativeEnum(LedgerTransactionKind).optional(),
  search: z.string().trim().max(100).optional(),
});

export const createBankAccountInputSchema = z.object({
  bankCode: z
    .string()
    .trim()
    .min(3, 'Select a valid bank')
    .max(12, 'Invalid bank code'),
  accountNumber: z
    .string()
    .trim()
    .regex(/^\d{10}$/, 'Account number must be a valid 10-digit NUBAN'),
  accountHolderName: z
    .string()
    .trim()
    .min(2, 'Account holder name is required')
    .max(120, 'Account holder name is too long'),
});

export const devCreditWalletInputSchema = z.object({
  amountKobo: koboAmountSchema,
  reference: z
    .string()
    .trim()
    .min(4, 'Reference must be at least 4 characters')
    .max(120, 'Reference is too long')
    .optional(),
  description: z
    .string()
    .trim()
    .min(2, 'Description is too short')
    .max(200, 'Description is too long')
    .optional(),
});

export type WalletTransactionsQueryInput = z.infer<
  typeof walletTransactionsQuerySchema
>;
export type CreateBankAccountInput = z.infer<
  typeof createBankAccountInputSchema
>;
export type DevCreditWalletInput = z.infer<typeof devCreditWalletInputSchema>;
