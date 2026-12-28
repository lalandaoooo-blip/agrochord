import {
  AssetCategory,
  CatalogRiskLevel,
  FulfillmentOrderStatus,
  FulfillmentOrderType,
  HoldingStatus,
  KycStatus,
  UserRole,
} from '@agrochord/types';
import { z } from 'zod';

export const adminListQuerySchema = z.object({
  search: z.string().trim().max(120).optional(),
  status: z.string().trim().max(40).optional(),
  type: z.nativeEnum(FulfillmentOrderType).optional(),
  assetId: z.string().trim().min(1).max(120).optional(),
  holdingId: z.string().trim().min(1).max(120).optional(),
  role: z.nativeEnum(UserRole).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(30),
  offset: z.coerce.number().int().min(0).max(10000).default(0),
});

export type AdminListQueryInput = z.infer<typeof adminListQuerySchema>;

export const farmUpdateMetricsSchema = z
  .object({
    averageWeightKg: z.number().finite().nonnegative().max(2000).optional(),
    weeklyEggsCount: z.number().int().nonnegative().max(1_000_000).optional(),
    layingRatePercent: z.number().finite().min(0).max(100).optional(),
    mortalityPercent: z.number().finite().min(0).max(100).optional(),
    heightCm: z.number().finite().nonnegative().max(2000).optional(),
    notes: z.string().trim().max(300).optional(),
  })
  .optional();

export const createFarmUpdateInputSchema = z.object({
  assetId: z.string().trim().min(1).max(120),
  holdingId: z.string().trim().min(1).max(120).optional(),
  title: z.string().trim().min(3).max(120),
  notes: z.string().trim().min(5).max(2000),
  stageLabel: z.string().trim().min(2).max(60),
  imageUrls: z.array(z.string().trim().min(1).max(500)).max(6).default([]),
  metrics: farmUpdateMetricsSchema,
});

export type CreateFarmUpdateInput = z.infer<typeof createFarmUpdateInputSchema>;

export const updateHoldingStatusInputSchema = z.object({
  status: z.nativeEnum(HoldingStatus),
  notes: z.string().trim().max(500).optional(),
});

export type UpdateHoldingStatusInput = z.infer<
  typeof updateHoldingStatusInputSchema
>;

export const advanceFulfillmentOrderInputSchema = z.object({
  status: z.nativeEnum(FulfillmentOrderStatus),
  notes: z.string().trim().max(500).optional(),
});

export type AdvanceFulfillmentOrderInput = z.infer<
  typeof advanceFulfillmentOrderInputSchema
>;

export const priceCompositionSliceSchema = z.object({
  id: z.string().trim().min(1).max(60),
  label: z.string().trim().min(1).max(120),
  percentage: z.number().finite().min(0).max(100),
  tone: z.enum(['forest', 'success', 'accent', 'muted']),
});

export const createAdminAssetInputSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9-]+$/),
  symbol: z
    .string()
    .trim()
    .min(2)
    .max(16)
    .regex(/^[A-Z0-9-]+$/),
  name: z.string().trim().min(2).max(100),
  category: z.nativeEnum(AssetCategory),
  subcategory: z.string().trim().min(2).max(60),
  riskLevel: z.nativeEnum(CatalogRiskLevel),
  tagline: z.string().trim().min(2).max(160),
  description: z.string().trim().min(5).max(2000),
  imageKey: z.string().trim().min(2).max(80),
  imageUrl: z.string().trim().min(1).max(500).optional(),
  unitPriceKobo: z.number().int().positive().max(100_000_000_000),
  insuranceRateBps: z.number().int().min(0).max(5000),
  requiredLandUnits: z.number().int().min(0).max(100),
  maturityDays: z.number().int().positive().max(3650),
  cycleValue: z.string().trim().min(1).max(60),
  returnValue: z.string().trim().min(1).max(60),
  locationValue: z.string().trim().min(2).max(120),
  supportsRecurringYield: z.boolean(),
  availableUnits: z.number().int().min(0).max(10_000_000),
  isInfiniteSupply: z.boolean(),
  priceComposition: z.array(priceCompositionSliceSchema).max(8).optional(),
});

export type CreateAdminAssetInput = z.infer<typeof createAdminAssetInputSchema>;

