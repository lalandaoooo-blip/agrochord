import { useQuery } from '@tanstack/react-query';
import { Link, createFileRoute } from '@tanstack/react-router';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { AuthGateCard } from '~/components/shared/auth-gate-card';
import { AppShell } from '~/components/shell/app-shell';
import {
  agrochordWebApiClient,
  fetchWebAuthSession,
} from '~/services/api-client';
import { WEB_QUERY_KEYS } from '~/services/query-keys';
import { formatNairaWhole } from '~/utils/home-mappers';
import { mapShopOrderToUi } from '~/utils/web-mappers';

export const Route = createFileRoute('/shop/orders')({
  component: ShopOrdersPage,
});

function ShopOrdersPage() {
  const sessionQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.session,
    queryFn: fetchWebAuthSession,
    staleTime: 60_000,
  });
  const isSignedIn = Boolean(sessionQuery.data?.user?.id);

  const ordersQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.shopOrders,
    queryFn: () => agrochordWebApiClient.listMyShopOrders({ limit: 50 }),
    enabled: isSignedIn,
  });

  if (!sessionQuery.isLoading && !isSignedIn) {
    return (
      <AppShell pageTitle="My Orders" session={sessionQuery.data}>
        <AuthGateCard
          title="Sign in to view your orders"
          description="Track your Farm Shop deliveries and confirm escrow payouts."
          redirectPath="/shop/orders"
        />
      </AppShell>
    );
  }

  const orders = (ordersQuery.data?.items ?? []).map(mapShopOrderToUi);

  return (
    <AppShell pageTitle="My Orders" session={sessionQuery.data}>
      <div className="page-container narrow-container">
        <div className="back-link-row">
          <Link to="/shop" className="back-link">
            <ArrowLeft size={16} />
            <span>Back to Farm Shop</span>
          </Link>
        </div>

        {ordersQuery.isLoading ? (
          <div className="empty-state-card">
            <p className="empty-state-copy">Loading orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="empty-state-card">
            <h2 className="empty-state-title">No shop orders yet</h2>
            <p className="empty-state-copy">
              Orders you place in the Farm Shop will appear here for tracking.
            </p>
            <Link to="/shop" className="primary-pill-btn">
              Browse Farm Shop
            </Link>
          </div>
        ) : (
          <div className="section-stack">
            {orders.map((order) => (
              <Link
                key={order.id}
                to="/shop/order/$id"
                params={{ id: order.id }}
                className="surface-card card-header-row"
              >
                <div>
                  <strong className="tabular-nums">{order.referenceCode}</strong>
                  <p className="small-muted-copy">
                    {order.items.length} item{order.items.length === 1 ? '' : 's'}{' '}
                    · {order.arrivalBannerLabel}
                  </p>
                </div>
                <div className="card-inline-header">
                  <strong className="tabular-nums">
                    {formatNairaWhole(order.totalKobo)}
                  </strong>
                  <ChevronRight size={17} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
