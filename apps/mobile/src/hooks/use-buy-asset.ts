import {
  type AssetDetailData,
  type BuyMetricItem,
  type CheckoutMethod,
  type CostBreakdownLine,
  formatNaira,
  type LandPlanPerk,
  type LandSubscriptionOption,
  type LandSubscriptionPeriodMonths,
  type OrderReceipt,
} from '@agrochord/types';
import { useMemo, useState } from 'react';
import { getAssetDetailById } from '@/hooks/use-asset-detail';
import { useOrderReceiptStore } from '@/stores/use-order-receipt-store';

export const MOCK_WALLET_BALANCE_KOBO = 84_275_000;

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

const MAX_LIVESTOCK_QUANTITY = 50;
const MIN_LIVESTOCK_QUANTITY = 1;
const MIN_CROP_NAIRA = 1_000;

function resolveCheckoutMethod(asset: AssetDetailData): CheckoutMethod {
  if (asset.category === 'Crops') {
    return 'amount';
  }
  if (asset.category === 'Land') {
    return 'subscription';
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

export function useBuyAsset(assetId: string) {
  const asset = useMemo(() => getAssetDetailById(assetId), [assetId]);
  const checkoutMethod = useMemo(() => resolveCheckoutMethod(asset), [asset]);

  const [quantity, setQuantity] = useState<number>(
    asset.id === 'cattle' ? 2 : 1,
  );
  const [amountNairaText, setAmountNairaText] = useState<string>('100000');
  const [selectedMonths, setSelectedMonths] =
    useState<LandSubscriptionPeriodMonths>(1);
  const [isBreakdownExpanded, setIsBreakdownExpanded] = useState<boolean>(true);
  const [hasAcceptedTerms, setHasAcceptedTerms] = useState<boolean>(false);
  const [isOutcomesModalVisible, setIsOutcomesModalVisible] =
    useState<boolean>(false);
  const [isSupportModalVisible, setIsSupportModalVisible] =
    useState<boolean>(false);

  const decrementQuantity = () => {
    setQuantity((previous) => Math.max(MIN_LIVESTOCK_QUANTITY, previous - 1));
  };

  const incrementQuantity = () => {
    setQuantity((previous) => Math.min(MAX_LIVESTOCK_QUANTITY, previous + 1));
  };

  const updateAmountNairaText = (rawText: string) => {
    const digitsOnly = rawText.replace(/[^0-9]/g, '');
    setAmountNairaText(digitsOnly);
  };

  const selectAmountPreset = (presetNaira: number) => {
    setAmountNairaText(String(presetNaira));
  };

  const clearAmountText = () => {
    setAmountNairaText('');
  };

  const toggleBreakdownExpanded = () => {
    setIsBreakdownExpanded((previous) => !previous);
  };

  const toggleAcceptedTerms = () => {
    setHasAcceptedTerms((previous) => !previous);
  };

  const parsedCropNaira = Number.parseInt(amountNairaText || '0', 10);
  const safeCropNaira = Number.isFinite(parsedCropNaira) ? parsedCropNaira : 0;

  const baseCostKobo = useMemo(() => {
    if (checkoutMethod === 'quantity') {
      return asset.unitPriceKobo * quantity;
    }
    if (checkoutMethod === 'amount') {
      return safeCropNaira * 100;
    }
    return asset.unitPriceKobo * selectedMonths;
  }, [
    asset.unitPriceKobo,
    checkoutMethod,
    quantity,
    safeCropNaira,
    selectedMonths,
  ]);

  const estimatedUnits =
    checkoutMethod === 'amount' && asset.unitPriceKobo > 0
      ? baseCostKobo / asset.unitPriceKobo
      : 0;
  const estimatedUnitsLabel =
    estimatedUnits > 0 ? `${estimatedUnits.toFixed(1)} units` : '0.0 units';

  const requiredLandUnits =
    checkoutMethod === 'amount' && estimatedUnits > 0
      ? Math.max(
          1,
          Math.ceil(estimatedUnits * (asset.requiredLandUnits ?? 1)),
        )
      : 0;
  const freeLandUnits = asset.userFreeLandUnits ?? 4;
  const hasInsufficientLand =
    checkoutMethod === 'amount' && requiredLandUnits > freeLandUnits;

  const expectedReturnMinKobo = Math.round(baseCostKobo * 1.15);
  const expectedReturnMaxKobo = Math.round(baseCostKobo * 1.25);

  const breakdownLines = useMemo<readonly CostBreakdownLine[]>(() => {
    if (checkoutMethod === 'quantity') {
      const feedKobo = Math.round(baseCostKobo * 0.2);
      const vetKobo = Math.round(baseCostKobo * 0.1);
      const managementKobo = Math.round(baseCostKobo * 0.07);
      const insuranceKobo = Math.round(baseCostKobo * 0.05);
      const platformFeeKobo = Math.round(baseCostKobo * 0.02);

      return [
        {
          id: 'asset-cost',
          label: `${asset.name.replace('Premium ', '')} Cost (${quantity} ${quantity === 1 ? 'unit' : 'units'})`,
          amountKobo: baseCostKobo,
          iconKey: 'asset',
        },
        {
          id: 'feed',
          label: 'Feed & Nutrition',
          amountKobo: feedKobo,
          iconKey: 'feed',
        },
        {
          id: 'vet',
          label: 'Veterinary & Farm Care',
          amountKobo: vetKobo,
          iconKey: 'veterinary',
        },
        {
          id: 'management',
          label: 'Farm Management',
          amountKobo: managementKobo,
          iconKey: 'management',
        },
        {
          id: 'insurance',
          label: 'Insurance Premium (5%)',
          amountKobo: insuranceKobo,
          iconKey: 'insurance',
        },
        {
          id: 'platform',
          label: 'Platform Fee (2%)',
          amountKobo: platformFeeKobo,
          iconKey: 'platform',
        },
      ];
    }

    if (checkoutMethod === 'amount') {
      const operationsKobo = Math.round(baseCostKobo * 0.08);
      const insuranceKobo = Math.round(baseCostKobo * 0.05);
      const platformFeeKobo = Math.round(baseCostKobo * 0.02);

      return [
        {
          id: 'asset-cost',
          label: `${asset.name} (${estimatedUnitsLabel})`,
          amountKobo: baseCostKobo,
          iconKey: 'asset',
        },
        {
          id: 'operations',
          label: 'Farm Operations',
          amountKobo: operationsKobo,
          iconKey: 'operations',
        },
        {
          id: 'insurance',
          label: 'Insurance Premium (5%)',
          amountKobo: insuranceKobo,
          iconKey: 'insurance',
        },
        {
          id: 'platform',
          label: 'Platform Fee (2%)',
          amountKobo: platformFeeKobo,
          iconKey: 'platform',
        },
      ];
    }

    return [];
  }, [asset.name, baseCostKobo, checkoutMethod, estimatedUnitsLabel, quantity]);

  const grandTotalKobo = useMemo(() => {
    if (checkoutMethod === 'subscription') {
      return baseCostKobo;
    }
    return breakdownLines.reduce(
      (accumulator, line) => accumulator + line.amountKobo,
      0,
    );
  }, [baseCostKobo, breakdownLines, checkoutMethod]);

  const hasValidCropAmount =
    checkoutMethod !== 'amount' || safeCropNaira >= MIN_CROP_NAIRA;
  const hasInsufficientWallet = grandTotalKobo > MOCK_WALLET_BALANCE_KOBO;

  const canSubmitOrder =
    hasAcceptedTerms &&
    hasValidCropAmount &&
    !hasInsufficientLand &&
    !hasInsufficientWallet &&
    grandTotalKobo > 0;

  const heroMeta = useMemo(() => resolveHeroMetadata(asset), [asset]);
  const metrics = useMemo(() => buildMetricsStrip(asset), [asset]);
  const planPerks = useMemo(() => buildLandPerks(asset), [asset]);

  const termsText =
    checkoutMethod === 'subscription'
      ? 'I agree to the terms and 60-day grace renewal policy for this land subscription.'
      : 'I understand the possible outcomes and agree to proceed with this investment.';

  const ctaLabel =
    checkoutMethod === 'subscription' ? 'Subscribe Now' : 'Buy Now';

  const submitOrder = (): OrderReceipt => {
    const timestamp = new Date();
    const { dateStamp, displayLabel } = formatOrderTimestamp(timestamp);
    const sequenceSuffix = String(timestamp.getSeconds()).padStart(3, '0');
    const selectedOption =
      LAND_SUBSCRIPTION_OPTIONS.find(
        (option) => option.months === selectedMonths,
      ) ?? LAND_SUBSCRIPTION_OPTIONS[0]!;

    let badgeLabel = `${quantity} ${quantity === 1 ? 'Unit' : 'Units'}`;
    let headline = 'Order Successful!';
    let confirmationMessage = `Your ${asset.name.toLowerCase()} investment has been processed successfully.`;

    if (checkoutMethod === 'amount') {
      badgeLabel = estimatedUnitsLabel;
      confirmationMessage = `Your ${asset.name.toLowerCase()} order (${requiredLandUnits} LU reserved) has been processed successfully.`;
    } else if (checkoutMethod === 'subscription') {
      badgeLabel = `${selectedOption.label} · ${asset.landCapacityUnits ?? 5} LU`;
      headline = 'Subscription Active!';
      confirmationMessage = `Your ${asset.name.toLowerCase()} farmland subscription is now active.`;
    }

    const receipt: OrderReceipt = {
      orderId: `#AG${dateStamp}-${sequenceSuffix}`,
      assetId: asset.id,
      assetName: asset.name,
      category: asset.category,
      imageKey: asset.imageKey,
      badgeLabel,
      totalPaidKobo: grandTotalKobo,
      dateTimeLabel: displayLabel,
      paymentMethodLabel: 'Wallet Balance',
      headline,
      confirmationMessage,
    };

    useOrderReceiptStore.getState().setLatestReceipt(receipt);
    return receipt;
  };

  return {
    asset,
    checkoutMethod,
    walletBalanceKobo: MOCK_WALLET_BALANCE_KOBO,
    topBarTitle: heroMeta.topBarTitle,
    heroBadgeLabel: heroMeta.heroBadgeLabel,
    heroTitle: heroMeta.heroTitle,
    heroSubtitle: heroMeta.heroSubtitle,
    metrics,
    planPerks,
    quantity,
    decrementQuantity,
    incrementQuantity,
    amountNairaText,
    safeCropNaira,
    updateAmountNairaText,
    selectAmountPreset,
    clearAmountText,
    selectedMonths,
    setSelectedMonths,
    baseCostKobo,
    breakdownLines,
    grandTotalKobo,
    isBreakdownExpanded,
    toggleBreakdownExpanded,
    estimatedUnitsLabel,
    requiredLandUnits,
    freeLandUnits,
    hasInsufficientLand,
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
    submitOrder,
  };
}
