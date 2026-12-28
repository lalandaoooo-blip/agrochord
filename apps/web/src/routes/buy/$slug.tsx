import { ApiClientError } from '@agrochord/api-client';
import type {
  HoldingsListResponse,
  OrderReceipt,
  PlantationLeasePeriodYears,
} from '@agrochord/types';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Info,
  Minus,
  Plus,
  Sprout,
  Wallet,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { AuthGateCard } from '~/components/shared/auth-gate-card';
import { AppShell } from '~/components/shell/app-shell';
import {
  agrochordWebApiClient,
  fetchWebAuthSession,
} from '~/services/api-client';
import { WEB_QUERY_KEYS, invalidateAllWebQueries } from '~/services/query-keys';
import { useOrderReceiptStore } from '~/stores/use-order-receipt-store';
import { resolveWebAssetImageUrl } from '~/utils/asset-images';
import { formatNairaWhole } from '~/utils/home-mappers';
import {
  allocateInclusiveBreakdown,
  mapCatalogAssetDetailToUi,
  prependHoldingToCache,
} from '~/utils/web-mappers';

const LEASE_OPTIONS: readonly {
  readonly years: PlantationLeasePeriodYears;
  readonly label: string;
}[] = [
  { years: 1, label: '1 Year' },
  { years: 2, label: '2 Years' },
  { years: 3, label: '3 Years' },
];

export const Route = createFileRoute('/buy/$slug')({
  component: BuyAssetPage,
});

