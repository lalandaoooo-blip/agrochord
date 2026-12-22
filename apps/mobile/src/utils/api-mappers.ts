import {
  type ActivityIconKind,
  AssetCategory,
  type AssetChartTimeframe,
  type AssetDetailData,
  type AssetTimeframeSeries,
  CatalogRiskLevel,
  type HoldingImageKey,
  type HoldingItem,
  type HoldingOverviewItem,
  type HoldingPerformanceTimeframe,
  HoldingStatus,
  LedgerDirection,
  LedgerTransactionKind,
  LedgerTransactionStatus,
  type MarketAssetCategory,
  type MarketAssetImageKey,
  type MarketAssetRow,
  type MarketAssetSubcategory,
  type MarketRiskLevel,
  type PortfolioHolding,
  type PortfolioHoldingImageKey,
  type PortfolioHoldingStatus,
  type PortfolioSnapshot,
  type PortfolioTimeframe,
  type SavedBankAccountItem,
  type SellerDeliveryMode,
  type SellerListing,
  type SellerShopListingItem,
  type ShopCatalogProductItem,
  ShopCatalogCategory,
  type ShopDeliveryOption,
  ShopFulfillmentMode,
  type ShopListingOriginTab,
  type ShopListingSource,
  type ShopOrder,
  ShopOrderLifecycleStatus,
  type ShopOrderRecord,
  type ShopOrderStage,
  ShopOriginType,
  type ShopPaymentMethod,
  type ShopProduct,
  type ShopProductCategory,
  ShopProductStatus,
  ShopCheckoutMethod,
  ShopShippingTier,
  type WalletBankAccount,
  type WalletLedgerTransactionItem,
  type WalletTransaction,
  type WalletTransactionStatus,
  type CatalogAssetDetail,
  type CatalogAssetItem,
} from '@agrochord/types';

export function mapAssetCategoryToUi(
  category: AssetCategory,
): MarketAssetCategory {
  if (category === AssetCategory.LIVESTOCK) {
    return 'Livestock';
  }
  if (category === AssetCategory.CROP) {
    return 'Crops';
  }
  if (category === AssetCategory.PLANTATION) {
    return 'Plantations';
  }
  return 'Land';
}

export function mapRiskLevelToUi(
  riskLevel: CatalogRiskLevel,
): MarketRiskLevel {
  if (riskLevel === CatalogRiskLevel.HIGH) {
    return 'High Risk';
  }
  if (riskLevel === CatalogRiskLevel.MEDIUM) {
    return 'Medium Risk';
  }
  return 'Low Risk';
}

export function resolveMarketAssetImageKey(
  imageKey: string,
  category?: AssetCategory,
): MarketAssetImageKey {
  if (
    imageKey === 'holding-cattle-herd' ||
    imageKey === 'asset-layer-hens' ||
    imageKey === 'asset-maize' ||
    imageKey === 'asset-farmland' ||
    imageKey === 'asset-fish-farming'
  ) {
    return imageKey;
  }
  if (category === AssetCategory.LIVESTOCK) {
    return 'holding-cattle-herd';
  }
  if (category === AssetCategory.CROP) {
    return 'asset-maize';
  }
  return 'asset-farmland';
}

export function resolveHoldingOverviewImageKey(
  imageKey: string,
  category: AssetCategory,
): HoldingImageKey {
  if (
    imageKey === 'holding-cattle-herd' ||
    imageKey === 'asset-layer-hens' ||
    imageKey === 'asset-maize'
  ) {
    return imageKey;
  }
  if (category === AssetCategory.LIVESTOCK) {
    return 'holding-cattle-herd';
  }
  return 'asset-maize';
}

export function resolvePortfolioImageKey(
  imageKey: string,
  category: AssetCategory,
): PortfolioHoldingImageKey {
  return resolveMarketAssetImageKey(imageKey, category);
}