export const updateAdminAssetInputSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  subcategory: z.string().trim().min(2).max(60).optional(),
  riskLevel: z.nativeEnum(CatalogRiskLevel).optional(),
  tagline: z.string().trim().min(2).max(160).optional(),
  description: z.string().trim().min(5).max(2000).optional(),
  imageKey: z.string().trim().min(2).max(80).optional(),
  imageUrl: z.string().trim().min(1).max(500).optional(),
  unitPriceKobo: z.number().int().positive().max(100_000_000_000).optional(),
  insuranceRateBps: z.number().int().min(0).max(5000).optional(),
  requiredLandUnits: z.number().int().min(0).max(100).optional(),
  maturityDays: z.number().int().positive().max(3650).optional(),
  cycleValue: z.string().trim().min(1).max(60).optional(),
  returnValue: z.string().trim().min(1).max(60).optional(),
  locationValue: z.string().trim().min(2).max(120).optional(),
  supportsRecurringYield: z.boolean().optional(),
  availableUnits: z.number().int().min(0).max(10_000_000).optional(),
  isActive: z.boolean().optional(),
  isInfiniteSupply: z.boolean().optional(),
  priceComposition: z.array(priceCompositionSliceSchema).max(8).optional(),
});

export type UpdateAdminAssetInput = z.infer<typeof updateAdminAssetInputSchema>;

export const updateUserKycInputSchema = z.object({
  kycStatus: z.nativeEnum(KycStatus),
  notes: z.string().trim().max(500).optional(),
});

export type UpdateUserKycInput = z.infer<typeof updateUserKycInputSchema>;

export const updateUserRoleInputSchema = z.object({
  role: z.nativeEnum(UserRole),
});

export type UpdateUserRoleInput = z.infer<typeof updateUserRoleInputSchema>;

export const updateUserStatusInputSchema = z.object({
  isActive: z.boolean(),
});

export type UpdateUserStatusInput = z.infer<typeof updateUserStatusInputSchema>;

export const createStaffOperatorInputSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(160),
  password: z.string().min(8).max(128),
  phoneNumber: z.string().trim().min(7).max(24).optional(),
  role: z.enum([UserRole.ADMIN, UserRole.FARM_OPS]),
});

export type CreateStaffOperatorInput = z.infer<
  typeof createStaffOperatorInputSchema
>;

export const uploadImageInputSchema = z.object({
  filename: z.string().trim().min(1).max(160),
  mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  dataBase64: z.string().trim().min(16).max(7_500_000),
});

export type UploadImageInput = z.infer<typeof uploadImageInputSchema>;

export const inviteStaffOperatorInputSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(160),
  role: z.enum([UserRole.ADMIN, UserRole.FARM_OPS]),
});

export type InviteStaffOperatorInput = z.infer<
  typeof inviteStaffOperatorInputSchema
>;

export const acceptStaffInviteInputSchema = z.object({
  token: z.string().trim().min(16).max(200),
  password: z.string().min(8).max(128),
  phoneNumber: z.string().trim().min(7).max(24).optional(),
});

export type AcceptStaffInviteInput = z.infer<
  typeof acceptStaffInviteInputSchema
>;

export const submitFarmerApplicationInputSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phoneNumber: z.string().trim().min(7).max(24),
  idNumber: z.string().trim().min(5).max(40),
  stateName: z.string().trim().min(2).max(60),
  townOrVillage: z.string().trim().min(2).max(100),
  farmSize: z.string().trim().min(1).max(60),
  selectedCrops: z.array(z.string().trim().min(1).max(60)).min(1).max(20),
  photoUrls: z.array(z.string().trim().min(1).max(500)).min(1).max(8),
});

export type SubmitFarmerApplicationInput = z.infer<
  typeof submitFarmerApplicationInputSchema
>;

export const reviewFarmerApplicationInputSchema = z
  .object({
    decision: z.enum(['APPROVE', 'REJECT']),
    rejectionReason: z.string().trim().max(500).optional(),
  })
  .refine(
    (payload) =>
      payload.decision === 'APPROVE' ||
      (typeof payload.rejectionReason === 'string' &&
        payload.rejectionReason.trim().length >= 3),
    {
      message: 'Rejection reason is required when rejecting an application',
      path: ['rejectionReason'],
    },
  );

export type ReviewFarmerApplicationInput = z.infer<
  typeof reviewFarmerApplicationInputSchema
>;
