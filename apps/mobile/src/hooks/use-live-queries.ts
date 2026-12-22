import type { QueryClient } from '@tanstack/react-query';

export const AGROCHORD_QUERY_KEYS = {
  dashboard: ['agrochord', 'dashboard'] as const,
  wallet: ['agrochord', 'wallet'] as const,
  walletTransactions: ['agrochord', 'wallet-transactions'] as const,
  assets: ['agrochord', 'assets'] as const,
  assetDetail: (slugOrId: string) =>
    ['agrochord', 'asset-detail', slugOrId] as const,
  landPlans: ['agrochord', 'land-plans'] as const,
  landSubscriptions: ['agrochord', 'land-subscriptions'] as const,
  holdings: ['agrochord', 'holdings'] as const,
  holdingDetail: (holdingId: string) =>
    ['agrochord', 'holding-detail', holdingId] as const,
  holdingFulfillment: (holdingId: string) =>
    ['agrochord', 'holding-fulfillment', holdingId] as const,
  returns: ['agrochord', 'returns'] as const,
  shopProducts: ['agrochord', 'shop-products'] as const,
  shopProductDetail: (idOrSlug: string) =>
    ['agrochord', 'shop-product-detail', idOrSlug] as const,
  shopSellerListings: ['agrochord', 'shop-seller-listings'] as const,
  shopSellerOrders: ['agrochord', 'shop-seller-orders'] as const,
  shopOrders: ['agrochord', 'shop-orders'] as const,
};

export async function invalidateAgrochordQueries(
  queryClient: QueryClient,
): Promise<void> {
  await Promise.all([
    queryClient.invalidateQueries({
      queryKey: AGROCHORD_QUERY_KEYS.dashboard,
      refetchType: 'all',
    }),
    queryClient.invalidateQueries({ queryKey: AGROCHORD_QUERY_KEYS.wallet }),
    queryClient.invalidateQueries({
      queryKey: AGROCHORD_QUERY_KEYS.walletTransactions,
    }),
    queryClient.invalidateQueries({
      queryKey: AGROCHORD_QUERY_KEYS.assets,
      refetchType: 'all',
    }),
    queryClient.invalidateQueries({
      queryKey: ['agrochord', 'asset-detail'],
    }),
    queryClient.invalidateQueries({
      queryKey: AGROCHORD_QUERY_KEYS.landSubscriptions,
      refetchType: 'all',
    }),
    queryClient.invalidateQueries({
      queryKey: AGROCHORD_QUERY_KEYS.holdings,
      refetchType: 'all',
    }),
    queryClient.invalidateQueries({
      queryKey: ['agrochord', 'holding-detail'],
    }),
    queryClient.invalidateQueries({
      queryKey: ['agrochord', 'holding-fulfillment'],
    }),
    queryClient.invalidateQueries({ queryKey: AGROCHORD_QUERY_KEYS.returns }),
    queryClient.invalidateQueries({
      queryKey: AGROCHORD_QUERY_KEYS.shopProducts,
    }),
    queryClient.invalidateQueries({
      queryKey: AGROCHORD_QUERY_KEYS.shopSellerListings,
    }),
    queryClient.invalidateQueries({
      queryKey: AGROCHORD_QUERY_KEYS.shopSellerOrders,
    }),
    queryClient.invalidateQueries({
      queryKey: AGROCHORD_QUERY_KEYS.shopOrders,
    }),
  ]);
}