const KNOWN_SUBCATEGORIES = new Set<string>([
  'Farm Livestock',
  'Poultry',
  'Aquaculture',
  'Micro-Livestock & Bees',
  'Grains & Legumes',
  'Roots, Tubers & Spices',
  'Vegetables & Fruits',
  'Fodder & Feed',
  'Perennial Trees',
  'Farmland Plots',
]);

function resolveUiSubcategory(
  subcategory: string,
  category: AssetCategory,
): MarketAssetSubcategory {
  if (KNOWN_SUBCATEGORIES.has(subcategory)) {
    return subcategory as MarketAssetSubcategory;
  }
  if (category === AssetCategory.LIVESTOCK) {
    return 'Farm Livestock';
  }
  if (category === AssetCategory.CROP) {
    return 'Grains & Legumes';
  }
  if (category === AssetCategory.PLANTATION) {
    return 'Perennial Trees';
  }
  return 'Farmland Plots';
}

export function mapCatalogAssetToMarketRow(
  asset: CatalogAssetItem,
): MarketAssetRow {
  const categoryUi = mapAssetCategoryToUi(asset.category);
  const sparklinePoints =
    asset.sparklinePoints.length >= 2 ? asset.sparklinePoints : [];

  return {
    id: asset.slug,
    symbol: asset.symbol,
    name: asset.name,
    category: categoryUi,
    subcategory: resolveUiSubcategory(asset.subcategory, asset.category),
    riskLevel: mapRiskLevelToUi(asset.riskLevel),
    unitPriceKobo: asset.unitPriceKobo,
    changePercent: Number((asset.changePercentBps / 100).toFixed(2)),
    imageKey: resolveMarketAssetImageKey(asset.imageKey, asset.category),
    sparklinePoints,
    timeframeCaption: asset.cycleValue || 'Live Cycle',
    ...(asset.subtitle ? { subtitle: asset.subtitle } : {}),
    ...(asset.priceSuffix ? { priceSuffix: asset.priceSuffix } : {}),
    ...(asset.unitAreaSqm !== null ? { unitAreaSqm: asset.unitAreaSqm } : {}),
    ...(asset.requiredLandUnits > 0
      ? { requiredLandUnits: asset.requiredLandUnits }
      : {}),
    ...(asset.treesPerUnit !== null
      ? { treesPerUnit: asset.treesPerUnit }
      : {}),
    isCoreLaunch: asset.isCoreLaunch,
    ...(asset.regionTag ? { regionTag: asset.regionTag } : {}),
  };
}

function formatDateAndTimeLabels(isoString: string): {
  dateLabel: string;
  timeLabel: string;
  timestampLabel: string;
} {
  const parsedDate = new Date(isoString);
  const dateLabel = parsedDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const timeLabel = parsedDate.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
  return {
    dateLabel,
    timeLabel,
    timestampLabel: `${dateLabel} · ${timeLabel}`,
  };
}

