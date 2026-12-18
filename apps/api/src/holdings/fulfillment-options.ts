import {
  AssetCategory,
  DeliveryTierType,
  FulfillmentOrderStatus,
  FulfillmentOrderType,
  type FulfillmentOptionItem,
  type FulfillmentTimelineStep,
} from '@agrochord/types';

export const PROCESSING_OPTIONS: readonly FulfillmentOptionItem[] = [
  {
    id: 'egg-powder',
    title: 'Spray-Dried Egg Powder',
    description:
      'Converted into shelf-stable pasteurized powder for commercial bakeries',
    feeKobo: 850_000,
    estimatedDays: 7,
    availableCategories: [AssetCategory.LIVESTOCK],
  },
  {
    id: 'pickled-eggs',
    title: 'Pickled & Packaged Eggs',
    description: 'Vacuum-sealed retail cartons ready for grocery distribution',
    feeKobo: 650_000,
    estimatedDays: 5,
    availableCategories: [AssetCategory.LIVESTOCK],
  },
  {
    id: 'packaged-cut',
    title: 'Cut & Vacuum-Packed Produce',
    description: 'Cleaned, trimmed, and chilled packs for wholesale kitchens',
    feeKobo: 950_000,
    estimatedDays: 6,
    availableCategories: [AssetCategory.LIVESTOCK],
  },
  {
    id: 'maize-flour',
    title: 'Fine Milled Maize Flour',
    description: 'Stone-milled and fortified 25kg food-grade sacks',
    feeKobo: 750_000,
    estimatedDays: 6,
    availableCategories: [AssetCategory.CROP],
  },
  {
    id: 'maize-grits',
    title: 'Coarse Grain Grits & Semolina',
    description: 'Graded grits prepared for cereal processors and breweries',
    feeKobo: 700_000,
    estimatedDays: 5,
    availableCategories: [AssetCategory.CROP],
  },
  {
    id: 'animal-feed',
    title: 'High-Protein Livestock Feed',
    description:
      'Pelletized feed blend sold directly to regional poultry farms',
    feeKobo: 1_050_000,
    estimatedDays: 8,
    availableCategories: [AssetCategory.CROP, AssetCategory.PLANTATION],
  },
  {
    id: 'bulk-dried',
    title: 'Sun-Dried & Cleaned Bulk Produce',
    description:
      'Moisture-controlled graded sacks sealed for storage or export',
    feeKobo: 1_200_000,
    estimatedDays: 7,
    availableCategories: [
      AssetCategory.CROP,
      AssetCategory.PLANTATION,
      AssetCategory.LAND,
    ],
  },
] as const;

export const DELIVERY_FEE_BY_TIER: Record<DeliveryTierType, bigint> = {
  [DeliveryTierType.STANDARD]: 250_000n,
  [DeliveryTierType.EXPRESS]: 500_000n,
};

export function listProcessingOptionsForCategory(
  category: AssetCategory,
): FulfillmentOptionItem[] {
  return PROCESSING_OPTIONS.filter((option) =>
    option.availableCategories.includes(category),
  );
}

export function findProcessingOptionForCategory(
  optionId: string,
  category: AssetCategory,
): FulfillmentOptionItem | undefined {
  return PROCESSING_OPTIONS.find(
    (option) =>
      option.id === optionId && option.availableCategories.includes(category),
  );
}

export function buildFulfillmentTimeline(params: {
  type: FulfillmentOrderType;
  status: FulfillmentOrderStatus;
  createdAt: Date;
  updatedAt: Date;
}): FulfillmentTimelineStep[] {
  const isProcessing = params.type === FulfillmentOrderType.PROCESSING;
  const createdIso = params.createdAt.toISOString();
  const updatedIso = params.updatedAt.toISOString();

  const statusOrder: FulfillmentOrderStatus[] = [
    FulfillmentOrderStatus.REQUESTED,
    FulfillmentOrderStatus.IN_PROGRESS,
    FulfillmentOrderStatus.READY,
    FulfillmentOrderStatus.COMPLETED,
  ];
  const currentRank = statusOrder.indexOf(params.status);

  return [
    {
      status: FulfillmentOrderStatus.REQUESTED,
      label: isProcessing ? 'Processing Requested' : 'Delivery Scheduled',
      description: isProcessing
        ? 'Your harvest has been queued at our partner processing facility.'
        : 'Your produce dispatch order has been confirmed.',
      completed: currentRank >= 0,
      timestamp: createdIso,
    },
    {
      status: FulfillmentOrderStatus.IN_PROGRESS,
      label: isProcessing ? 'Grading & Processing' : 'Packed & In Transit',
      description: isProcessing
        ? 'Partner millers and food engineers are processing your batch.'
        : 'Regional logistics partner is transporting your produce.',
      completed: currentRank >= 1,
      timestamp: currentRank >= 1 ? updatedIso : null,
    },
    {
      status: FulfillmentOrderStatus.READY,
      label: isProcessing ? 'Packaged & Quality Checked' : 'Arrived at Hub',
      description: isProcessing
        ? 'Finished batch passed quality inspection and is sealed.'
        : 'Shipment arrived at local destination depot for handoff.',
      completed: currentRank >= 2,
      timestamp: currentRank >= 2 ? updatedIso : null,
    },
    {
      status: FulfillmentOrderStatus.COMPLETED,
      label: isProcessing ? 'Processing Complete' : 'Delivered',
      description: isProcessing
        ? 'Processed produce batch has been completed and released.'
        : 'Recipient confirmed physical delivery of your produce.',
      completed: currentRank >= 3,
      timestamp: currentRank >= 3 ? updatedIso : null,
    },
  ];
}
