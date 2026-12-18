import { AssetCategory, CatalogRiskLevel } from '@agrochord/types';
import { z } from 'zod';
import { koboAmountSchema, paginationQuerySchema } from './common';

const coreOnlyQuerySchema = z.preprocess((rawValue) => {
  if (rawValue === undefined || rawValue === null || rawValue === '') {
    return undefined;
  }
  if (typeof rawValue === 'boolean') {
    return rawValue;
  }
  if (typeof rawValue === 'string') {
    const normalized = rawValue.trim().toLowerCase();
    if (normalized === 'true' || normalized === '1') {
      return true;
    }
    if (normalized === 'false' || normalized === '0') {
      return false;
    }
  }
  return rawValue;
}, z.boolean().optional());

export const assetsListQuerySchema = paginationQuerySchema.extend({
  category: z.nativeEnum(AssetCategory).optional(),
  subcategory: z.string().trim().max(80).optional(),
  riskLevel: z.nativeEnum(CatalogRiskLevel).optional(),
  search: z.string().trim().max(100).optional(),
  coreOnly: coreOnlyQuerySchema,
  sort: z
    .enum(['featured', 'price_asc', 'price_desc', 'change_desc'])
    .default('featured'),
});

export const updateAssetPriceInputSchema = z.object({
  unitPriceKobo: koboAmountSchema,
  reason: z
    .string()
    .trim()
    .min(3, 'Provide a brief reason for the price update')
    .max(200, 'Reason is too long'),
});

export type AssetsListQueryInput = z.infer<typeof assetsListQuerySchema>;
export type UpdateAssetPriceInput = z.infer<typeof updateAssetPriceInputSchema>;