export function mapCatalogAssetDetailToUi(
  detail: CatalogAssetDetail,
): AssetDetailData {
  const categoryUi = mapAssetCategoryToUi(detail.category);
  const baseChangePercent = Number((detail.changePercentBps / 100).toFixed(2));
  const changeAmountKobo = Math.round(
    (detail.unitPriceKobo * detail.changePercentBps) / 10_000,
  );
  const sparkline =
    detail.sparklinePoints.length >= 2 ? detail.sparklinePoints : [];
  const minPoint = sparkline.length > 0 ? Math.min(...sparkline) : 0;
  const maxPoint = sparkline.length > 0 ? Math.max(...sparkline) : 0;
  const highKobo =
    sparkline.length >= 2 && maxPoint > minPoint
      ? Math.round(detail.unitPriceKobo * 1.06)
      : detail.unitPriceKobo;
  const lowKobo =
    sparkline.length >= 2 && maxPoint > minPoint
      ? Math.round(detail.unitPriceKobo * 0.94)
      : detail.unitPriceKobo;

  const baseSeries: AssetTimeframeSeries = {
    changePercent: baseChangePercent,
    changeAmountKobo,
    highKobo,
    lowKobo,
    points: sparkline,
  };

  const timeframes: AssetChartTimeframe[] = ['1D', '1W', '1M', '3M', '1Y', 'All'];
  const seriesByTimeframe = {} as Record<
    AssetChartTimeframe,
    AssetTimeframeSeries
  >;
  for (const timeframe of timeframes) {
    seriesByTimeframe[timeframe] = baseSeries;
  }

  const formattedUpdated = formatDateAndTimeLabels(detail.priceUpdatedAt);

  return {
    id: detail.slug,
    symbol: detail.symbol,
    name: detail.name,
    tagline: detail.tagline,
    category: categoryUi,
    subcategory: resolveUiSubcategory(detail.subcategory, detail.category),
    imageKey: resolveMarketAssetImageKey(detail.imageKey, detail.category),
    riskLevel: mapRiskLevelToUi(detail.riskLevel),
    unitPriceKobo: detail.unitPriceKobo,
    ...(detail.priceSuffix ? { priceSuffix: detail.priceSuffix } : {}),
    cycleValue: detail.cycleValue,
    cycleLabel: detail.cycleLabel,
    returnValue: detail.returnValue,
    returnLabel: detail.returnLabel,
    locationValue: detail.locationValue,
    locationLabel: detail.locationLabel,
    ...(detail.requiredLandUnits > 0
      ? { requiredLandUnits: detail.requiredLandUnits }
      : {}),
    ...(detail.userFreeLandUnits !== null
      ? { userFreeLandUnits: detail.userFreeLandUnits }
      : {}),
    ...(detail.userTotalLandUnits !== null
      ? { userTotalLandUnits: detail.userTotalLandUnits }
      : {}),
    ...(detail.unitAreaSqm !== null
      ? { unitAreaSqm: detail.unitAreaSqm }
      : {}),
    ...(detail.treesPerUnit !== null
      ? { treesPerUnit: detail.treesPerUnit }
      : {}),
    ...(detail.regionTag ? { regionTag: detail.regionTag } : {}),
    ...(detail.plantableExamples.length > 0
      ? { plantableExamples: detail.plantableExamples }
      : {}),
    ...(detail.earlyExitPolicy
      ? { earlyExitPolicy: detail.earlyExitPolicy }
      : {}),
    priceUpdatedDate: formattedUpdated.dateLabel,
    priceUpdatedTime: formattedUpdated.timeLabel,
    priceUpdateBadge:
      detail.userListedUnits > 0
        ? `${detail.userListedUnits} investor unit${detail.userListedUnits === 1 ? '' : 's'} pooled`
        : 'Live Market Price',
    priceComposition: detail.priceComposition,
    seriesByTimeframe,
    auditTrail: detail.auditTrail.map((entry) => ({
      id: entry.id,
      timestampLabel: formatDateAndTimeLabels(entry.recordedAt).timestampLabel,
      previousPriceKobo: entry.previousPriceKobo,
      updatedPriceKobo: entry.updatedPriceKobo,
      reason: entry.reason,
    })),
    ctaLabel:
      detail.category === AssetCategory.LAND
        ? 'Subscribe Plot'
        : detail.category === AssetCategory.PLANTATION
          ? 'Lease Plantation'
          : `Buy ${detail.name}`,
  };
}

export function mapHoldingStatusToUi(
  status: HoldingStatus,
): PortfolioHoldingStatus {
  if (status === HoldingStatus.MATURED) {
    return 'Ready';
  }
  if (
    status === HoldingStatus.PROCESSING_REQUESTED ||
    status === HoldingStatus.DELIVERY_REQUESTED ||
    status === HoldingStatus.LISTED_FOR_SALE
  ) {
    return 'Processing';
  }
  return 'Growing';
}

