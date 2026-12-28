import {
  ShopCheckoutMethod,
  type ShopDeliveryOption,
  type ShopPaymentMethod,
  ShopShippingTier,
} from '@agrochord/types';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router';
import { ArrowLeft, CreditCard, MapPin, Wallet, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AuthGateCard } from '~/components/shared/auth-gate-card';
import { AppShell } from '~/components/shell/app-shell';
import {
  agrochordWebApiClient,
  fetchWebAuthSession,
} from '~/services/api-client';
import { WEB_QUERY_KEYS, invalidateAllWebQueries } from '~/services/query-keys';
import { useWebShopStore } from '~/stores/use-web-shop-store';
import { formatNairaWhole } from '~/utils/home-mappers';
import {
  SHOP_DELIVERY_FEES_KOBO,
  mapShopProductToUi,
} from '~/utils/web-mappers';

export const Route = createFileRoute('/shop/checkout')({
  component: ShopCheckoutPage,
});

function ShopCheckoutPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const cartItems = useWebShopStore((state) => state.cartItems);
  const deliveryAddress = useWebShopStore((state) => state.deliveryAddress);
  const setDeliveryAddress = useWebShopStore(
    (state) => state.setDeliveryAddress,
  );
  const clearCart = useWebShopStore((state) => state.clearCart);

  const [deliveryOption, setDeliveryOption] =
    useState<ShopDeliveryOption>('standard');
  const [paymentMethod, setPaymentMethod] =
    useState<ShopPaymentMethod>('wallet');
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [draftStreet, setDraftStreet] = useState(deliveryAddress.street);
  const [draftRegion, setDraftRegion] = useState(deliveryAddress.region);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  const sessionQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.session,
    queryFn: fetchWebAuthSession,
    staleTime: 60_000,
  });
  const isSignedIn = Boolean(sessionQuery.data?.user?.id);

  const productsQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.shopProducts,
    queryFn: () => agrochordWebApiClient.listShopProducts({ limit: 50 }),
    enabled: isSignedIn,
  });

  const walletQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.wallet,
    queryFn: () => agrochordWebApiClient.getWalletSummary(),
    enabled: isSignedIn,
  });

  const products = useMemo(
    () => (productsQuery.data?.items ?? []).map(mapShopProductToUi),
    [productsQuery.data],
  );

  if (!sessionQuery.isLoading && !isSignedIn) {
    return (
      <AppShell pageTitle="Checkout" session={sessionQuery.data}>
        <AuthGateCard
          title="Sign in to place your order"
          description="Log in to complete your Farm Shop order securely with escrow protection."
          redirectPath="/shop/checkout"
        />
      </AppShell>
    );
  }

  const subtotalKobo = cartItems.reduce((sum, entry) => {
    const product = products.find(
      (candidate) => candidate.id === entry.productId,
    );
    return product ? sum + product.priceKobo * entry.quantity : sum;
  }, 0);
  const deliveryFeeKobo = SHOP_DELIVERY_FEES_KOBO[deliveryOption];
  const totalKobo = subtotalKobo + deliveryFeeKobo;
  const walletBalanceKobo = walletQuery.data?.availableBalanceKobo ?? 0;
  const hasInsufficientWallet =
    paymentMethod === 'wallet' && walletBalanceKobo < totalKobo;

  const handleSaveAddress = () => {
    if (!draftStreet.trim() || !draftRegion.trim()) {
      return;
    }
    setDeliveryAddress({
      street: draftStreet.trim(),
      region: draftRegion.trim(),
    });
    setIsAddressModalOpen(false);
  };

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0 || isPlacingOrder) {
      return;
    }
    if (paymentMethod === 'card_transfer') {
      setErrorMessage(
        'Card and bank transfer payments will be available when Paystack is connected. Please choose Agrochord Wallet.',
      );
      return;
    }
    if (hasInsufficientWallet) {
      setErrorMessage('Wallet balance is lower than the order total.');
      return;
    }

    setErrorMessage(null);
    setIsPlacingOrder(true);
    try {
      const idempotencyKey = `web_shop_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const result = await agrochordWebApiClient.placeShopOrder({
        items: cartItems.map((entry) => ({
          productId: entry.productId,
          quantity: entry.quantity,
        })),
        deliveryOption:
          deliveryOption === 'express'
            ? ShopShippingTier.EXPRESS
            : ShopShippingTier.STANDARD,
        paymentMethod: ShopCheckoutMethod.WALLET,
        deliveryStreet: deliveryAddress.street,
        deliveryRegion: deliveryAddress.region,
        idempotencyKey,
      });
      clearCart();
      await invalidateAllWebQueries(queryClient);
      await navigate({
        to: '/shop/order/$id',
        params: { id: result.order.id },
      });
    } catch (caughtError: unknown) {
      setErrorMessage(
        caughtError instanceof Error
          ? caughtError.message
          : 'Could not place your order. Please try again.',
      );
    } finally {
      setIsPlacingOrder(false);
    }
  };

  return (
    <AppShell pageTitle="Checkout" session={sessionQuery.data}>
      <div className="page-container narrow-container">
        <div className="back-link-row">
          <Link to="/shop/cart" className="back-link">
            <ArrowLeft size={16} />
            <span>Back to Cart</span>
          </Link>
        </div>

        <div className="surface-card section-stack">
          <div className="card-header-row">
            <h2 className="card-title">Delivery Address</h2>
            <button
              type="button"
              onClick={() => {
                setDraftStreet(deliveryAddress.street);
                setDraftRegion(deliveryAddress.region);
                setIsAddressModalOpen(true);
              }}
              className="text-button-link"
            >
              Edit
            </button>
          </div>
          <div className="card-inline-header">
            <MapPin size={18} />
            <div>
              <strong>{deliveryAddress.street}</strong>
              <p className="small-muted-copy">{deliveryAddress.region}</p>
            </div>
          </div>
        </div>

        <div className="surface-card section-stack">
          <h2 className="card-title">Delivery Option</h2>
          <div className="radio-card-stack">
            <button
              type="button"
              onClick={() => setDeliveryOption('standard')}
              className={`radio-option-card ${deliveryOption === 'standard' ? 'radio-option-card-active' : ''}`}
            >
              <div className="radio-option-copy">
                <strong>Standard Delivery</strong>
                <span>2 to 3 days</span>
              </div>
              <strong className="tabular-nums">
                {formatNairaWhole(SHOP_DELIVERY_FEES_KOBO.standard)}
              </strong>
            </button>
            <button
              type="button"
              onClick={() => setDeliveryOption('express')}
              className={`radio-option-card ${deliveryOption === 'express' ? 'radio-option-card-active' : ''}`}
            >
              <div className="radio-option-copy">
                <strong>Express Delivery</strong>
                <span>Next day</span>
              </div>
              <strong className="tabular-nums">
                {formatNairaWhole(SHOP_DELIVERY_FEES_KOBO.express)}
              </strong>
            </button>
          </div>
        </div>

        <div className="surface-card section-stack">
          <h2 className="card-title">Payment Method</h2>
          <div className="radio-card-stack">
            <button
              type="button"
              onClick={() => setPaymentMethod('wallet')}
              className={`radio-option-card ${paymentMethod === 'wallet' ? 'radio-option-card-active' : ''}`}
            >
              <Wallet size={19} />
              <div className="radio-option-copy">
                <strong>Agrochord Wallet</strong>
                <span className="tabular-nums">
                  Balance: {formatNairaWhole(walletBalanceKobo)}
                </span>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod('card_transfer')}
              className={`radio-option-card ${paymentMethod === 'card_transfer' ? 'radio-option-card-active' : ''}`}
            >
              <CreditCard size={19} />
              <div className="radio-option-copy">
                <strong>Card or Bank Transfer</strong>
                <span>Pay securely when Paystack is enabled</span>
              </div>
            </button>
          </div>
        </div>

        <div className="surface-card kv-list">
          <div className="kv-row">
            <span>Subtotal</span>
            <strong className="tabular-nums">
              {formatNairaWhole(subtotalKobo)}
            </strong>
          </div>
          <div className="kv-row">
            <span>Delivery Fee</span>
            <strong className="tabular-nums">
              {formatNairaWhole(deliveryFeeKobo)}
            </strong>
          </div>
          <div className="kv-divider" />
          <div className="kv-row kv-total-row">
            <span>Total</span>
            <strong className="tabular-nums">
              {formatNairaWhole(totalKobo)}
            </strong>
          </div>
        </div>

        {errorMessage ? (
          <div className="status-banner status-banner-error">{errorMessage}</div>
        ) : null}

        <button
          type="button"
          disabled={
            isPlacingOrder || cartItems.length === 0 || hasInsufficientWallet
          }
          onClick={handlePlaceOrder}
          className="primary-pill-btn full-width-btn"
        >
          {isPlacingOrder ? 'Placing Order...' : 'Place Order'}
        </button>
      </div>

      {isAddressModalOpen ? (
        <div
          className="web-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setIsAddressModalOpen(false)}
        >
          <div
            className="web-modal-card"
            onClick={(clickEvent) => clickEvent.stopPropagation()}
          >
            <div className="card-header-row">
              <h3 className="card-title">Edit Delivery Address</h3>
              <button
                type="button"
                onClick={() => setIsAddressModalOpen(false)}
                className="modal-close-icon-btn"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <div className="form-field">
              <label htmlFor="chk-street" className="form-label">
                Street Address
              </label>
              <input
                id="chk-street"
                value={draftStreet}
                onChange={(changeEvent) =>
                  setDraftStreet(changeEvent.target.value)
                }
                className="standalone-input"
              />
            </div>
            <div className="form-field">
              <label htmlFor="chk-region" className="form-label">
                State & Country
              </label>
              <input
                id="chk-region"
                value={draftRegion}
                onChange={(changeEvent) =>
                  setDraftRegion(changeEvent.target.value)
                }
                className="standalone-input"
              />
            </div>
            <button
              type="button"
              onClick={handleSaveAddress}
              className="primary-pill-btn full-width-btn"
            >
              Save Address
            </button>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}
