import { z } from 'zod';

export const koboAmountSchema = z
  .number()
  .int('Amount must be an integer kobo value')
  .positive('Amount must be greater than zero')
  .safe('Amount exceeds safe integer bounds');

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const nigerianPhoneSchema = z
  .string()
  .trim()
  .regex(/^(\+234|0)[789][01]\d{8}$/, 'Enter a valid Nigerian phone number');

export type PaginationQueryInput = z.infer<typeof paginationQuerySchema>;