export function mapHoldingToHomePreview(
  holding: HoldingItem,
): HoldingOverviewItem {
  const maturityDateLabel = new Date(
    holding.estimatedMaturityAt,
  ).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
  const statusLabel =
    holding.status === HoldingStatus.MATURED
      ? 'Ready'
      : holding.status === HoldingStatus.LISTED_FOR_SALE
        ? 'Listed'
        : holding.status === HoldingStatus.PROCESSING_REQUESTED
          ? 'Processing'
          : holding.status === HoldingStatus.DELIVERY_REQUESTED
            ? 'Delivery'
            : holding.status === HoldingStatus.SOLD
              ? 'Sold'
              : holding.status === HoldingStatus.DELIVERED
                ? 'Delivered'
                : 'Growing';

  const changePercent =
    holding.purchasePriceKobo > 0
      ? Number(
          (
            ((holding.currentValueKobo - holding.purchasePriceKobo) /
              holding.purchasePriceKobo) *
            100
          ).toFixed(1),
        )
      : 0;

  return {
    id: holding.id,
    title: holding.asset.name,
    quantity: holding.remainingQuantity > 0 ? holding.remainingQuantity : holding.quantity,
    changePercent,
    estimatedMaturityLabel:
      holding.status === HoldingStatus.MATURED
        ? 'Ready to sell or process'
        : `Est. ${maturityDateLabel}`,
    statusLabel,
    imageKey: resolveHoldingOverviewImageKey(
      holding.asset.imageKey,
      holding.asset.category,
    ),
  };
}

export function mapHoldingToPortfolioHolding(
  holding: HoldingItem,
): PortfolioHolding {
  const purchasedDateLabel = new Date(holding.purchasedAt).toLocaleDateString(
    'en-US',
    { month: 'short', day: 'numeric', year: 'numeric' },
  );
  const maturityDateLabel = new Date(
    holding.estimatedMaturityAt,
  ).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const changeAmountKobo = holding.currentValueKobo - holding.purchasePriceKobo;
  const changePercent =
    holding.purchasePriceKobo > 0
      ? Number(((changeAmountKobo / holding.purchasePriceKobo) * 100).toFixed(1))
      : 0;
  const activeQty =
    holding.remainingQuantity > 0 ? holding.remainingQuantity : holding.quantity;

  const points =
    holding.asset.sparklinePoints.length >= 2
      ? holding.asset.sparklinePoints
      : changeAmountKobo !== 0
        ? [holding.purchasePriceKobo, holding.currentValueKobo]
        : [];

  const baseSeries = {
    changePercent,
    changeAmountKobo,
    points,
  };
  const timeframes: HoldingPerformanceTimeframe[] = [
    '1M',
    '3M',
    '6M',
    '1Y',
    'All',
  ];
  const performanceByTimeframe = {} as Record<
    HoldingPerformanceTimeframe,
    typeof baseSeries
  >;
  for (const timeframe of timeframes) {
    performanceByTimeframe[timeframe] = baseSeries;
  }

  return {
    id: holding.id,
    assetId: holding.asset.slug,
    title: holding.asset.name,
    categoryLabel: mapAssetCategoryToUi(holding.asset.category),
    subtitle: `${activeQty} unit${activeQty === 1 ? '' : 's'} · ${holding.asset.locationValue}`,
    imageKey: resolvePortfolioImageKey(
      holding.asset.imageKey,
      holding.asset.category,
    ),
    status: mapHoldingStatusToUi(holding.status),
    currentValueKobo: holding.currentValueKobo,
    originalPurchaseKobo: holding.purchasePriceKobo,
    unitPriceNote: `${activeQty} × ₦${Math.round(holding.unitPriceKobo / 100).toLocaleString('en-NG')}`,
    changePercent,
    changeAmountKobo,
    maturityProgress: holding.maturityProgressPercent,
    maturityLabel:
      holding.status === HoldingStatus.MATURED
        ? 'Matured and ready'
        : `${holding.maturityProgressPercent}% to maturity`,
    ...(holding.allocatedLandUnits > 0
      ? { landUnitsUsed: holding.allocatedLandUnits }
      : {}),
    ...(holding.totalYieldEarnedKobo > 0
      ? { totalPayoutsKobo: holding.totalYieldEarnedKobo }
      : {}),
    metrics: [
      { label: 'Quantity', value: `${activeQty}` },
      { label: 'Cycle', value: holding.asset.cycleValue || 'Active' },
      {
        label: 'Yields',
        value: `₦${Math.round(holding.totalYieldEarnedKobo / 100).toLocaleString('en-NG')}`,
      },
    ],
    purchaseDateLabel: purchasedDateLabel,
    expectedMaturityDateLabel: maturityDateLabel,
    riskLevel:
      holding.asset.riskLevel === CatalogRiskLevel.HIGH
        ? 'High'
        : holding.asset.riskLevel === CatalogRiskLevel.MEDIUM
          ? 'Medium'
          : 'Low',
    careNotice:
      holding.status === HoldingStatus.MATURED
        ? 'Ready to sell to the market pool, process, or deliver.'
        : `Managed on ${holding.asset.locationValue} with Farm Shield coverage.`,
    performanceByTimeframe,
  };
}

