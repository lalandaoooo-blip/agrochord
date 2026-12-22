import {
  type AssetDetailData,
  type BuyMetricItem,
  type CheckoutMethod,
  type CostBreakdownLine,
  formatNaira,
  type HoldingItem,
  type HoldingsListResponse,
  type LandPlanPerk,
  type LandSubscriptionOption,
  type LandSubscriptionPeriodMonths,
  type OrderReceipt,
  type PlantationLeaseOption,
  type PlantationLeasePeriodYears,
  type PlantationLeasePerk,
} from '@agrochord/types';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { useAssetDetail } from '@/hooks/use-asset-detail';
import {
  AGROCHORD_QUERY_KEYS,
  invalidateAgrochordQueries,
} from '@/hooks/use-live-queries';
import { agrochordApiClient } from '@/services/api-client';
import { useOrderReceiptStore } from '@/stores/use-order-receipt-store';
import { useWalletStore } from '@/stores/use-wallet-store';

export const CROP_AMOUNT_PRESETS_NAIRA: readonly number[] = [
  50_000,
  100_000,
  250_000,
  500_000,
];

export const LAND_SUBSCRIPTION_OPTIONS: readonly LandSubscriptionOption[] = [
  { months: 1, label: '1 Month' },
  { months: 6, label: '6 Months' },
  { months: 12, label: '1 Year' },
];

export const PLANTATION_LEASE_OPTIONS: readonly PlantationLeaseOption[] = [
  { years: 1, label: '1 Year' },
  { years: 2, label: '2 Years' },
  { years: 3, label: '3 Years' },
];

const MAX_ASSET_QUANTITY = 50;
const MIN_ASSET_QUANTITY = 1;

function prependHoldingToCache(
  existing: HoldingsListResponse | undefined,
  newHolding: HoldingItem,
): HoldingsListResponse {
  if (!existing) {
    return {
      items: [newHolding],
      pagination: {
        page: 1,
        limit: 50,
        totalItems: 1,
        totalPages: 1,
        hasNextPage: false,
      },
      summary: {
        totalHoldings: 1,
        activeGrowingCount: 1,
        maturedCount: 0,
        listedCount: 0,
        fulfillmentCount: 0,
        completedCount: 0,
        totalPortfolioValueKobo: newHolding.currentValueKobo,
        totalPrincipalKobo: newHolding.purchasePriceKobo,
        totalYieldEarnedKobo: newHolding.totalYieldEarnedKobo,
      },
    };
  }

  if (existing.items.some((entry) => entry.id === newHolding.id)) {
    return existing;
  }

  const nextTotalItems = existing.pagination.totalItems + 1;
  return {
    items: [newHolding, ...existing.items],
    pagination: {
      ...existing.pagination,
      totalItems: nextTotalItems,
      totalPages: Math.max(
        1,
        Math.ceil(nextTotalItems / Math.max(existing.pagination.limit, 1)),
      ),
    },
    summary: {
      ...existing.summary,
      totalHoldings: existing.summary.totalHoldings + 1,
      activeGrowingCount: existing.summary.activeGrowingCount + 1,
      totalPortfolioValueKobo:
        existing.summary.totalPortfolioValueKobo + newHolding.currentValueKobo,
      totalPrincipalKobo:
        existing.summary.totalPrincipalKobo + newHolding.purchasePriceKobo,
      totalYieldEarnedKobo:
        existing.summary.totalYieldEarnedKobo + newHolding.totalYieldEarnedKobo,
    },
  };
}

function resolveCheckoutMethod(asset: AssetDetailData): CheckoutMethod {
  if (asset.category === 'Crops') {
    return 'amount';
  }
  if (asset.category === 'Land') {
    return 'subscription';
  }
  if (asset.category === 'Plantations') {
    return 'plantation_lease';
  }
  return 'quantity';
}