function BuyAssetPage() {
  const { slug } = Route.useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const setLatestReceipt = useOrderReceiptStore(
    (state) => state.setLatestReceipt,
  );

  const [quantity, setQuantity] = useState(1);
  const [selectedLeaseYears, setSelectedLeaseYears] =
    useState<PlantationLeasePeriodYears>(1);
  const [isBreakdownExpanded, setIsBreakdownExpanded] = useState(true);
  const [hasAcceptedTerms, setHasAcceptedTerms] = useState(false);
  const [isOutcomesOpen, setIsOutcomesOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const sessionQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.session,
    queryFn: fetchWebAuthSession,
    staleTime: 60_000,
  });
  const isSignedIn = Boolean(sessionQuery.data?.user?.id);

  const detailQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.assetDetail(slug),
    queryFn: () => agrochordWebApiClient.getAssetDetail(slug),
    enabled: isSignedIn,
  });

  const walletQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.wallet,
    queryFn: () => agrochordWebApiClient.getWalletSummary(),
    enabled: isSignedIn,
  });

  const landSubQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.landSubscriptions,
    queryFn: () => agrochordWebApiClient.getMyLandSubscriptions(),
    enabled: isSignedIn,
  });

  const asset = useMemo(
    () =>
      detailQuery.data ? mapCatalogAssetDetailToUi(detailQuery.data) : null,
    [detailQuery.data],
  );

  if (!sessionQuery.isLoading && !isSignedIn) {
    return (
      <AppShell pageTitle="Checkout" session={sessionQuery.data}>
        <AuthGateCard
          title="Sign in to continue"
          description="Log in or create an account to purchase assets, subscribe to land, or lease plantations."
          redirectPath={`/buy/${slug}`}
        />
      </AppShell>
    );
  }

  if (detailQuery.isLoading || !asset || !detailQuery.data) {
    return (
      <AppShell pageTitle="Checkout" session={sessionQuery.data}>
        <div className="page-container">
          <div className="empty-state-card">
            <p className="empty-state-copy">Preparing checkout...</p>
          </div>
        </div>
      </AppShell>
    );
  }

  const checkoutMethod =
    asset.category === 'Crops'
      ? 'amount'
      : asset.category === 'Land'
        ? 'subscription'
        : asset.category === 'Plantations'
          ? 'plantation_lease'
          : 'quantity';

  const baseCostKobo =
    checkoutMethod === 'subscription'
      ? asset.unitPriceKobo
      : asset.unitPriceKobo * quantity;
  const insuranceRateBps = detailQuery.data.insuranceRateBps ?? 500;
  const insuranceKobo =
    checkoutMethod === 'subscription'
      ? 0
      : Math.floor((baseCostKobo * insuranceRateBps) / 10_000);
  const grandTotalKobo = baseCostKobo + insuranceKobo;

  const walletBalanceKobo = walletQuery.data?.availableBalanceKobo ?? 0;
  const activeLandSub = landSubQuery.data?.activeSubscription ?? null;
  const totalLandUnits =
    activeLandSub?.totalCapacityUnits ?? asset.userTotalLandUnits ?? 0;
  const freeLandUnits =
    activeLandSub?.freeCapacityUnits ?? asset.userFreeLandUnits ?? 0;
  const requiredLandUnits =
    checkoutMethod === 'amount' ? quantity * (asset.requiredLandUnits ?? 1) : 0;
  const hasInsufficientLand =
    checkoutMethod === 'amount' && requiredLandUnits > freeLandUnits;
  const hasInsufficientWallet = grandTotalKobo > walletBalanceKobo;

  const canSubmit =
    !isSubmitting &&
    hasAcceptedTerms &&
    !hasInsufficientLand &&
    !hasInsufficientWallet &&
    grandTotalKobo > 0;

  const unitLabel = quantity === 1 ? 'unit' : 'units';
  const breakdownLines =
    checkoutMethod === 'subscription'
      ? []
      : checkoutMethod === 'plantation_lease'
        ? allocateInclusiveBreakdown(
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
              label: `Mature Tree Lease (48% · ${quantity} ${unitLabel} × ${selectedLeaseYears} yr)`,
              iconKey: 'asset',
            },
          )
        : allocateInclusiveBreakdown(
            baseCostKobo,
            [
              {
                id: 'feed',
                label:
                  checkoutMethod === 'amount'
                    ? 'Nutrition & Irrigation (30%)'
                    : 'Feed & Nutrition (30%)',
                rate: 0.3,
                iconKey: 'feed',
              },
              {
                id: 'care',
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
              label:
                checkoutMethod === 'amount'
                  ? `Seed & Inputs (42% · ${quantity} ${unitLabel})`
                  : `${asset.name} Cost (42% · ${quantity} ${unitLabel})`,
              iconKey: 'asset',
            },
          );

  const handleConfirmPurchase = async () => {
    if (!canSubmit) {
      return;
    }
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const idempotencyKey = `web_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      let orderId = idempotencyKey;
      let totalPaidKobo = grandTotalKobo;
      let badgeLabel = `${quantity} ${quantity === 1 ? 'Unit' : 'Units'}`;
      let headline = 'Order Successful!';
      let confirmationMessage = `Your ${asset.name.toLowerCase()} investment has been processed successfully.`;

      if (checkoutMethod === 'subscription') {
        const subResult = activeLandSub
          ? await agrochordWebApiClient.changeLandPlan({
              targetPlanSlug: asset.id,
              idempotencyKey,
            })
          : await agrochordWebApiClient.subscribeToLandPlan({
              landPlanSlug: asset.id,
              autoRenew: true,
              idempotencyKey,
            });
        orderId = subResult.transactionReference ?? subResult.subscription.id;
        totalPaidKobo = subResult.chargedAmountKobo;
        badgeLabel = `${subResult.subscription.plan.name} · ${subResult.subscription.totalCapacityUnits} LU`;
        headline = 'Subscription Active!';
        confirmationMessage = `Your ${subResult.subscription.plan.name.toLowerCase()} land subscription is now active.`;
      } else {
        const purchaseResult = await agrochordWebApiClient.purchaseAsset({
          assetId: asset.id,
          quantity,
          ...(checkoutMethod === 'plantation_lease'
            ? { leaseYears: selectedLeaseYears }
            : {}),
          idempotencyKey,
        });
        orderId = purchaseResult.transactionReference;
        totalPaidKobo = purchaseResult.totalChargedKobo;

        queryClient.setQueryData<HoldingsListResponse>(
          WEB_QUERY_KEYS.holdings,
          (existing) => prependHoldingToCache(existing, purchaseResult.holding),
        );
        queryClient.setQueryData<HoldingsListResponse>(
          [...WEB_QUERY_KEYS.holdings, 'home-preview'],
          (existing) => prependHoldingToCache(existing, purchaseResult.holding),
        );

        if (checkoutMethod === 'amount') {
          badgeLabel = `${quantity} ${unitLabel} · ${requiredLandUnits} LU`;
        } else if (checkoutMethod === 'plantation_lease') {
          badgeLabel = `${quantity} ${unitLabel} · ${selectedLeaseYears} yr`;
          headline = 'Plantation Lease Active!';
        }
      }

      const receipt: OrderReceipt = {
        orderId,
        assetId: asset.id,
        assetName: asset.name,
        category: asset.category,
        imageKey: asset.imageKey,
        badgeLabel,
        totalPaidKobo,
        dateTimeLabel: new Date().toLocaleString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: 'numeric',
          minute: '2-digit',
        }),
        paymentMethodLabel: 'Wallet Balance',
        headline,
        confirmationMessage,
      };
      setLatestReceipt(receipt);
      void invalidateAllWebQueries(queryClient);
      await navigate({ to: '/buy/success' });
    } catch (caughtError: unknown) {
      if (caughtError instanceof ApiClientError) {
        setErrorMessage(caughtError.message);
      } else if (caughtError instanceof Error) {
        setErrorMessage(caughtError.message);
      } else {
        setErrorMessage('Could not complete purchase. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppShell
      pageTitle={
        checkoutMethod === 'subscription'
          ? `Subscribe ${asset.name}`
          : checkoutMethod === 'plantation_lease'
            ? `Lease ${asset.name}`
            : `Buy ${asset.name}`
      }
      session={sessionQuery.data}
    >
      <div className="page-container narrow-container">
        <div className="back-link-row">
          <Link
            to="/asset/$slug"
            params={{ slug: asset.id }}
            className="back-link"
          >
            <ArrowLeft size={16} />
            <span>Back to {asset.name}</span>
          </Link>
        </div>

        <div className="checkout-hero-strip">
          <img
            src={resolveWebAssetImageUrl(
              detailQuery.data.imageKey,
              detailQuery.data.category,
            )}
            alt={asset.name}
            className="checkout-hero-thumb"
          />
          <div>
            <h2 className="card-title">{asset.name}</h2>
            <p className="muted-copy">{asset.tagline}</p>
            <strong className="tabular-nums">
              {formatNairaWhole(asset.unitPriceKobo)}
              {asset.priceSuffix ?? ''}
            </strong>
          </div>
        </div>

        {checkoutMethod !== 'subscription' ? (
          <div className="surface-card">
            <div className="card-header-row">
              <span className="form-label">Select Units</span>
              <div className="stepper-control">
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((previous) => Math.max(1, previous - 1))
                  }
                  className="stepper-btn"
                  aria-label="Decrease quantity"
                >
                  <Minus size={16} />
                </button>
                <span className="stepper-value tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((previous) => Math.min(50, previous + 1))
                  }
                  className="stepper-btn"
                  aria-label="Increase quantity"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {checkoutMethod === 'plantation_lease' ? (
              <div className="filter-group">
                <span className="form-label">Lease Duration</span>
                <div className="chip-strip">
                  {LEASE_OPTIONS.map((option) => (
                    <button
                      key={option.years}
                      type="button"
                      onClick={() => setSelectedLeaseYears(option.years)}
                      className={`filter-chip ${selectedLeaseYears === option.years ? 'filter-chip-active' : ''}`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {checkoutMethod === 'amount' ? (
              <div
                className={`notice-link-card ${hasInsufficientLand ? 'notice-card-error' : ''}`}
              >
                <Sprout size={19} />
                <div className="notice-link-body">
                  <strong>Needs {requiredLandUnits} LU</strong>
                  <span>
                    {totalLandUnits === 0
                      ? 'No active land yet.'
                      : `${freeLandUnits} of ${totalLandUnits} LU free.`}
                  </span>
                </div>
                <Link to="/land" className="text-link-bold">
                  {totalLandUnits === 0 ? 'Buy Land' : 'Manage Land'}
                </Link>
              </div>
            ) : null}
          </div>
        ) : null}

        {breakdownLines.length > 0 ? (
          <div className="surface-card">
            <button
              type="button"
              onClick={() => setIsBreakdownExpanded((current) => !current)}
              className="accordion-trigger"
            >
              <span className="card-title">Cost Breakdown</span>
              {isBreakdownExpanded ? (
                <ChevronUp size={18} />
              ) : (
                <ChevronDown size={18} />
              )}
            </button>
            {isBreakdownExpanded ? (
              <div className="kv-list">
                {breakdownLines.map((line) => (
                  <div key={line.id} className="kv-row">
                    <span>{line.label}</span>
                    <strong className="tabular-nums">
                      {formatNairaWhole(line.amountKobo)}
                    </strong>
                  </div>
                ))}
                {insuranceKobo > 0 ? (
                  <div className="kv-row">
                    <span>Cycle Insurance</span>
                    <strong className="tabular-nums">
                      {formatNairaWhole(insuranceKobo)}
                    </strong>
                  </div>
                ) : null}
                <div className="kv-divider" />
                <div className="kv-row kv-total-row">
                  <span>Total</span>
                  <strong className="tabular-nums">
                    {formatNairaWhole(grandTotalKobo)}
                  </strong>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        <div
          className={`wallet-balance-strip ${hasInsufficientWallet ? 'wallet-balance-strip-error' : ''}`}
        >
          <div className="card-inline-header">
            <Wallet size={18} />
            <span>
              {hasInsufficientWallet
                ? 'Insufficient Wallet Balance'
                : 'Wallet Balance'}
            </span>
          </div>
          <strong className="tabular-nums">
            {formatNairaWhole(walletBalanceKobo)}
          </strong>
        </div>

        <label className="terms-checkbox-row">
          <input
            type="checkbox"
            checked={hasAcceptedTerms}
            onChange={(changeEvent) =>
              setHasAcceptedTerms(changeEvent.target.checked)
            }
            className="hidden-checkbox"
          />
          <span
            className={`custom-checkbox ${hasAcceptedTerms ? 'custom-checkbox-checked' : ''}`}
          >
            {hasAcceptedTerms ? <Check size={14} strokeWidth={3} /> : null}
          </span>
          <span className="muted-copy">
            I understand the possible outcomes and agree to proceed with this
            order.{' '}
            <button
              type="button"
              onClick={() => setIsOutcomesOpen(true)}
              className="text-button-link"
            >
              Learn more
            </button>
          </span>
        </label>

        {errorMessage ? (
          <div className="status-banner status-banner-error">{errorMessage}</div>
        ) : null}

        <button
          type="button"
          disabled={!canSubmit}
          onClick={handleConfirmPurchase}
          className="primary-pill-btn full-width-btn"
        >
          <span>
            {isSubmitting
              ? 'Processing...'
              : `${checkoutMethod === 'subscription' ? 'Subscribe Now' : checkoutMethod === 'plantation_lease' ? 'Lease Now' : 'Buy Now'} · ${formatNairaWhole(grandTotalKobo)}`}
          </span>
          <ArrowRight size={16} strokeWidth={2.4} />
        </button>
      </div>

      {isOutcomesOpen ? (
        <div
          className="web-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setIsOutcomesOpen(false)}
        >
          <div
            className="web-modal-card"
            onClick={(clickEvent) => clickEvent.stopPropagation()}
          >
            <div className="card-header-row">
              <div className="card-inline-header">
                <Info size={18} />
                <h3 className="card-title">Possible Outcomes & Insurance</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsOutcomesOpen(false)}
                className="modal-close-icon-btn"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <p className="muted-copy">
              Every livestock and crop cycle includes a mandatory 5% insurance
              premium. Full Success delivers full target yield at maturity,
              Partial Return covers adjusted harvest conditions, and Loss Event
              triggers insurance claims processing under Agrochord protection
              rules.
            </p>
            <button
              type="button"
              onClick={() => setIsOutcomesOpen(false)}
              className="primary-pill-btn full-width-btn"
            >
              Got It
            </button>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}
