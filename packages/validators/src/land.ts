import { z } from 'zod';

const idempotencyKeySchema = z
  .string()
  .trim()
  .min(4, 'Idempotency key must be at least 4 characters')
  .max(120, 'Idempotency key is too long');

const planSlugSchema = z
  .string()
  .trim()
  .min(2, 'Land plan slug is required')
  .max(60, 'Land plan slug is too long');

export const createLandSubscriptionInputSchema = z.object({
  landPlanSlug: planSlugSchema,
  autoRenew: z.boolean().optional().default(true),
  idempotencyKey: idempotencyKeySchema.optional(),
});

export const changeLandPlanInputSchema = z.object({
  targetPlanSlug: planSlugSchema,
  idempotencyKey: idempotencyKeySchema.optional(),
});

export const renewLandSubscriptionInputSchema = z.object({
  idempotencyKey: idempotencyKeySchema.optional(),
});

export const updateLandSubscriptionInputSchema = z.object({
  autoRenew: z.boolean(),
});

export type CreateLandSubscriptionInput = z.infer<
  typeof createLandSubscriptionInputSchema
>;
export type ChangeLandPlanInput = z.infer<typeof changeLandPlanInputSchema>;
export type RenewLandSubscriptionInput = z.infer<
  typeof renewLandSubscriptionInputSchema
>;
export type UpdateLandSubscriptionInput = z.infer<
  typeof updateLandSubscriptionInputSchema
>;