function resolveHeroMetadata(asset: AssetDetailData) {
  if (asset.category === 'Land') {
    return {
      topBarTitle: `Subscribe ${asset.name}`,
      heroBadgeLabel: 'Recommended',
      heroTitle: `${asset.name} Plan`,
      heroSubtitle: asset.tagline,
    };
  }

  if (asset.category === 'Plantations') {
    return {
      topBarTitle: `Lease ${asset.name}`,
      heroBadgeLabel: 'Established Plantation',
      heroTitle: `${asset.name} Plantation`,
      heroSubtitle: asset.tagline,
    };
  }

  if (asset.category === 'Crops') {
    return {
      topBarTitle: `Buy ${asset.name}`,
      heroBadgeLabel: 'Popular Choice',
      heroTitle: `${asset.name} Investment`,
      heroSubtitle: asset.tagline,
    };
  }

  return {
    topBarTitle: `Buy ${asset.name.replace('Premium ', '')}`,
    heroBadgeLabel: 'Premium Asset',
    heroTitle: `${asset.name.replace('Premium ', '')} Investment`,
    heroSubtitle: asset.tagline,
  };
}

function buildMetricsStrip(asset: AssetDetailData): readonly BuyMetricItem[] {
  const formattedUnitPrice = formatNaira(asset.unitPriceKobo).replace(
    '.00',
    '',
  );

  if (asset.category === 'Land') {
    return [
      {
        id: 'rate',
        iconKey: 'price',
        value: `${formattedUnitPrice}/mo`,
        label: 'Rate',
      },
      {
        id: 'area',
        iconKey: 'area',
        value: `${asset.landAreaSqm ?? 200} sqm`,
        label: 'Plot Size',
      },
      {
        id: 'capacity',
        iconKey: 'capacity',
        value: `${asset.landCapacityUnits ?? 5} LU`,
        label: 'Capacity',
      },
    ];
  }

  if (asset.category === 'Plantations') {
    return [
      {
        id: 'price',
        iconKey: 'price',
        value: `${formattedUnitPrice}/yr`,
        label: 'Annual Rate',
      },
      {
        id: 'trees',
        iconKey: 'capacity',
        value: `${asset.treesPerUnit ?? 5} / unit`,
        label: 'Trees',
      },
      {
        id: 'area',
        iconKey: 'area',
        value: `${asset.unitAreaSqm ?? 350} sqm`,
        label: 'Plot Area',
      },
    ];
  }

  const weeklyChange = asset.seriesByTimeframe['1W'].changePercent;
  const formattedChange =
    weeklyChange >= 0
      ? `+${weeklyChange.toFixed(1)}%`
      : `${weeklyChange.toFixed(1)}%`;

  if (asset.category === 'Crops') {
    return [
      {
        id: 'price',
        iconKey: 'price',
        value: formattedUnitPrice,
        label: 'Per Unit',
      },
      {
        id: 'growth',
        iconKey: 'growth',
        value: formattedChange,
        label: 'This Week',
      },
      {
        id: 'land-need',
        iconKey: 'capacity',
        value: `${asset.requiredLandUnits ?? 1} LU / unit`,
        label: 'Land Need',
      },
    ];
  }

  return [
    {
      id: 'price',
      iconKey: 'price',
      value: formattedUnitPrice,
      label: 'Per Unit',
    },
    {
      id: 'growth',
      iconKey: 'growth',
      value: formattedChange,
      label: 'This Week',
    },
    {
      id: 'maturity',
      iconKey: 'maturity',
      value: asset.cycleValue,
      label: 'Maturity',
    },
  ];
}

function buildLandPerks(asset: AssetDetailData): readonly LandPlanPerk[] {
  const sqm = asset.landAreaSqm ?? 400;
  const landUnits = asset.landCapacityUnits ?? 10;

  return [
    {
      id: 'capacity',
      iconKey: 'capacity',
      title: `${sqm} sqm · ${landUnits} Land Units (LU)`,
      subtitle: 'Dedicated farmland capacity allocated immediately',
    },
    {
      id: 'crops',
      iconKey: 'crops',
      title: 'Eligible for Maize & Multi-Crop Mixing',
      subtitle: 'Plant and combine seasonal crops up to free LU capacity',
    },
    {
      id: 'renewal',
      iconKey: 'renewal',
      title: '60-Day Grace Renewal Protection',
      subtitle: 'Automated reminders sent on days 50, 55, and 58',
    },
  ];
}

