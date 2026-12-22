import {
  DeliveryTierType,
  HoldingStatus,
  type DeliveryTier,
  type MarketAssetCategory,
  type OrderReceipt,
  type SellMethod,
} from '@agrochord/types';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useCurrentUser } from '@/hooks/use-current-user';
import { useHoldingDetail } from '@/hooks/use-holding-detail';
import { invalidateAgrochordQueries } from '@/hooks/use-live-queries';
import { agrochordApiClient } from '@/services/api-client';
import { useOrderReceiptStore } from '@/stores/use-order-receipt-store';
import { useSettingsStore } from '@/stores/use-settings-store';
import { useWalletStore } from '@/stores/use-wallet-store';

export interface SellOptionDescriptor {
  method: SellMethod;
  title: string;
  subtitle: string;
  feeBadge: string;
}

export const SELL_METHOD_OPTIONS: readonly SellOptionDescriptor[] = [
  {
    method: 'market',
    title: 'Market pool',
    subtitle: "List in the shared pool at today's market price",
    feeBadge: '10% fee',
  },
  {
    method: 'bulk',
    title: 'Bulk to businesses',
    subtitle: 'Matched with verified business buyers',
    feeBadge: '10% fee',
  },
  {
    method: 'process',
    title: 'Process first',
    subtitle: 'Turn it into a finished product. Takes 5 to 8 days.',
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
  displayLabel: string;
} {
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
    displayLabel: `${formattedDate} · ${formattedTime}`,
  };
}

export function useSellHolding(holdingId?: string) {
  const queryClient = useQueryClient();
  const { data: currentUser } = useCurrentUser();
  const joinBulkOrders = useSettingsStore((state) => state.joinBulkOrders);
  const { holding, rawHolding } = useHoldingDetail(holdingId);

  const [selectedMethod, setSelectedMethod] = useState<SellMethod>(
    joinBulkOrders && holding.status === 'Ready' ? 'bulk' : 'market',
  );
  const [deliveryTier, setDeliveryTier] = useState<DeliveryTier>('standard');
  const [recipientName, setRecipientName] = useState(
    currentUser?.name?.trim() || 'Agrochord Customer',
  );
  const [recipientPhone, setRecipientPhone] = useState(
    currentUser?.phoneNumber?.trim() || '08030001122',
  );
  const [deliveryAddress, setDeliveryAddress] = useState('12 Farm Road, Enugu');
  const [deliveryState, setDeliveryState] = useState('Enugu');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isNotMatured =
    rawHolding !== null && rawHolding.status === HoldingStatus.ACTIVE_GROWING;
  const grossSaleKobo = holding.currentValueKobo;
  const feeRate = 0.1;
  const feeKobo =
    selectedMethod === 'deliver'
      ? DELIVERY_FEES_KOBO[deliveryTier]
      : selectedMethod === 'process'
        ? 0
        : Math.round(grossSaleKobo * feeRate);

  const netProceedsKobo =
    selectedMethod === 'deliver'
      ? feeKobo
      : Math.max(0, grossSaleKobo - feeKobo);

  const hasValidDeliveryFields =
    selectedMethod !== 'deliver' ||
    (recipientName.trim().length >= 2 &&
      recipientPhone.trim().length >= 7 &&
      deliveryAddress.trim().length >= 5 &&
      deliveryState.trim().length >= 2);

  const canSubmit =
    !isSubmitting &&
    (selectedMethod === 'process' ||
      (!isNotMatured && grossSaleKobo > 0 && hasValidDeliveryFields));

  const submitSellOrder = async (): Promise<OrderReceipt> => {
    const targetHoldingId = rawHolding?.id ?? holding.id;
    setIsSubmitting(true);
    try {
      const idempotencyKey = `mob_sell_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const { displayLabel } = formatReceiptTimestamp(new Date());

      let orderId = idempotencyKey;
      let badgeLabel = 'Market Pool Listing';
      let headline = 'Listed on Market!';
      let confirmationMessage = `Your ${holding.title.toLowerCase()} listing is now open in the market pool.`;
      let totalPaidKobo = netProceedsKobo;

      if (selectedMethod === 'deliver') {
        const result = await agrochordApiClient.deliverHolding(targetHoldingId, {
          deliveryTier:
            deliveryTier === 'express'
              ? DeliveryTierType.EXPRESS
              : DeliveryTierType.STANDARD,
          recipientName: recipientName.trim(),
          recipientPhone: recipientPhone.trim(),
          deliveryAddress: deliveryAddress.trim(),
          deliveryState: deliveryState.trim(),
          idempotencyKey,
        });
        orderId = result.transactionReference;
        totalPaidKobo = result.order.feePaidKobo;
        badgeLabel =
          deliveryTier === 'express' ? 'Express Delivery' : 'Standard Delivery';
        headline = 'Delivery Scheduled!';
        confirmationMessage = `Physical delivery for ${holding.title.toLowerCase()} has been scheduled.`;
        useWalletStore
          .getState()
          .setBalanceFromServer(result.walletAvailableBalanceKobo);
      } else {
        const channel = selectedMethod === 'bulk' ? 'BULK' : 'MARKET';
        const sellResult = await agrochordApiClient.sellHolding(targetHoldingId, {
          channel,
          idempotencyKey,
        });
        orderId = sellResult.listing.id;
        totalPaidKobo = sellResult.estimatedNetProceedsKobo;
        if (channel === 'BULK') {
          badgeLabel = 'Bulk B2B Pool · 10% fee';
          headline = 'Bulk Listing Open!';
          confirmationMessage = `Your ${holding.title.toLowerCase()} units are queued in the bulk market pool.`;
        }
      }

      const receipt: OrderReceipt = {
        orderId,
        assetId: holding.assetId ?? targetHoldingId,
        assetName: holding.title,
        category: mapCategoryLabel(holding.categoryLabel),
        imageKey: holding.imageKey,
        badgeLabel,
        totalPaidKobo,
        dateTimeLabel: displayLabel,
        paymentMethodLabel:
          selectedMethod === 'deliver' ? 'Wallet Balance' : 'Agrochord Wallet',
        headline,
        confirmationMessage,
      };

      useOrderReceiptStore.getState().setLatestReceipt(receipt);
      await invalidateAgrochordQueries(queryClient);
      return receipt;
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    holding,
    joinBulkOrders,
    selectedMethod,
    setSelectedMethod,
    deliveryTier,
    setDeliveryTier,
    recipientName,
    setRecipientName,
    recipientPhone,
    setRecipientPhone,
    deliveryAddress,
    setDeliveryAddress,
    deliveryState,
    setDeliveryState,
    isNotMatured,
    grossSaleKobo,
    feeRate,
    feeKobo,
    netProceedsKobo,
    canSubmit,
    isSubmitting,
    submitSellOrder,
  };
}