export function buildPortfolioSnapshots(params: {
  totalValueKobo: number;
  changeAmountKobo: number;
  principalKobo: number;
}): Record<PortfolioTimeframe, PortfolioSnapshot> {
  const changePercent =
    params.principalKobo > 0
      ? Number(((params.changeAmountKobo / params.principalKobo) * 100).toFixed(1))
      : 0;
  const sparkline =
    params.totalValueKobo > 0 && params.changeAmountKobo !== 0
      ? [
          Math.max(0, params.principalKobo),
          Math.max(0, params.totalValueKobo),
        ]
      : [];

  const snapshot: PortfolioSnapshot = {
    totalValueKobo: params.totalValueKobo,
    changePercent,
    changeAmountKobo: params.changeAmountKobo,
    sparklinePoints: sparkline,
  };

  return {
    '7D': snapshot,
    '30D': snapshot,
    '90D': snapshot,
    '1Y': snapshot,
  };
}

function mapTransactionIconKind(
  iconKind: string,
  kind: LedgerTransactionKind,
): ActivityIconKind {
  if (
    iconKind === 'maize' ||
    iconKind === 'egg' ||
    iconKind === 'breeding_bonus' ||
    iconKind === 'land_crop' ||
    iconKind === 'top_up' ||
    iconKind === 'withdrawal' ||
    iconKind === 'shop_order' ||
    iconKind === 'capital_protection'
  ) {
    return iconKind;
  }
  if (kind === LedgerTransactionKind.TOP_UP || kind === LedgerTransactionKind.REFUND) {
    return 'top_up';
  }
  if (kind === LedgerTransactionKind.WITHDRAWAL) {
    return 'withdrawal';
  }
  if (kind === LedgerTransactionKind.SHOP_ORDER) {
    return 'shop_order';
  }
  if (kind === LedgerTransactionKind.YIELD_PAYOUT) {
    return 'egg';
  }
  return 'land_crop';
}

function mapTxStatusToUi(status: LedgerTransactionStatus): WalletTransactionStatus {
  if (status === LedgerTransactionStatus.PENDING) {
    return 'Pending';
  }
  if (status === LedgerTransactionStatus.FAILED) {
    return 'Failed';
  }
  return 'Successful';
}

