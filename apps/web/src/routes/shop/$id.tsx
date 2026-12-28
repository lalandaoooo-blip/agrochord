import { useQuery } from '@tanstack/react-query';
import { Link, createFileRoute } from '@tanstack/react-router';
import { ArrowLeft, MapPin, Minus, Plus, ShieldCheck, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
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

export const Route = createFileRoute('/shop/$id')({
  component: ShopProductDetailPage,
});

function ShopProductDetailPage() {
  const { id } = Route.useParams();
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const addToCart = useWebShopStore((state) => state.addToCart);

  const sessionQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.session,
    queryFn: fetchWebAuthSession,
    staleTime: 60_000,
  });

  const productQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.shopProductDetail(id),
    queryFn: () => agrochordWebApiClient.getShopProduct(id),
  });

  if (productQuery.isLoading || !productQuery.data) {
    return (
      <AppShell pageTitle="Product Details" session={sessionQuery.data}>
        <div className="page-container">
          <div className="empty-state-card">
            <p className="empty-state-copy">
              {productQuery.isLoading ? 'Loading product...' : 'Product not found.'}
            </p>
            <Link to="/shop" className="primary-pill-btn">
              Back to Farm Shop
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  const product = mapShopProductToUi(productQuery.data);
  const gallery = product.galleryImageKeys;
  const activeImageKey = gallery[selectedImageIndex] ?? product.imageKey;

  const handleAdd = () => {
    addToCart(product.id, quantity, product.stockCount);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <AppShell pageTitle={product.name} session={sessionQuery.data}>
      <div className="page-container">
        <div className="back-link-row">
          <Link to="/shop" className="back-link">
            <ArrowLeft size={16} />
            <span>Back to Farm Shop</span>
          </Link>
        </div>

        <div className="detail-layout-grid">
          <div className="detail-main-col">
            <div className="detail-hero-card">
              <div className="detail-hero-media">
                <img
                  src={resolveWebAssetImageUrl(activeImageKey)}
                  alt={product.name}
                />
                <span className="risk-badge-pill">
                  <ShieldCheck size={14} />
                  <span>{product.sourceLabel}</span>
                </span>
              </div>

              {gallery.length > 1 ? (
                <div className="gallery-thumb-row">
                  {gallery.map((imageKey, imageIndex) => (
                    <button
                      key={`${imageKey}-${imageIndex}`}
                      type="button"
                      onClick={() => setSelectedImageIndex(imageIndex)}
                      className={`gallery-thumb-btn ${imageIndex === selectedImageIndex ? 'gallery-thumb-btn-active' : ''}`}
                    >
                      <img
                        src={resolveWebAssetImageUrl(imageKey)}
                        alt={`${product.name} view ${imageIndex + 1}`}
                      />
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="surface-card section-stack">
              <h3 className="card-title">Traceability</h3>
              <div className="kv-list">
                <div className="kv-row">
                  <span>Harvested</span>
                  <strong>{product.traceability.harvestedLabel}</strong>
                </div>
                <div className="kv-row">
                  <span>Packed</span>
                  <strong>{product.traceability.packedLabel}</strong>
                </div>
                <div className="kv-row">
                  <span>Batch ID</span>
                  <strong className="tabular-nums">
                    {product.traceability.batchId}
                  </strong>
                </div>
              </div>
            </div>

            <div className="surface-card section-stack">
              <h3 className="card-title">Seller</h3>
              <div className="card-header-row">
                <div>
                  <strong>{product.seller.name}</strong>
                  <p className="small-muted-copy card-inline-header">
                    <MapPin size={13} /> {product.seller.location} ·{' '}
                    {product.seller.farmName}
                  </p>
                </div>
                <span className="holding-status-pill">
                  {product.seller.verifiedLabel}
                </span>
              </div>
            </div>
          </div>

          <aside className="detail-side-col">
            <div className="surface-card sticky-side-card">
              <span className="tag-pill">{product.category}</span>
              <h2 className="detail-title">{product.name}</h2>
              <p className="muted-copy">{product.packLabel}</p>
              <p className="detail-headline-price tabular-nums">
                {formatNairaWhole(product.priceKobo)}
              </p>
              <span className="small-muted-copy tabular-nums">
                {product.stockCount > 0
                  ? `${product.stockCount} available`
                  : 'Sold out'}
              </span>

              <div className="card-header-row">
                <span className="form-label">Quantity</span>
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
                      setQuantity((previous) =>
                        Math.min(Math.max(1, product.stockCount), previous + 1),
                      )
                    }
                    className="stepper-btn"
                    aria-label="Increase quantity"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              <button
                type="button"
                disabled={product.stockCount <= 0}
                onClick={handleAdd}
                className="primary-pill-btn full-width-btn"
              >
                <ShoppingCart size={16} />
                <span>{addedFeedback ? 'Added to Cart!' : 'Add to Cart'}</span>
              </button>

              <Link to="/shop/cart" className="secondary-pill-btn full-width-btn">
                View Cart
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
