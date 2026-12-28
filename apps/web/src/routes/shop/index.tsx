import type { ShopProductCategory } from '@agrochord/types';
import { useQuery } from '@tanstack/react-query';
import { Link, createFileRoute } from '@tanstack/react-router';
import {
  ChevronRight,
  Package,
  Plus,
  Search,
  ShoppingCart,
  Sprout,
  Store,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { AppShell } from '~/components/shell/app-shell';
import {
  agrochordWebApiClient,
  fetchWebAuthSession,
} from '~/services/api-client';
import { WEB_QUERY_KEYS } from '~/services/query-keys';
import { useWebShopStore } from '~/stores/use-web-shop-store';
import { resolveWebAssetImageUrl } from '~/utils/asset-images';
import { formatNairaWhole } from '~/utils/home-mappers';
import { SHOP_CATEGORIES, mapShopProductToUi } from '~/utils/web-mappers';

export const Route = createFileRoute('/shop/')({
  component: ShopHomePage,
});

function ShopHomePage() {
  const [selectedCategory, setSelectedCategory] = useState<
    'All' | ShopProductCategory
  >('All');
  const [searchQuery, setSearchQuery] = useState('');

  const cartItems = useWebShopStore((state) => state.cartItems);
  const addToCart = useWebShopStore((state) => state.addToCart);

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

  const sellerListingsQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.sellerListings,
    queryFn: () => agrochordWebApiClient.listMyShopListings(),
    enabled: isSignedIn,
  });

  const products = useMemo(
    () => (productsQuery.data?.items ?? []).map(mapShopProductToUi),
    [productsQuery.data],
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      if (selectedCategory !== 'All' && product.category !== selectedCategory) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        product.name.toLowerCase().includes(query) ||
        product.packLabel.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query)
      );
    });
  }, [products, searchQuery, selectedCategory]);

  const totalCartCount = cartItems.reduce(
    (sum, entry) => sum + entry.quantity,
    0,
  );
  const hasListings = (sellerListingsQuery.data?.length ?? 0) > 0;

  return (
    <AppShell pageTitle="Farm Shop" session={sessionQuery.data}>
      <div className="page-container">
        <div className="shop-top-actions">
          <div className="search-input-box shop-search-grow">
            <Search size={17} className="input-leading-icon" />
            <input
              type="search"
              value={searchQuery}
              onChange={(changeEvent) => setSearchQuery(changeEvent.target.value)}
              placeholder="Search products..."
              className="text-input"
            />
            {searchQuery.length > 0 ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="input-trailing-btn"
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            ) : null}
          </div>

          <div className="shop-action-pills">
            {isSignedIn ? (
              <Link to="/shop/orders" className="secondary-pill-btn">
                <Package size={16} />
                <span>My Orders</span>
              </Link>
            ) : null}

            <Link to="/shop/cart" className="primary-pill-btn">
              <ShoppingCart size={16} />
              <span className="tabular-nums">Cart ({totalCartCount})</span>
            </Link>
          </div>
        </div>

        <div className="chip-strip">
          {SHOP_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`filter-chip ${selectedCategory === category ? 'filter-chip-active' : ''}`}
            >
              {category}
            </button>
          ))}
        </div>

        <Link
          to={hasListings ? '/shop/seller' : '/shop/seller/new'}
          className="seller-promo-banner"
        >
          <span className="icon-tile-soft">
            {hasListings ? <Store size={20} /> : <Sprout size={20} />}
          </span>
          <div className="notice-link-body">
            <strong>
              {hasListings ? 'View my listings' : 'Sell on Agrochord'}
            </strong>
            <span>
              {hasListings
                ? 'Manage your active listings and buyer orders'
                : 'Turn your harvest into income'}
            </span>
          </div>
          <ChevronRight size={18} />
        </Link>

        {productsQuery.isLoading ? (
          <div className="empty-state-card">
            <p className="empty-state-copy">Loading Farm Shop products...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="empty-state-card">
            <h2 className="empty-state-title">
              {products.length === 0
                ? 'Nothing listed in the Shop yet'
                : 'No produce found'}
            </h2>
            <p className="empty-state-copy">
              {products.length === 0
                ? 'Produce listed by sellers will appear here. Click Sell on Agrochord above to post the first item.'
                : 'Try switching category filters or searching with another term.'}
            </p>
          </div>
        ) : (
          <div className="shop-products-grid">
            {filteredProducts.map((product) => (
              <div key={product.id} className="shop-product-card">
                <Link
                  to="/shop/$id"
                  params={{ id: product.id }}
                  className="shop-product-media"
                >
                  <img
                    src={resolveWebAssetImageUrl(product.imageKey)}
                    alt={product.name}
                  />
                </Link>
                <div className="shop-product-body">
                  <Link
                    to="/shop/$id"
                    params={{ id: product.id }}
                    className="shop-product-name"
                  >
                    {product.name}
                  </Link>
                  <span className="small-muted-copy">{product.packLabel}</span>
                  <span className="small-muted-copy">
                    By {product.seller.name}
                  </span>
                  <div className="card-header-row">
                    <strong className="tabular-nums">
                      {formatNairaWhole(product.priceKobo)}
                    </strong>
                    <button
                      type="button"
                      disabled={product.stockCount <= 0}
                      onClick={() => addToCart(product.id, 1, product.stockCount)}
                      className="shop-add-circle-btn"
                      aria-label={`Add ${product.name} to cart`}
                    >
                      <Plus size={16} strokeWidth={2.6} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
