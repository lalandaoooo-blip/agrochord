import { DeliveryTierType, HoldingStatus } from '@agrochord/types';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router';
import { ArrowLeft, Info } from 'lucide-react';
import { useState } from 'react';
import { AuthGateCard } from '~/components/shared/auth-gate-card';
import { AppShell } from '~/components/shell/app-shell';
import {
  agrochordWebApiClient,
  fetchWebAuthSession,
} from '~/services/api-client';
import { WEB_QUERY_KEYS, invalidateAllWebQueries } from '~/services/query-keys';
import { useOrderReceiptStore } from '~/stores/use-order-receipt-store';
import { formatNairaWhole } from '~/utils/home-mappers';
import {
  mapAssetCategoryToUi,
  mapHoldingToPortfolioHolding,
} from '~/utils/web-mappers';

type SellMethod = 'market' | 'bulk' | 'process' | 'deliver';

const SELL_OPTIONS: readonly {
  readonly method: SellMethod;
  readonly title: string;
  readonly subtitle: string;
  readonly feeBadge: string;
}[] = [
  {
    method: 'market',
    title: 'Sell on Agrochord Market',
    subtitle: 'Join the unified investor pool at live market price.',
    feeBadge: '5% fee',
  },
  {
    method: 'bulk',
    title: 'Join Bulk B2B Order',
    subtitle: 'Match automatically with large verified buyers.',
    feeBadge: '8% fee',
  },
  {
    method: 'process',
    title: 'Process Into Finished Goods',
    subtitle: 'Turn your harvest into higher-value processed products.',
    feeBadge: 'Flat fee',
  },
  {
    method: 'deliver',
    title: 'Deliver Harvest to Me',
    subtitle: 'Schedule physical delivery to your chosen address.',
    feeBadge: 'Delivery fee',
  },
];

export const Route = createFileRoute('/sell/$id')({
  component: SellHoldingPage,
});

function SellHoldingPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const setLatestReceipt = useOrderReceiptStore(
    (state) => state.setLatestReceipt,
  );

  const [selectedMethod, setSelectedMethod] = useState<SellMethod>('market');
  const [deliveryTier, setDeliveryTier] = useState<'standard' | 'express'>(
    'standard',
  );
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryState, setDeliveryState] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const sessionQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.session,
    queryFn: fetchWebAuthSession,
    staleTime: 60_000,
  });
  const isSignedIn = Boolean(sessionQuery.data?.user?.id);

  const detailQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.holdingDetail(id),
    queryFn: () => agrochordWebApiClient.getHoldingDetail(id),
    enabled: isSignedIn,
  });

  if (!sessionQuery.isLoading && !isSignedIn) {
    return (
      <AppShell pageTitle="Sell Holding" session={sessionQuery.data}>
        <AuthGateCard
          title="Sign in to sell or fulfill"
          description="Log in to list your matured holding on the market pool, join bulk orders, or schedule delivery."
          redirectPath={`/sell/${id}`}
        />
      </AppShell>
    );
  }

  if (detailQuery.isLoading || !detailQuery.data) {
    return (
      <AppShell pageTitle="Sell Holding" session={sessionQuery.data}>
        <div className="page-container">
          <div className="empty-state-card">
            <p className="empty-state-copy">Loading holding...</p>
          </div>
        </div>
      </AppShell>
    );
  }

  const rawHolding = detailQuery.data;
  const holding = mapHoldingToPortfolioHolding(rawHolding);
  const isNotMatured = rawHolding.status !== HoldingStatus.MATURED;
  const feeRate = selectedMethod === 'bulk' ? 0.08 : 0.05;
  const feeKobo =
    selectedMethod === 'deliver'
      ? deliveryTier === 'express'
        ? 500_000
        : 250_000
      : Math.round(rawHolding.currentValueKobo * feeRate);
  const netProceedsKobo = Math.max(0, rawHolding.currentValueKobo - feeKobo);
  const hasValidDeliveryFields =
    recipientName.trim().length > 0 &&
    recipientPhone.trim().length >= 7 &&
    deliveryAddress.trim().length > 0 &&
    deliveryState.trim().length > 0;
  const canSubmit =
    !isSubmitting &&
    !isNotMatured &&
    (selectedMethod !== 'deliver' || hasValidDeliveryFields);

  const handleConfirm = async () => {
    if (selectedMethod === 'process') {
      await navigate({ to: '/process/$id', params: { id: rawHolding.id } });
      return;
    }
    if (!canSubmit) {
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const idempotencyKey = `web_exit_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      if (selectedMethod === 'deliver') {
        const result = await agrochordWebApiClient.deliverHolding(
          rawHolding.id,
          {
            deliveryTier:
              deliveryTier === 'express'
                ? DeliveryTierType.EXPRESS
                : DeliveryTierType.STANDARD,
            recipientName: recipientName.trim(),
            recipientPhone: recipientPhone.trim(),
            deliveryAddress: deliveryAddress.trim(),
            deliveryState: deliveryState.trim(),
            idempotencyKey,
          },
        );
        setLatestReceipt({
          orderId: result.transactionReference,
          assetId: rawHolding.asset.slug,
          assetName: holding.title,
          category: mapAssetCategoryToUi(rawHolding.asset.category),
          imageKey: holding.imageKey,
          badgeLabel: deliveryTier === 'express' ? 'Express' : 'Standard',
          totalPaidKobo: feeKobo,
          dateTimeLabel: new Date().toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
          }),
          paymentMethodLabel: 'Wallet Balance',
          headline: 'Delivery Scheduled!',
          confirmationMessage: `Your ${holding.title.toLowerCase()} delivery request has been placed.`,
        });
      } else {
        const result = await agrochordWebApiClient.sellHolding(rawHolding.id, {
          channel: selectedMethod === 'bulk' ? 'BULK' : 'MARKET',
          idempotencyKey,
        });
        setLatestReceipt({
          orderId: result.listing.id,
          assetId: rawHolding.asset.slug,
          assetName: holding.title,
          category: mapAssetCategoryToUi(rawHolding.asset.category),
          imageKey: holding.imageKey,
          badgeLabel:
            selectedMethod === 'bulk' ? 'Bulk Order' : 'Market Pool',
          totalPaidKobo: result.estimatedNetProceedsKobo,
          dateTimeLabel: new Date().toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
          }),
          paymentMethodLabel: 'Proceeds to Wallet',
          headline: 'Listed to Sell!',
          confirmationMessage: `Your ${holding.title.toLowerCase()} units are now listed at live market price.`,
        });
      }
      await invalidateAllWebQueries(queryClient);
      await navigate({ to: '/buy/success' });
    } catch (caughtError: unknown) {
      setErrorMessage(
        caughtError instanceof Error
          ? caughtError.message
          : 'Could not submit your request. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppShell pageTitle={`Sell ${holding.title}`} session={sessionQuery.data}>
      <div className="page-container narrow-container">
        <div className="back-link-row">
          <Link
            to="/holding/$id"
            params={{ id: rawHolding.id }}
            className="back-link"
          >
            <ArrowLeft size={16} />
            <span>Back to {holding.title}</span>
          </Link>
        </div>

        <div className="surface-card card-header-row">
          <div>
            <strong>{holding.title}</strong>
            <p className="small-muted-copy">Market value today</p>
          </div>
          <strong className="detail-headline-price tabular-nums">
            {formatNairaWhole(rawHolding.currentValueKobo)}
          </strong>
        </div>

        <section className="section-stack">
          <h2 className="section-heading">How do you want to sell?</h2>
          <div className="radio-card-stack">
            {SELL_OPTIONS.map((option) => {
              const isSelected = selectedMethod === option.method;
              return (
                <button
                  key={option.method}
                  type="button"
                  onClick={() => setSelectedMethod(option.method)}
                  className={`radio-option-card ${isSelected ? 'radio-option-card-active' : ''}`}
                >
                  <span
                    className={`radio-dot-outer ${isSelected ? 'radio-dot-outer-active' : ''}`}
                  >
                    {isSelected ? <span className="radio-dot-inner" /> : null}
                  </span>
                  <div className="radio-option-copy">
                    <strong>{option.title}</strong>
                    <span>{option.subtitle}</span>
                  </div>
                  <span
                    className={`tag-pill ${isSelected ? 'tag-pill-dark' : ''}`}
                  >
                    {option.feeBadge}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {selectedMethod === 'deliver' ? (
          <div className="surface-card section-stack">
            <span className="form-label">Delivery Speed</span>
            <div className="chip-strip">
              <button
                type="button"
                onClick={() => setDeliveryTier('standard')}
                className={`filter-chip ${deliveryTier === 'standard' ? 'filter-chip-active' : ''}`}
              >
                Standard · ₦2,500
              </button>
              <button
                type="button"
                onClick={() => setDeliveryTier('express')}
                className={`filter-chip ${deliveryTier === 'express' ? 'filter-chip-active' : ''}`}
              >
                Express · ₦5,000
              </button>
            </div>
            <div className="form-field">
              <label htmlFor="del-name" className="form-label">
                Recipient Name
              </label>
              <input
                id="del-name"
                value={recipientName}
                onChange={(changeEvent) =>
                  setRecipientName(changeEvent.target.value)
                }
                placeholder="Recipient full name"
                className="standalone-input"
              />
            </div>
            <div className="form-field">
              <label htmlFor="del-phone" className="form-label">
                Phone Number
              </label>
              <input
                id="del-phone"
                value={recipientPhone}
                onChange={(changeEvent) =>
                  setRecipientPhone(changeEvent.target.value)
                }
                placeholder="08030001122"
                className="standalone-input"
              />
            </div>
            <div className="form-field">
              <label htmlFor="del-address" className="form-label">
                Street Address
              </label>
              <input
                id="del-address"
                value={deliveryAddress}
                onChange={(changeEvent) =>
                  setDeliveryAddress(changeEvent.target.value)
                }
                placeholder="Street address"
                className="standalone-input"
              />
            </div>
            <div className="form-field">
              <label htmlFor="del-state" className="form-label">
                State
              </label>
              <input
                id="del-state"
                value={deliveryState}
                onChange={(changeEvent) =>
                  setDeliveryState(changeEvent.target.value)
                }
                placeholder="State"
                className="standalone-input"
              />
            </div>
          </div>
        ) : null}

        {selectedMethod !== 'process' ? (
          <div className="surface-card kv-list">
            <div className="kv-row">
              <span>Market value</span>
              <strong className="tabular-nums">
                {formatNairaWhole(rawHolding.currentValueKobo)}
              </strong>
            </div>
            <div className="kv-row">
              <span>
                {selectedMethod === 'deliver'
                  ? 'Delivery fee'
                  : `Market fee (${Math.round(feeRate * 100)}%)`}
              </span>
              <strong className="trend-negative tabular-nums">
                -{formatNairaWhole(feeKobo)}
              </strong>
            </div>
            <div className="kv-divider" />
            <div className="kv-row kv-total-row">
              <span>
                {selectedMethod === 'deliver'
                  ? 'Delivery Fee'
                  : 'Estimated net'}
              </span>
              <strong className="trend-positive tabular-nums">
                {formatNairaWhole(
                  selectedMethod === 'deliver' ? feeKobo : netProceedsKobo,
                )}
              </strong>
            </div>
          </div>
        ) : null}

        {isNotMatured ? (
          <div className="status-banner status-banner-warning">
            <Info size={16} />
            <span>
              This holding is still growing. Sales, processing, and physical
              delivery open once it reaches maturity.
            </span>
          </div>
        ) : null}

        {errorMessage ? (
          <div className="status-banner status-banner-error">{errorMessage}</div>
        ) : null}

        <button
          type="button"
          disabled={selectedMethod === 'process' ? false : !canSubmit}
          onClick={handleConfirm}
          className="primary-pill-btn full-width-btn"
        >
          {isSubmitting
            ? 'Submitting...'
            : selectedMethod === 'process'
              ? 'Choose Product to Process'
              : selectedMethod === 'deliver'
                ? `Schedule Delivery · ${formatNairaWhole(feeKobo)}`
                : `List to Sell · Est. ${formatNairaWhole(netProceedsKobo)}`}
        </button>
      </div>
    </AppShell>
  );
}
