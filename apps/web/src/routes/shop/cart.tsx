import { useQuery } from '@tanstack/react-query';
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router';
import { ArrowLeft, Minus, Plus, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import { AppShell } from '~/components/shell/app-shell';
import {
  agrochordWebApiClient,
  fetchWebAuthSession,
} from '~/services/api-client';
import { WEB_QUERY_KEYS } from '~/services/query-keys';
import { useWebShopStore } from '~/stores/use-web-shop-store';
import { resolveWebAssetImageUrl } from '~/utils/asset-images';
import { formatNairaWhole } from '~/utils/home-mappers';
import { mapShopProductToUi } from '~/utils/web-mappers';

export const Route = createFileRoute('/shop/cart')({
  component: ShopCartPage,
});

function ShopCartPage() {
  const navigate = useNavigate();
  const cartItems = useWebShopStore((state) => state.cartItems);
  const updateCartQuantity = useWebShopStore(
    (state) => state.updateCartQuantity,
  );
  const removeFromCart = useWebShopStore((state) => state.removeFromCart);

  const sessionQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.session,
    queryFn: fetchWebAuthSession,
    staleTime: 60_000,
  });
  const isSignedIn = Boolean(sessionQuery.data?.user?.id);

  const productsQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.shopProducts,
    queryFn: () => agrochordWebApiClient.listShopProducts({ limit: 50 }),
  });

  const products = useMemo(
    () => (productsQuery.data?.items ?? []).map(mapShopProductToUi),
    [productsQuery.data],
  );

  const enrichedItems = useMemo(
    () =>
      cartItems
        .map((cartEntry) => {
          const product = products.find(
            (candidate) => candidate.id === cartEntry.productId,
          );
          if (!product) {
            return null;
          }
          return {
            ...cartEntry,
            product,
            lineTotalKobo: product.priceKobo * cartEntry.quantity,
          };
        })
        .filter((entry): entry is NonNullable<typeof entry> => entry !== null),
    [cartItems, products],
  );

  const subtotalKobo = enrichedItems.reduce(
    (sum, item) => sum + item.lineTotalKobo,
    0,
  );

  const handleCheckout = async () => {
    if (!isSignedIn) {
      await navigate({
        to: '/login',
        search: { redirect: '/shop/checkout' },
      });
      return;
    }
    await navigate({ to: '/shop/checkout' });
  };

  return (
    <AppShell pageTitle="Cart" session={sessionQuery.data}>
      <div className="page-container narrow-container">
        <div className="back-link-row">
          <Link to="/shop" className="back-link">
            <ArrowLeft size={16} />
            <span>Back to Farm Shop</span>
          </Link>
        </div>

        {enrichedItems.length === 0 ? (
          <div className="empty-state-card">
            <h2 className="empty-state-title">Your cart is empty</h2>
            <p className="empty-state-copy">
              Browse fresh produce from verified Agrochord sellers to add items
              to your cart.
            </p>
            <Link to="/shop" className="primary-pill-btn">
              Browse Farm Shop
            </Link>
          </div>
        ) : (
          <>
            <div className="section-stack">
              {enrichedItems.map((entry) => (
                <div key={entry.productId} className="surface-card cart-item-row">
                  <img
                    src={resolveWebAssetImageUrl(entry.product.imageKey)}
                    alt={entry.product.name}
                    className="cart-item-thumb"
                  />
                  <div className="cart-item-body">
                    <strong>{entry.product.name}</strong>
                    <span className="small-muted-copy">
                      {entry.product.packLabel}
                    </span>
                    <strong className="tabular-nums">
                      {formatNairaWhole(entry.lineTotalKobo)}
                    </strong>
                  </div>
                  <div className="cart-item-controls">
                    <div className="stepper-control">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(
                            entry.productId,
                            entry.quantity - 1,
                            entry.product.stockCount,
                          )
                        }
                        className="stepper-btn"
                        aria-label="Decrease quantity"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="stepper-value tabular-nums">
                        {entry.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(
                            entry.productId,
                            entry.quantity + 1,
                            entry.product.stockCount,
                          )
                        }
                        className="stepper-btn"
                        aria-label="Increase quantity"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(entry.productId)}
                      className="icon-danger-btn"
                      aria-label={`Remove ${entry.product.name}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="surface-card kv-list">
              <div className="kv-row kv-total-row">
                <span>Subtotal</span>
                <strong className="tabular-nums">
                  {formatNairaWhole(subtotalKobo)}
                </strong>
              </div>
              <p className="small-muted-copy">
                Delivery fee is calculated at checkout.
              </p>
              <button
                type="button"
                onClick={handleCheckout}
                className="primary-pill-btn full-width-btn"
              >
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
