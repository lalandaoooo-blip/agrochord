import {
  ShopFulfillmentMode,
  type ShopListingOriginTab,
  type ShopProductCategory,
} from '@agrochord/types';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router';
import { ArrowLeft, Info } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { AuthGateCard } from '~/components/shared/auth-gate-card';
import { AppShell } from '~/components/shell/app-shell';
import {
  agrochordWebApiClient,
  fetchWebAuthSession,
} from '~/services/api-client';
import { WEB_QUERY_KEYS, invalidateAllWebQueries } from '~/services/query-keys';
import { resolveWebAssetImageUrl } from '~/utils/asset-images';
import { formatNairaWhole } from '~/utils/home-mappers';
import {
  SELLER_PHOTO_OPTIONS,
  mapUiOriginTabToApi,
  mapUiShopCategoryToApi,
} from '~/utils/web-mappers';

const ORIGIN_TABS: readonly { key: ShopListingOriginTab; label: string }[] = [
  { key: 'harvest', label: 'From my harvest' },
  { key: 'processed', label: 'Processed goods' },
  { key: 'other', label: 'Other' },
];

const PRODUCT_CATEGORIES: readonly ShopProductCategory[] = [
  'Eggs',
  'Meat',
  'Grains',
  'Oils',
];

export const Route = createFileRoute('/shop/seller/new')({
  component: NewSellerListingPage,
});

function NewSellerListingPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [originTab, setOriginTab] = useState<ShopListingOriginTab>('harvest');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ShopProductCategory>('Eggs');
  const [quantityText, setQuantityText] = useState('');
  const [packLabel, setPackLabel] = useState('');
  const [priceText, setPriceText] = useState('');
  const [selectedPhotoKey, setSelectedPhotoKey] = useState('asset-layer-hens');
  const [deliveryMode, setDeliveryMode] = useState<'agrochord' | 'pickup'>(
    'agrochord',
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);

  const sessionQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.session,
    queryFn: fetchWebAuthSession,
    staleTime: 60_000,
  });
  const isSignedIn = Boolean(sessionQuery.data?.user?.id);

  if (!sessionQuery.isLoading && !isSignedIn) {
    return (
      <AppShell pageTitle="New Listing" session={sessionQuery.data}>
        <AuthGateCard
          title="Sign in to publish a listing"
          description="Log in to list your produce in the Agrochord Farm Shop."
          redirectPath="/shop/seller/new"
        />
      </AppShell>
    );
  }

  const priceNaira = Number(priceText.replace(/[^0-9]/g, '') || 0);
  const stockCount = Number(quantityText.replace(/[^0-9]/g, '') || 0);
  const estimatedFeeKobo = Math.round((priceNaira || 4500) * 0.1) * 100;

  const handlePublish = async (formEvent: FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault();
    if (!name.trim()) {
      setErrorMessage('Enter a product name to continue.');
      return;
    }
    if (stockCount <= 0) {
      setErrorMessage('Enter an available quantity greater than zero.');
      return;
    }
    if (priceNaira <= 0) {
      setErrorMessage('Enter a valid price per unit.');
      return;
    }

    setErrorMessage(null);
    setIsPublishing(true);
    try {
      await agrochordWebApiClient.createShopListing({
        name: name.trim(),
        packLabel: packLabel.trim() || '1 unit',
        category: mapUiShopCategoryToApi(category),
        origin: mapUiOriginTabToApi(originTab),
        stockCount,
        priceKobo: priceNaira * 100,
        imageKeys: [selectedPhotoKey],
        deliveryMode:
          deliveryMode === 'pickup'
            ? ShopFulfillmentMode.PICKUP
            : ShopFulfillmentMode.AGROCHORD,
      });
      await invalidateAllWebQueries(queryClient);
      await navigate({ to: '/shop/seller' });
    } catch (caughtError: unknown) {
      setErrorMessage(
        caughtError instanceof Error
          ? caughtError.message
          : 'Could not publish listing.',
      );
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <AppShell pageTitle="New Listing" session={sessionQuery.data}>
      <div className="page-container narrow-container">
        <div className="back-link-row">
          <Link to="/shop/seller" className="back-link">
            <ArrowLeft size={16} />
            <span>Back to Seller Dashboard</span>
          </Link>
        </div>

        <div className="segmented-tabs">
          {ORIGIN_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setOriginTab(tab.key)}
              className={`segmented-tab-btn ${originTab === tab.key ? 'segmented-tab-btn-active' : ''}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handlePublish} className="surface-card section-stack">
          <div className="form-field">
            <label htmlFor="list-name" className="form-label">
              Product Name
            </label>
            <input
              id="list-name"
              value={name}
              onChange={(changeEvent) => setName(changeEvent.target.value)}
              placeholder="e.g. Fresh eggs"
              className="standalone-input"
            />
          </div>

          <div className="form-field">
            <span className="form-label">Category</span>
            <div className="chip-strip">
              {PRODUCT_CATEGORIES.map((itemCategory) => (
                <button
                  key={itemCategory}
                  type="button"
                  onClick={() => setCategory(itemCategory)}
                  className={`filter-chip ${category === itemCategory ? 'filter-chip-active' : ''}`}
                >
                  {itemCategory}
                </button>
              ))}
            </div>
          </div>

          <div className="two-col-grid">
            <div className="form-field">
              <label htmlFor="list-qty" className="form-label">
                Quantity Available
              </label>
              <input
                id="list-qty"
                type="text"
                inputMode="numeric"
                value={quantityText}
                onChange={(changeEvent) =>
                  setQuantityText(changeEvent.target.value)
                }
                placeholder="e.g. 40"
                className="standalone-input tabular-nums"
              />
            </div>

            <div className="form-field">
              <label htmlFor="list-pack" className="form-label">
                Unit / Pack Size
              </label>
              <input
                id="list-pack"
                value={packLabel}
                onChange={(changeEvent) => setPackLabel(changeEvent.target.value)}
                placeholder="e.g. Crate of 30"
                className="standalone-input"
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="list-price" className="form-label">
              Price per Unit (₦)
            </label>
            <input
              id="list-price"
              type="text"
              inputMode="numeric"
              value={priceText}
              onChange={(changeEvent) => setPriceText(changeEvent.target.value)}
              placeholder="e.g. 4500"
              className="standalone-input tabular-nums"
            />
          </div>

          <div className="form-field">
            <span className="form-label">Select Photo</span>
            <div className="gallery-thumb-row">
              {SELLER_PHOTO_OPTIONS.map((option) => (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => setSelectedPhotoKey(option.key)}
                  className={`gallery-thumb-btn ${selectedPhotoKey === option.key ? 'gallery-thumb-btn-active' : ''}`}
                  title={option.label}
                >
                  <img
                    src={resolveWebAssetImageUrl(option.key)}
                    alt={option.label}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="form-field">
            <span className="form-label">Delivery Option</span>
            <div className="chip-strip">
              <button
                type="button"
                onClick={() => setDeliveryMode('agrochord')}
                className={`filter-chip ${deliveryMode === 'agrochord' ? 'filter-chip-active' : ''}`}
              >
                Agrochord delivers
              </button>
              <button
                type="button"
                onClick={() => setDeliveryMode('pickup')}
                className={`filter-chip ${deliveryMode === 'pickup' ? 'filter-chip-active' : ''}`}
              >
                Buyer collects
              </button>
            </div>
          </div>

          <div className="grace-note-banner card-inline-header">
            <Info size={16} />
            <span>
              Shop Fee: 10% ({formatNairaWhole(estimatedFeeKobo)} per unit)
              applies when orders are delivered.
            </span>
          </div>

          {errorMessage ? (
            <div className="status-banner status-banner-error">
              {errorMessage}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isPublishing}
            className="primary-pill-btn full-width-btn"
          >
            {isPublishing ? 'Publishing...' : 'Publish Listing'}
          </button>
        </form>
      </div>
    </AppShell>
  );
}
