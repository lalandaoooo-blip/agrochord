import type {
  DeliveryTier,
  MarketAssetCategory,
  OrderReceipt,
  PortfolioHolding,
  SellMethod,
} from '@agrochord/types';
import { useMemo, useState } from 'react';
import { MOCK_PORTFOLIO_HOLDINGS } from '@/data/mock-portfolio';
import { useOrderReceiptStore } from '@/stores/use-order-receipt-store';
import { useSettingsStore } from '@/stores/use-settings-store';

export interface SellOptionDescriptor {
  method: SellMethod;
  title: string;
  subtitle: string;
  feeBadge: string;
}

export const SELL_METHOD_OPTIONS: readonly SellOptionDescriptor[] = [
  {
    method: 'market',
    title: 'Market price',
    subtitle: "Sells straight away at today's price",
    feeBadge: '10% fee',
  },
  {
    method: 'custom',
    title: 'Custom price',
    subtitle: 'Set your own price. It waits until a buyer matches it.',
    feeBadge: '10% fee',
  },
  {
    method: 'bulk',
    title: 'Bulk to businesses',
    subtitle: 'Matched with verified business buyers',
    feeBadge: '8% fee',
  },
  {
    method: 'process',
    title: 'Process first',
    subtitle: 'Turn it into a finished product. Takes 7 to 14 days.',
    feeBadge: 'Flat fee',
  },
  {
    method: 'deliver',
    title: 'Deliver to me',
    subtitle: 'Standard ₦2,500 or express ₦5,000',
    feeBadge: 'From ₦2,500',
  },
];

const DELIVERY_FEES_KOBO: Record<DeliveryTier, number> = {
  standard: 250_000,
  express: 500_000,
};

function mapCategoryLabel(categoryLabel: string): MarketAssetCategory {
  if (categoryLabel === 'Crops') {
    return 'Crops';
  }
  if (categoryLabel === 'Plantations') {
    return 'Plantations';
  }
  if (categoryLabel === 'Land') {
    return 'Land';
  }
  return 'Livestock';
}

function formatReceiptTimestamp(date: Date): {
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

export function useSellHolding(holdingId?: string) {
  const joinBulkOrders = useSettingsStore((state) => state.joinBulkOrders);
  const holding: PortfolioHolding = useMemo(() => {
    const matched = MOCK_PORTFOLIO_HOLDINGS.find(
      (entry) => entry.id === holdingId,
    );
    return matched ?? MOCK_PORTFOLIO_HOLDINGS[0]!;
  }, [holdingId]);

  const [selectedMethod, setSelectedMethod] = useState<SellMethod>(
    joinBulkOrders && holding.status === 'Ready' ? 'bulk' : 'market',
  );
  const [customPriceNairaText, setCustomPriceNairaText] = useState<string>(
    String(Math.round(holding.currentValueKobo / 100)),
  );
  const [deliveryTier, setDeliveryTier] = useState<DeliveryTier>('standard');

  const isEarlyExit =
    holding.status === 'Growing' || holding.status === 'Minor Delay';
  const originalPurchaseKobo =
    holding.originalPurchaseKobo ?? holding.currentValueKobo;
  const earlyExitPenaltyKobo = isEarlyExit
    ? Math.round(originalPurchaseKobo * 0.08)
    : 0;

  const parsedCustomNaira = Number.parseInt(customPriceNairaText || '0', 10);
  const safeCustomNaira = Number.isFinite(parsedCustomNaira)
    ? parsedCustomNaira
    : 0;

  const grossSaleKobo =
    selectedMethod === 'custom'
      ? safeCustomNaira * 100
      : holding.currentValueKobo;

  const feeRate = selectedMethod === 'bulk' ? 0.08 : 0.1;
  const feeKobo =
    selectedMethod === 'deliver'
      ? DELIVERY_FEES_KOBO[deliveryTier]
      : selectedMethod === 'process'
        ? 0
        : Math.round(grossSaleKobo * feeRate);

  const netProceedsKobo =
    selectedMethod === 'deliver'
      ? Math.max(0, holding.currentValueKobo - feeKobo - earlyExitPenaltyKobo)
      : Math.max(0, grossSaleKobo - feeKobo - earlyExitPenaltyKobo);

  const canSubmit =
    selectedMethod === 'process' ||
    (selectedMethod === 'custom' ? safeCustomNaira > 0 : grossSaleKobo > 0);

  const updateCustomPriceNairaText = (rawText: string) => {
    setCustomPriceNairaText(rawText.replace(/[^0-9]/g, ''));
  };

  const submitSellOrder = (): OrderReceipt => {
    const timestamp = new Date();
    const { dateStamp, displayLabel } = formatReceiptTimestamp(timestamp);
    const sequenceSuffix = String(timestamp.getSeconds()).padStart(3, '0');

    let badgeLabel = 'Market Sale';
    let headline = 'Sale Submitted!';
    let confirmationMessage = `Your ${holding.title.toLowerCase()} sale has been executed at current market price.`;

    if (selectedMethod === 'custom') {
      badgeLabel = 'Limit Order';
      headline = 'Custom Order Listed!';
      confirmationMessage = `Your ${holding.title.toLowerCase()} listing is live and waiting for a matching buyer.`;
    } else if (selectedMethod === 'bulk') {
      badgeLabel = 'Bulk B2B · 8% fee';
      headline = 'Bulk Match Queued!';
      confirmationMessage = `Your ${holding.title.toLowerCase()} is queued for automatic matching with verified B2B buyers.`;
    } else if (selectedMethod === 'deliver') {
      badgeLabel =
        deliveryTier === 'express' ? 'Express Delivery' : 'Standard Delivery';
      headline = 'Delivery Scheduled!';
      confirmationMessage = `Physical delivery for ${holding.title.toLowerCase()} has been scheduled.`;
    }

    const receipt: OrderReceipt = {
      orderId: `#AG${dateStamp}-${sequenceSuffix}`,
      assetId: holding.assetId ?? holding.id,
      assetName: holding.title,
      category: mapCategoryLabel(holding.categoryLabel),
      imageKey: holding.imageKey,
      badgeLabel,
      totalPaidKobo: selectedMethod === 'deliver' ? feeKobo : netProceedsKobo,
      dateTimeLabel: displayLabel,
      paymentMethodLabel:
        selectedMethod === 'deliver' ? 'Wallet Balance' : 'Agrochord Wallet',
      headline,
      confirmationMessage,
    };

    useOrderReceiptStore.getState().setLatestReceipt(receipt);
    return receipt;
  };

  return {
    holding,
    joinBulkOrders,
    selectedMethod,
    setSelectedMethod,
    customPriceNairaText,
    updateCustomPriceNairaText,
    deliveryTier,
    setDeliveryTier,
    isEarlyExit,
    grossSaleKobo,
    feeRate,
    feeKobo,
    earlyExitPenaltyKobo,
    netProceedsKobo,
    canSubmit,
    submitSellOrder,
  };
}
