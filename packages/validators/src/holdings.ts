import { DeliveryTierType, HoldingStatus, AssetCategory } from '@agrochord/types';
import { z } from 'zod';

const idempotencyKeySchema = z
  .string()
  .trim()
  .min(4, 'Idempotency key must be at least 4 characters')
  .max(120, 'Idempotency key is too long');

const identifierSchema = z
  .string()
  .trim()
  .min(3, 'Valid identifier is required')
  .max(120, 'Identifier is too long');

export const purchaseAssetInputSchema = z.object({
  assetId: identifierSchema,
  quantity: z.coerce
    .number()
    .int('Quantity must be a whole number')
    .min(1, 'Minimum purchase quantity is 1 unit')
    .max(100000, 'Maximum single purchase quantity is 100,000 units'),
  leaseYears: z.coerce
    .number()
    .int('Lease years must be a whole number')
    .min(1, 'Minimum lease duration is 1 year')
    .max(10, 'Maximum lease duration is 10 years')
    .optional(),
  idempotencyKey: idempotencyKeySchema.optional(),
});

export const holdingsListQuerySchema = z.object({
  status: z.nativeEnum(HoldingStatus).optional(),
  category: z.nativeEnum(AssetCategory).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const returnsListQuerySchema = z.object({
  holdingId: identifierSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const sellHoldingInputSchema = z.object({
  channel: z.enum(['MARKET', 'BULK']).default('MARKET'),
  quantity: z.coerce
    .number()
    .int('Quantity must be a whole number')
    .min(1, 'Quantity must be at least 1 unit')
    .max(100000, 'Quantity exceeds maximum limit')
    .optional(),
  idempotencyKey: idempotencyKeySchema.optional(),
});

export const processHoldingInputSchema = z.object({
  optionId: z
    .string()
    .trim()
    .min(2, 'Processing option ID is required')
    .max(60, 'Processing option ID is too long'),
  notes: z.string().trim().max(300, 'Notes are too long').optional(),
  idempotencyKey: idempotencyKeySchema.optional(),
});

export const deliverHoldingInputSchema = z.object({
  deliveryTier: z.nativeEnum(DeliveryTierType),
  recipientName: z
    .string()
    .trim()
    .min(2, 'Recipient name is required')
    .max(120, 'Recipient name is too long'),
  recipientPhone: z
    .string()
    .trim()
    .min(7, 'Valid phone number is required')
    .max(25, 'Phone number is too long'),
  deliveryAddress: z
    .string()
    .trim()
    .min(5, 'Delivery address is required')
    .max(300, 'Delivery address is too long'),
  deliveryState: z
    .string()
    .trim()
    .min(2, 'Delivery state is required')
    .max(80, 'Delivery state is too long'),
  notes: z.string().trim().max(300, 'Notes are too long').optional(),
  idempotencyKey: idempotencyKeySchema.optional(),
});

export const createYieldPayoutInputSchema = z.object({
  amountKobo: z.coerce
    .number()
    .int('Yield amount must be a whole number in kobo')
    .min(100, 'Minimum yield payout is ₦1 (100 kobo)')
    .max(100_000_000_00, 'Yield payout exceeds maximum single transaction'),
  cycleIndex: z.coerce.number().int().min(1).max(120).optional(),
  description: z.string().trim().max(240).optional(),
  idempotencyKey: idempotencyKeySchema.optional(),
});

export type PurchaseAssetInput = z.infer<typeof purchaseAssetInputSchema>;
export type HoldingsListQueryInput = z.infer<typeof holdingsListQuerySchema>;
export type ReturnsListQueryInput = z.infer<typeof returnsListQuerySchema>;
export type SellHoldingInput = z.infer<typeof sellHoldingInputSchema>;
export type ProcessHoldingInput = z.infer<typeof processHoldingInputSchema>;
export type DeliverHoldingInput = z.infer<typeof deliverHoldingInputSchema>;
export type CreateYieldPayoutInput = z.infer<typeof createYieldPayoutInputSchema>;
