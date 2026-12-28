import {
  formatNaira,
  type HoldingItem,
  HoldingStatus,
  type PortfolioSnapshot,
  type PortfolioTimeframe,
} from '@agrochord/types';

export const PORTFOLIO_TIMEFRAMES: readonly PortfolioTimeframe[] = [
  '7D',
  '30D',
  '90D',
  '1Y',
];

export interface WebHoldingPreviewItem {
  id: string;
  title: string;
  quantity: number;
  changePercent: number;
  estimatedMaturityLabel: string;
  statusLabel: string;
  imageKey: string;
  category: HoldingItem['asset']['category'];
}

export function formatNairaWhole(koboAmount: number): string {
  return formatNaira(koboAmount).replace('.00', '');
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
  const sparklinePoints =
    params.totalValueKobo > 0 && params.changeAmountKobo !== 0
      ? [
          Math.max(0, params.principalKobo),
          Math.max(0, params.totalValueKobo),
        ]
      : [];

  const snapshot: PortfolioSnapshot = {
    totalValueKobo: params.totalValueKobo,
    changeAmountKobo: params.changeAmountKobo,
    changePercent,
    sparklinePoints,
  };

  return {
    '7D': snapshot,
    '30D': snapshot,
    '90D': snapshot,
    '1Y': snapshot,
  };
}

export function mapHoldingToWebHomePreview(
  holding: HoldingItem,
): WebHoldingPreviewItem {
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
    quantity:
      holding.remainingQuantity > 0
        ? holding.remainingQuantity
        : holding.quantity,
    changePercent,
    estimatedMaturityLabel:
      holding.status === HoldingStatus.MATURED
        ? 'Ready to sell or process'
        : `Est. ${maturityDateLabel}`,
    statusLabel,
    imageKey: holding.asset.imageKey,
    category: holding.asset.category,
  };
}