function buildPlantationPerks(
  asset: AssetDetailData,
  unitCount: number,
  leaseYears: PlantationLeasePeriodYears,
): readonly PlantationLeasePerk[] {
  const totalTrees = unitCount * (asset.treesPerUnit ?? 5);
  const totalSqm = unitCount * (asset.unitAreaSqm ?? 350);
  const yearLabel = leaseYears === 1 ? '1 year' : `${leaseYears} years`;

  return [
    {
      id: 'trees',
      iconKey: 'trees',
      title: `${totalTrees} Mature Trees · ${totalSqm} sqm`,
      subtitle: 'Dedicated established trees allocated immediately',
    },
    {
      id: 'yield',
      iconKey: 'yield',
      title: '100% Harvest Ownership · No Land Plan Needed',
      subtitle: `Every harvest from these trees belongs to you for ${yearLabel}`,
    },
    {
      id: 'renewal',
      iconKey: 'renewal',
      title: 'Priority Lease Renewal Before Expiry',
      subtitle: 'Automated reminders sent 60, 30, and 7 days prior to expiry',
    },
  ];
}

function formatOrderTimestamp(date: Date): {
  dateStamp: string;
  displayLabel: string;
} {
  const year = String(date.getFullYear());
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const formattedDate = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const formattedTime = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  return {
    dateStamp: `${year}${month}${day}`,
    displayLabel: `${formattedDate} · ${formattedTime}`,
  };
}

function allocateInclusiveBreakdown(
  totalKobo: number,
  secondarySpecs: readonly {
    id: string;
    label: string;
    rate: number;
    iconKey: CostBreakdownLine['iconKey'];
  }[],
  primaryLine: {
    id: string;
    label: string;
    iconKey: CostBreakdownLine['iconKey'];
  },
): readonly CostBreakdownLine[] {
  let allocatedSecondaryKobo = 0;
  const secondaryLines: CostBreakdownLine[] = secondarySpecs.map((spec) => {
    const amountKobo = Math.round(totalKobo * spec.rate);
    allocatedSecondaryKobo += amountKobo;
    return {
      id: spec.id,
      label: spec.label,
      amountKobo,
      iconKey: spec.iconKey,
    };
  });

  const primaryAmountKobo = Math.max(0, totalKobo - allocatedSecondaryKobo);
  return [
    {
      id: primaryLine.id,
      label: primaryLine.label,
      amountKobo: primaryAmountKobo,
      iconKey: primaryLine.iconKey,
    },
    ...secondaryLines,
  ];
}

