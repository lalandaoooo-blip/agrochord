import { ShopOrderLifecycleStatus, ShopProductStatus } from '@agrochord/types';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, createFileRoute } from '@tanstack/react-router';
import { ArrowLeft, Plus, ShoppingCart, Store } from 'lucide-react';
import { useState } from 'react';
import { AuthGateCard } from '~/components/shared/auth-gate-card';
import { AppShell } from '~/components/shell/app-shell';
import {
  agrochordWebApiClient,
  fetchWebAuthSession,
} from '~/services/api-client';
import { WEB_QUERY_KEYS, invalidateAllWebQueries } from '~/services/query-keys';
import { resolveWebAssetImageUrl } from '~/utils/asset-images';
import { formatNairaWhole } from '~/utils/home-mappers';
import { mapSellerListingToUi } from '~/utils/web-mappers';

export const Route = createFileRoute('/shop/seller/')({
  component: SellerDashboardPage,
});

function SellerDashboardPage() {
  const queryClient = useQueryClient();
  const [busyId, setBusyId] = useState<string | null>(null);

  const sessionQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.session,
    queryFn: fetchWebAuthSession,
    staleTime: 60_000,
  });
  const isSignedIn = Boolean(sessionQuery.data?.user?.id);

  const listingsQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.sellerListings,
    queryFn: () => agrochordWebApiClient.listMyShopListings(),
    enabled: isSignedIn,
  });

  const sellerOrdersQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.sellerOrders,
    queryFn: () => agrochordWebApiClient.listMyShopSellerOrders({ limit: 50 }),
    enabled: isSignedIn,
  });

  if (!sessionQuery.isLoading && !isSignedIn) {
    return (
      <AppShell pageTitle="Seller Dashboard" session={sessionQuery.data}>
        <AuthGateCard
          title="Sign in to sell on Agrochord"
          description="Publish your produce, manage inventory, and track buyer orders."
          redirectPath="/shop/seller"
        />
      </AppShell>
    );
  }

  const listings = (listingsQuery.data ?? []).map(mapSellerListingToUi);
  const sellerOrders = sellerOrdersQuery.data?.items ?? [];
  const activeCount = listings.filter((entry) => entry.status === 'active').length;
  const ordersWaiting = listings.reduce(
    (sum, entry) => sum + entry.ordersWaiting,
    0,
  );

  const handleToggleListing = async (listingId: string, currentStatus: 'active' | 'sold_out') => {
    setBusyId(listingId);
    try {
      await agrochordWebApiClient.updateShopListing(listingId, {
        status:
          currentStatus === 'active'
            ? ShopProductStatus.SOLD_OUT
            : ShopProductStatus.ACTIVE,
      });
      await invalidateAllWebQueries(queryClient);
    } finally {
      setBusyId(null);
    }
  };

  const handleAdvanceOrder = async (
    orderId: string,
    nextStatus: ShopOrderLifecycleStatus,
  ) => {
    setBusyId(orderId);
    try {
      await agrochordWebApiClient.updateShopOrderStatus(orderId, {
        status: nextStatus,
      });
      await invalidateAllWebQueries(queryClient);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AppShell pageTitle="Sell on Agrochord" session={sessionQuery.data}>
      <div className="page-container narrow-container">
        <div className="back-link-row">
          <Link to="/shop" className="back-link">
            <ArrowLeft size={16} />
            <span>Back to Farm Shop</span>
          </Link>
        </div>

        <div className="two-col-grid">
          <div className="surface-card stat-tile-card">
            <Store size={20} />
            <span>Active Listings</span>
            <strong className="detail-headline-price tabular-nums">
              {activeCount}
            </strong>
          </div>
          <div className="surface-card stat-tile-card">
            <ShoppingCart size={20} />
            <span>Orders Waiting</span>
            <strong className="detail-headline-price tabular-nums">
              {ordersWaiting}
            </strong>
          </div>
        </div>

        <Link to="/shop/seller/new" className="primary-pill-btn full-width-btn">
          <Plus size={17} />
          <span>New Listing</span>
        </Link>

        <section className="section-stack">
          <h2 className="section-heading">Your Listings</h2>
          {listings.length === 0 ? (
            <div className="empty-state-card">
              <h3 className="empty-state-title">No active listings yet</h3>
              <p className="empty-state-copy">
                Click &quot;New Listing&quot; above to publish your first
                produce item to the Agrochord Shop.
              </p>
            </div>
          ) : (
            <div className="section-stack">
              {listings.map((listing) => (
                <div
                  key={listing.id}
                  className="surface-card seller-listing-row"
                >
                  <img
                    src={resolveWebAssetImageUrl(
                      listing.imageKeys[0] ?? 'asset-layer-hens',
                    )}
                    alt={listing.name}
                    className="cart-item-thumb"
                  />
                  <div className="cart-item-body">
                    <strong>{listing.name}</strong>
                    <span className="small-muted-copy">
                      {listing.packLabel} · {formatNairaWhole(listing.priceKobo)}
                    </span>
                    <span
                      className={
                        listing.status === 'active'
                          ? 'trend-positive'
                          : 'small-muted-copy'
                      }
                    >
                      {listing.status === 'active'
                        ? `${listing.quantityAvailable} left · Active`
                        : 'Sold out'}
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={busyId === listing.id}
                    onClick={() =>
                      handleToggleListing(listing.id, listing.status)
                    }
                    className="secondary-pill-btn"
                  >
                    {listing.status === 'active' ? 'Mark Sold Out' : 'Activate'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {sellerOrders.length > 0 ? (
          <section className="section-stack">
            <h2 className="section-heading">Incoming Orders</h2>
            <div className="section-stack">
              {sellerOrders.map((order) => (
                <div key={order.orderId} className="surface-card section-stack">
                  <div className="card-header-row">
                    <strong className="tabular-nums">
                      {order.referenceCode}
                    </strong>
                    <span className="holding-status-pill">
                      {order.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <span className="small-muted-copy">
                    {order.deliveryStreet}, {order.deliveryRegion}
                  </span>
                  <div className="card-header-row">
                    <strong className="tabular-nums">
                      Net: {formatNairaWhole(order.sellerNetKobo)}
                    </strong>
                    {order.status === ShopOrderLifecycleStatus.PLACED ? (
                      <button
                        type="button"
                        disabled={busyId === order.orderId}
                        onClick={() =>
                          handleAdvanceOrder(
                            order.orderId,
                            ShopOrderLifecycleStatus.PACKED,
                          )
                        }
                        className="primary-pill-btn"
                      >
                        Mark Packed
                      </button>
                    ) : order.status === ShopOrderLifecycleStatus.PACKED ? (
                      <button
                        type="button"
                        disabled={busyId === order.orderId}
                        onClick={() =>
                          handleAdvanceOrder(
                            order.orderId,
                            ShopOrderLifecycleStatus.IN_TRANSIT,
                          )
                        }
                        className="primary-pill-btn"
                      >
                        Mark In Transit
                      </button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </AppShell>
  );
}
