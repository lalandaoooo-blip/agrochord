import {
  ShopCatalogCategory,
  ShopCheckoutMethod,
  ShopFulfillmentMode,
  ShopOrderLifecycleStatus,
  ShopOriginType,
  ShopProductStatus,
  ShopShippingTier,
} from '@agrochord/types';
import { z } from 'zod';

const idempotencyKeySchema = z
  .string()
  .trim()
  .min(4, 'Idempotency key must be at least 4 characters')
  .max(120, 'Idempotency key is too long');

const identifierSchema = z
  .string()
  .trim()
  .min(2, 'Valid identifier is required')
  .max(120, 'Identifier is too long');

export const shopProductsListQuerySchema = z.object({
  category: z.nativeEnum(ShopCatalogCategory).optional(),
  origin: z.nativeEnum(ShopOriginType).optional(),
  sellerUserId: identifierSchema.optional(),
  search: z.string().trim().max(120).optional(),
  includeSoldOut: z
    .union([z.boolean(), z.enum(['true', 'false'])])
    .optional()
    .transform((value) => value === true || value === 'true'),
  sort: z
    .enum(['featured', 'price_asc', 'price_desc', 'newest'])
    .optional()
    .default('featured'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const createShopListingInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Product name must be at least 2 characters')
    .max(120, 'Product name is too long'),
  packLabel: z
    .string()
    .trim()
    .min(2, 'Pack unit label is required')
    .max(80, 'Pack label is too long'),
  category: z.nativeEnum(ShopCatalogCategory),
  origin: z.nativeEnum(ShopOriginType).optional().default(ShopOriginType.HARVEST),
  priceKobo: z.coerce
    .number()
    .int('Price must be a whole number in kobo')
    .min(1000, 'Minimum listing price is ₦10 (1,000 kobo)')
    .max(100_000_000_00, 'Price exceeds maximum limit'),
  stockCount: z.coerce
    .number()
    .int('Stock count must be a whole number')
    .min(1, 'Initial stock count must be at least 1 unit')
    .max(100_000, 'Stock count exceeds maximum limit'),
  deliveryMode: z
    .nativeEnum(ShopFulfillmentMode)
    .optional()
    .default(ShopFulfillmentMode.AGROCHORD),
  imageKeys: z
    .array(z.string().trim().min(1).max(120))
    .max(6, 'Maximum of 6 gallery photos')
    .optional(),
  holdingId: identifierSchema.optional(),
  farmName: z.string().trim().min(2).max(120).optional(),
  location: z.string().trim().min(2).max(120).optional(),
});

export const updateShopListingInputSchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    packLabel: z.string().trim().min(2).max(80).optional(),
    priceKobo: z.coerce
      .number()
      .int()
      .min(1000)
      .max(100_000_000_00)
      .optional(),
    stockCount: z.coerce.number().int().min(0).max(100_000).optional(),
    deliveryMode: z.nativeEnum(ShopFulfillmentMode).optional(),
    status: z.nativeEnum(ShopProductStatus).optional(),
  })
  .refine(
    (payload) => Object.values(payload).some((value) => value !== undefined),
    {
      message: 'At least one listing field must be provided',
    },
  );

export const createShopOrderItemSchema = z.object({
  productId: identifierSchema,
  quantity: z.coerce
    .number()
    .int('Quantity must be a whole number')
    .min(1, 'Minimum quantity per item is 1')
    .max(10_000, 'Quantity exceeds maximum limit'),
});

export const createShopOrderInputSchema = z.object({
  items: z
    .array(createShopOrderItemSchema)
    .min(1, 'At least one shop item is required')
    .max(30, 'Maximum 30 distinct products per order'),
  deliveryOption: z.nativeEnum(ShopShippingTier),
  paymentMethod: z
    .nativeEnum(ShopCheckoutMethod)
    .optional()
    .default(ShopCheckoutMethod.WALLET),
  deliveryStreet: z
    .string()
    .trim()
    .min(4, 'Delivery street address is required')
    .max(240, 'Delivery street address is too long'),
  deliveryRegion: z
    .string()
    .trim()
    .min(2, 'Delivery state or region is required')
    .max(120, 'Delivery region is too long'),
  recipientPhone: z.string().trim().min(7).max(25).optional(),
  notes: z.string().trim().max(300).optional(),
  idempotencyKey: idempotencyKeySchema.optional(),
});

export const shopOrdersListQuerySchema = z.object({
  status: z.nativeEnum(ShopOrderLifecycleStatus).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const updateShopOrderStatusInputSchema = z.object({
  status: z.nativeEnum(ShopOrderLifecycleStatus),
});

export type ShopProductsListQueryInput = z.infer<
  typeof shopProductsListQuerySchema
>;
export type CreateShopListingInput = z.infer<
  typeof createShopListingInputSchema
>;
export type UpdateShopListingInput = z.infer<
  typeof updateShopListingInputSchema
>;
export type CreateShopOrderInput = z.infer<typeof createShopOrderInputSchema>;
export type ShopOrdersListQueryInput = z.infer<
  typeof shopOrdersListQuerySchema
>;
export type UpdateShopOrderStatusInput = z.infer<
  typeof updateShopOrderStatusInputSchema
>;