export function mapWalletLedgerTxToUi(
  transaction: WalletLedgerTransactionItem,
): WalletTransaction {
  const formatted = formatDateAndTimeLabels(transaction.createdAt);
  const direction =
    transaction.direction === LedgerDirection.CREDIT ? 'credit' : 'debit';

  return {
    id: transaction.id,
    referenceCode: transaction.reference,
    title: transaction.title,
    relativeDateLabel: formatted.dateLabel,
    fullTimestampLabel: formatted.timestampLabel,
    direction,
    amountKobo: transaction.amountKobo,
    status: mapTxStatusToUi(transaction.status),
    iconKind: mapTransactionIconKind(transaction.iconKind, transaction.kind),
    transactionTypeLabel: transaction.kind.replace(/_/g, ' '),
    ...(transaction.assetLabel ? { assetLabel: transaction.assetLabel } : {}),
    breakdownRows: transaction.breakdownRows,
    finalAmountLabel:
      direction === 'credit' ? 'Amount credited' : 'Amount debited',
    finalAmountKobo: transaction.netAmountKobo || transaction.amountKobo,
  };
}

export function mapSavedBankToUi(
  account: SavedBankAccountItem,
): WalletBankAccount {
  return {
    id: account.id,
    bankName: account.bankName,
    maskedAccountNumber: account.maskedAccountNumber,
    accountHolderName: account.accountHolderName,
    shortCode: account.shortCode,
    accentColor: account.accentColor,
  };
}

export function mapShopCategoryToUi(
  category: ShopCatalogCategory,
): ShopProductCategory {
  if (category === ShopCatalogCategory.EGGS) {
    return 'Eggs';
  }
  if (category === ShopCatalogCategory.MEAT) {
    return 'Meat';
  }
  if (category === ShopCatalogCategory.GRAINS) {
    return 'Grains';
  }
  return 'Oils';
}

export function mapUiShopCategoryToApi(
  category: ShopProductCategory,
): ShopCatalogCategory {
  if (category === 'Eggs') {
    return ShopCatalogCategory.EGGS;
  }
  if (category === 'Meat') {
    return ShopCatalogCategory.MEAT;
  }
  if (category === 'Grains') {
    return ShopCatalogCategory.GRAINS;
  }
  return ShopCatalogCategory.OILS;
}

export function mapUiOriginTabToApi(
  originTab: ShopListingOriginTab,
): ShopOriginType {
  if (originTab === 'processed') {
    return ShopOriginType.PROCESSED;
  }
  if (originTab === 'other') {
    return ShopOriginType.OTHER;
  }
  return ShopOriginType.HARVEST;
}

function mapApiOriginToTab(origin: ShopOriginType): ShopListingOriginTab {
  if (origin === ShopOriginType.PROCESSED) {
    return 'processed';
  }
  if (origin === ShopOriginType.OTHER) {
    return 'other';
  }
  return 'harvest';
}

export function mapShopProductToUi(
  product: ShopCatalogProductItem,
): ShopProduct {
  return {
    id: product.id,
    name: product.name,
    packLabel: product.packLabel,
    category: mapShopCategoryToUi(product.category),
    priceKobo: product.priceKobo,
    sourceLabel: product.sourceLabel as ShopListingSource,
    stockCount: product.stockCount,
    imageKey: product.imageKey,
    galleryImageKeys:
      product.galleryImageKeys.length > 0
        ? product.galleryImageKeys
        : [product.imageKey],
    seller: {
      id: product.seller.userId ?? `platform-${product.id}`,
      name: product.seller.name,
      location: product.seller.location,
      farmName: product.seller.farmName,
      verifiedLabel: product.seller.verifiedLabel,
      rating: product.seller.rating,
      activeProduceCount: 1,
      phoneDisplay: product.seller.phoneDisplay,
      avatarImageKey: product.seller.avatarImageKey,
    },
    traceability: product.traceability,
    isUserListing: product.isUserListing,
  };
}