export function useBuyAsset(assetId: string, initialQuantity?: number) {
  const queryClient = useQueryClient();
  const { asset, rawDetail } = useAssetDetail(assetId);
  const checkoutMethod = useMemo(() => resolveCheckoutMethod(asset), [asset]);

  const walletQuery = useQuery({
    queryKey: AGROCHORD_QUERY_KEYS.wallet,
    queryFn: () => agrochordApiClient.getWalletSummary(),
  });

  const landSubQuery = useQuery({
    queryKey: AGROCHORD_QUERY_KEYS.landSubscriptions,
    queryFn: () => agrochordApiClient.getMyLandSubscriptions(),
  });

  const liveWalletBalanceKobo = walletQuery.data?.availableBalanceKobo ?? 0;

  const resolvedInitialQuantity =
    initialQuantity !== undefined &&
    Number.isFinite(initialQuantity) &&
    initialQuantity >= MIN_ASSET_QUANTITY
      ? Math.min(MAX_ASSET_QUANTITY, Math.floor(initialQuantity))
      : asset.id === 'cattle'
        ? 2
        : 1;

  const [quantity, setQuantity] = useState<number>(resolvedInitialQuantity);
  const [selectedMonths, setSelectedMonths] =
    useState<LandSubscriptionPeriodMonths>(1);
  const [selectedLeaseYears, setSelectedLeaseYears] =
    useState<PlantationLeasePeriodYears>(1);
  const [isBreakdownExpanded, setIsBreakdownExpanded] = useState<boolean>(true);
  const [hasAcceptedTerms, setHasAcceptedTerms] = useState<boolean>(false);
  const [isOutcomesModalVisible, setIsOutcomesModalVisible] =
    useState<boolean>(false);
  const [isSupportModalVisible, setIsSupportModalVisible] =
    useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const decrementQuantity = () => {
    setQuantity((previous) => Math.max(MIN_ASSET_QUANTITY, previous - 1));
  };

  const incrementQuantity = () => {
    setQuantity((previous) => Math.min(MAX_ASSET_QUANTITY, previous + 1));
  };

  const toggleBreakdownExpanded = () => {
    setIsBreakdownExpanded((previous) => !previous);
  };

  const toggleAcceptedTerms = () => {
    setHasAcceptedTerms((previous) => !previous);
  };

  const baseCostKobo = useMemo(() => {
    if (checkoutMethod === 'subscription') {
      return asset.unitPriceKobo;
    }
    return asset.unitPriceKobo * quantity;
  }, [asset.unitPriceKobo, checkoutMethod, quantity]);

  const insuranceRateBps = rawDetail?.insuranceRateBps ?? 500;
  const insuranceKobo =
    checkoutMethod === 'subscription'
      ? 0
      : Math.floor((baseCostKobo * insuranceRateBps) / 10_000);

  const activeLandSub = landSubQuery.data?.activeSubscription ?? null;
  const totalLandUnits =
    activeLandSub?.totalCapacityUnits ?? asset.userTotalLandUnits ?? 0;
  const freeLandUnits =
    activeLandSub?.freeCapacityUnits ?? asset.userFreeLandUnits ?? 0;
  const usedLandUnits =
    activeLandSub?.usedCapacityUnits ??
    Math.max(0, totalLandUnits - freeLandUnits);
  const requiredLandUnits =
    checkoutMethod === 'amount'
      ? quantity * (asset.requiredLandUnits ?? 1)
      : 0;
  const projectedUsedLandUnits = usedLandUnits + requiredLandUnits;
  const hasInsufficientLand =
    checkoutMethod === 'amount' && requiredLandUnits > freeLandUnits;

  const estimatedSellValueKobo = Math.round(baseCostKobo * 1.2);
  const expectedReturnMinKobo = Math.round(baseCostKobo * 1.15);
  const expectedReturnMaxKobo = Math.round(baseCostKobo * 1.25);

  const breakdownLines = useMemo<readonly CostBreakdownLine[]>(() => {
    const unitLabel = quantity === 1 ? 'unit' : 'units';

    if (checkoutMethod === 'quantity') {
      return allocateInclusiveBreakdown(
        baseCostKobo,
        [
          {
            id: 'feed',
            label: 'Feed & Nutrition (30%)',
            rate: 0.3,
            iconKey: 'feed',
          },
          {
            id: 'vet',
            label: 'Veterinary & Farm Care (8%)',
            rate: 0.08,
            iconKey: 'veterinary',
          },
          {
            id: 'management',
            label: 'Farm Management (7%)',
            rate: 0.07,
            iconKey: 'management',
          },
          {
            id: 'insurance',
            label: 'Insurance Premium (5%)',
            rate: 0.05,
            iconKey: 'insurance',
          },
          {
            id: 'platform',
            label: 'Platform Fee (8%)',
            rate: 0.08,
            iconKey: 'platform',
          },
        ],
        {
          id: 'asset-cost',
          label: `${asset.name.replace('Premium ', '')} Cost (42% · ${quantity} ${unitLabel})`,
          iconKey: 'asset',
        },
      );
    }

    if (checkoutMethod === 'amount') {
      return allocateInclusiveBreakdown(
        baseCostKobo,
        [
          {
            id: 'feed',
            label: 'Nutrition & Irrigation (30%)',
            rate: 0.3,
            iconKey: 'feed',
          },
          {
            id: 'vet',
            label: 'Farm Care (8%)',
            rate: 0.08,
            iconKey: 'veterinary',
          },
          {
            id: 'management',
            label: 'Farm Management (7%)',
            rate: 0.07,
            iconKey: 'management',
          },
          {
            id: 'insurance',
            label: 'Insurance Premium (5%)',
            rate: 0.05,
            iconKey: 'insurance',
          },
          {
            id: 'platform',
            label: 'Platform Fee (8%)',
            rate: 0.08,
            iconKey: 'platform',
          },
        ],
        {
          id: 'asset-cost',
          label: `Seed & Inputs (42% · ${quantity} ${unitLabel})`,
          iconKey: 'asset',
        },
      );
    }

    if (checkoutMethod === 'plantation_lease') {
      const yearLabel = selectedLeaseYears === 1 ? 'yr' : 'yrs';
      return allocateInclusiveBreakdown(
        baseCostKobo,
        [
          {
            id: 'operations',
            label: 'Estate Agronomy & Harvest Ops (29%)',
            rate: 0.29,
            iconKey: 'operations',
          },
          {
            id: 'management',
            label: 'Estate Management (10%)',
            rate: 0.1,
            iconKey: 'management',
          },
          {
            id: 'insurance',
            label: 'Insurance Premium (5%)',
            rate: 0.05,
            iconKey: 'insurance',
          },
          {
            id: 'platform',
            label: 'Platform Fee (8%)',
            rate: 0.08,
            iconKey: 'platform',
          },
        ],
        {
          id: 'asset-cost',
          label: `Mature Tree Lease (48% · ${quantity} ${unitLabel} × ${selectedLeaseYears} ${yearLabel})`,
          iconKey: 'asset',
        },
      );
    }

    return [];
  }, [asset.name, baseCostKobo, checkoutMethod, quantity, selectedLeaseYears]);

  const grandTotalKobo = baseCostKobo + insuranceKobo;

  const hasValidCropAmount = quantity >= MIN_ASSET_QUANTITY;
  const hasInsufficientWallet = grandTotalKobo > liveWalletBalanceKobo;

  const canSubmitOrder =
    !isSubmitting &&
    hasAcceptedTerms &&
    hasValidCropAmount &&
    !hasInsufficientLand &&
    !hasInsufficientWallet &&
    grandTotalKobo > 0;

  const heroMeta = useMemo(() => resolveHeroMetadata(asset), [asset]);
  const metrics = useMemo(() => buildMetricsStrip(asset), [asset]);
  const planPerks = useMemo(() => buildLandPerks(asset), [asset]);
  const plantationPerks = useMemo(
    () => buildPlantationPerks(asset, quantity, selectedLeaseYears),
    [asset, quantity, selectedLeaseYears],
  );

  const termsText =
    checkoutMethod === 'subscription'
      ? 'I agree to the terms and 60-day grace renewal policy for this land subscription.'
      : checkoutMethod === 'plantation_lease'
        ? 'I agree to the plantation lease terms, harvest attribution policy, and expiry renewal schedule.'
        : 'I understand the possible outcomes and agree to proceed with this investment.';

  const ctaLabel =
    checkoutMethod === 'subscription'
      ? 'Subscribe Now'
      : checkoutMethod === 'plantation_lease'
        ? 'Lease Now'
        : 'Buy Now';

  const submitOrder = async (): Promise<OrderReceipt> => {
    setIsSubmitting(true);
    try {
      const idempotencyKey = `mob_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const unitLabel = quantity === 1 ? 'Unit' : 'Units';
      const targetAssetSlugOrId = rawDetail?.slug ?? asset.id;

      let orderId = idempotencyKey;
      let totalPaidKobo = grandTotalKobo;
      let badgeLabel = `${quantity} ${unitLabel}`;
      let headline = 'Order Successful!';
      let confirmationMessage = `Your ${asset.name.toLowerCase()} investment has been processed successfully.`;

      if (checkoutMethod === 'subscription') {
        const subResult = activeLandSub
          ? await agrochordApiClient.changeLandPlan({
              targetPlanSlug: targetAssetSlugOrId,
              idempotencyKey,
            })
          : await agrochordApiClient.subscribeToLandPlan({
              landPlanSlug: targetAssetSlugOrId,
              autoRenew: true,
              idempotencyKey,
            });
        orderId = subResult.transactionReference ?? subResult.subscription.id;
        totalPaidKobo = subResult.chargedAmountKobo;
        badgeLabel = `${subResult.subscription.plan.name} · ${subResult.subscription.totalCapacityUnits} LU`;
        headline = 'Subscription Active!';
        confirmationMessage = `Your ${subResult.subscription.plan.name.toLowerCase()} farmland subscription is now active.`;
      } else {
        const purchaseResult = await agrochordApiClient.purchaseAsset({
          assetId: targetAssetSlugOrId,
          quantity,
          ...(checkoutMethod === 'plantation_lease'
            ? { leaseYears: selectedLeaseYears }
            : {}),
          idempotencyKey,
        });
        orderId = purchaseResult.transactionReference;
        totalPaidKobo = purchaseResult.totalChargedKobo;
        useWalletStore
          .getState()
          .setBalanceFromServer(purchaseResult.walletAvailableBalanceKobo);

        queryClient.setQueryData<HoldingsListResponse>(
          AGROCHORD_QUERY_KEYS.holdings,
          (existing) => prependHoldingToCache(existing, purchaseResult.holding),
        );
        queryClient.setQueryData<HoldingsListResponse>(
          [...AGROCHORD_QUERY_KEYS.holdings, 'home-preview'],
          (existing) => prependHoldingToCache(existing, purchaseResult.holding),
        );

        if (checkoutMethod === 'amount') {
          badgeLabel = `${quantity} ${unitLabel} · ${requiredLandUnits} LU`;
          confirmationMessage = `Your ${asset.name.toLowerCase()} order (${requiredLandUnits} LU reserved) has been processed successfully.`;
        } else if (checkoutMethod === 'plantation_lease') {
          const yearLabel =
            selectedLeaseYears === 1 ? '1 Year' : `${selectedLeaseYears} Years`;
          const totalTrees = quantity * (asset.treesPerUnit ?? 5);
          badgeLabel = `${quantity} ${unitLabel} · ${yearLabel}`;
          headline = 'Plantation Lease Active!';
          confirmationMessage = `Your ${asset.name.toLowerCase()} lease (${totalTrees} mature trees for ${yearLabel.toLowerCase()}) is now active.`;
        }
      }

      const { displayLabel } = formatOrderTimestamp(new Date());
      const receipt: OrderReceipt = {
        orderId,
        assetId: targetAssetSlugOrId,
        assetName: asset.name,
        category: asset.category,
        imageKey: asset.imageKey,
        badgeLabel,
        totalPaidKobo,
        dateTimeLabel: displayLabel,
        paymentMethodLabel: 'Wallet Balance',
        headline,
        confirmationMessage,
      };

      useOrderReceiptStore.getState().setLatestReceipt(receipt);
      void invalidateAgrochordQueries(queryClient);
      return receipt;
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    asset,
    checkoutMethod,
    walletBalanceKobo: liveWalletBalanceKobo,
    topBarTitle: heroMeta.topBarTitle,
    heroBadgeLabel: heroMeta.heroBadgeLabel,
    heroTitle: heroMeta.heroTitle,
    heroSubtitle: heroMeta.heroSubtitle,
    metrics,
    planPerks,
    plantationPerks,
    quantity,
    decrementQuantity,
    incrementQuantity,
    selectedMonths,
    setSelectedMonths,
    selectedLeaseYears,
    setSelectedLeaseYears,
    baseCostKobo,
    breakdownLines,
    grandTotalKobo,
    isBreakdownExpanded,
    toggleBreakdownExpanded,
    requiredLandUnits,
    usedLandUnits,
    totalLandUnits,
    projectedUsedLandUnits,
    freeLandUnits,
    hasInsufficientLand,
    estimatedSellValueKobo,
    expectedReturnMinKobo,
    expectedReturnMaxKobo,
    hasAcceptedTerms,
    toggleAcceptedTerms,
    termsText,
    hasInsufficientWallet,
    hasValidCropAmount,
    canSubmitOrder,
    ctaLabel,
    isOutcomesModalVisible,
    setIsOutcomesModalVisible,
    isSupportModalVisible,
    setIsSupportModalVisible,
    isSubmitting,
    submitOrder,
  };
}