export function mapSellerListingToUi(
  listing: SellerShopListingItem,
): SellerListing {
  return {
    id: listing.id,
    productId: listing.id,
    name: listing.name,
    packLabel: listing.packLabel,
    category: mapShopCategoryToUi(listing.category),
    originTab: mapApiOriginToTab(listing.origin),
    quantityAvailable: listing.stockCount,
    priceKobo: listing.priceKobo,
    imageKeys: listing.galleryImageKeys,
    deliveryMode:
      listing.deliveryMode === ShopFulfillmentMode.PICKUP
        ? ('pickup' as SellerDeliveryMode)
        : ('agrochord' as SellerDeliveryMode),
    status: listing.status === ShopProductStatus.ACTIVE ? 'active' : 'sold_out',
    ordersWaiting: listing.ordersWaiting,
    createdAtLabel: formatDateAndTimeLabels(listing.createdAt).dateLabel,
  };
}

function mapTrackingStage(
  stage: ShopOrderRecord['stages'][number],
  orderStatus: ShopOrderLifecycleStatus,
): ShopOrderStage {
  const key =
    stage.status === ShopOrderLifecycleStatus.PLACED
      ? 'placed'
      : stage.status === ShopOrderLifecycleStatus.PACKED
        ? 'packed'
        : stage.status === ShopOrderLifecycleStatus.IN_TRANSIT
          ? 'transit'
          : 'delivered';

  let state: ShopOrderStage['state'] = 'upcoming';
  if (stage.completed) {
    state = 'completed';
  } else if (
    (stage.status === ShopOrderLifecycleStatus.IN_TRANSIT &&
      orderStatus === ShopOrderLifecycleStatus.PACKED) ||
    (stage.status === ShopOrderLifecycleStatus.PACKED &&
      orderStatus === ShopOrderLifecycleStatus.PLACED) ||
    (stage.status === ShopOrderLifecycleStatus.DELIVERED &&
      orderStatus === ShopOrderLifecycleStatus.IN_TRANSIT)
  ) {
    state = 'current';
  }

  return {
    key,
    title: stage.title,
    subtitle: stage.subtitle,
    state,
  };
}

export function mapShopOrderToUi(order: ShopOrderRecord): ShopOrder {
  const deliveryOption: ShopDeliveryOption =
    order.deliveryOption === ShopShippingTier.EXPRESS ? 'express' : 'standard';
  const paymentMethod: ShopPaymentMethod =
    order.paymentMethod === ShopCheckoutMethod.CARD_TRANSFER
      ? 'card_transfer'
      : 'wallet';

  return {
    id: order.id,
    referenceCode: order.referenceCode,
    items: order.items.map((item) => ({
      productId: item.productId,
      name: item.productName,
      packLabel: item.packLabel,
      quantity: item.quantity,
      unitPriceKobo: item.unitPriceKobo,
      imageKey: item.imageKey,
    })),
    subtotalKobo: order.subtotalKobo,
    deliveryFeeKobo: order.deliveryFeeKobo,
    totalKobo: order.totalKobo,
    deliveryOption,
    paymentMethod,
    paymentMethodLabel:
      paymentMethod === 'wallet'
        ? 'Agrochord Wallet'
        : 'Card or Bank Transfer',
    transactionDateLabel: formatDateAndTimeLabels(order.createdAt).timestampLabel,
    arrivalBannerLabel:
      order.status === ShopOrderLifecycleStatus.CANCELLED
        ? 'Order Cancelled'
        : order.status === ShopOrderLifecycleStatus.DELIVERED
          ? 'Delivered'
          : deliveryOption === 'express'
            ? 'Arriving Tomorrow'
            : 'Arriving in 2 to 3 days',
    deliveryAddress: {
      street: order.deliveryStreet,
      region: order.deliveryRegion,
    },
    seller: {
      id: 'agrochord-shop',
      name: 'Agrochord Farm Shop',
      location: order.deliveryRegion,
      farmName: 'Escrow Protected Checkout',
      verifiedLabel: 'Verified Sellers',
      rating: '4.9',
      activeProduceCount: order.items.length,
      phoneDisplay: order.recipientPhone ?? '+234 800 247 6246',
      avatarImageKey: order.items[0]?.imageKey ?? 'asset-layer-hens',
    },
    stages: order.stages.map((stage) => mapTrackingStage(stage, order.status)),
  };
}
