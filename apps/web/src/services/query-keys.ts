import type { QueryClient } from '@tanstack/react-query';

export const WEB_QUERY_KEYS = {
  session: ['web-auth-session'] as const,
  currentUser: ['web-current-user'] as const,
  dashboard: ['web-dashboard'] as const,
  assets: ['web-assets'] as const,
  assetDetail: (slug: string) => ['web-asset-detail', slug] as const,
  landPlans: ['web-land-plans'] as const,
  landSubscriptions: ['web-land-subscriptions'] as const,
  holdings: ['web-holdings'] as const,
  holdingDetail: (holdingId: string) => ['web-holding-detail', holdingId] as const,
  holdingFulfillment: (holdingId: string) =>
    ['web-holding-fulfillment', holdingId] as const,
  returns: ['web-returns'] as const,
  wallet: ['web-wallet'] as const,
  walletTransactions: ['web-wallet-transactions'] as const,
  walletTransactionDetail: (transactionId: string) =>
    ['web-wallet-tx', transactionId] as const,
  bankAccounts: ['web-bank-accounts'] as const,
  shopProducts: ['web-shop-products'] as const,
  shopProductDetail: (productId: string) =>
    ['web-shop-product', productId] as const,
  sellerListings: ['web-seller-listings'] as const,
  sellerOrders: ['web-seller-orders'] as const,
  shopOrders: ['web-shop-orders'] as const,
  shopOrderDetail: (orderId: string) => ['web-shop-order', orderId] as const,
};

export async function invalidateAllWebQueries(
  queryClient: QueryClient,
): Promise<void> {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: WEB_QUERY_KEYS.session }),
    queryClient.invalidateQueries({ queryKey: WEB_QUERY_KEYS.currentUser }),
    queryClient.invalidateQueries({ queryKey: WEB_QUERY_KEYS.dashboard }),
    queryClient.invalidateQueries({ queryKey: WEB_QUERY_KEYS.assets }),
    queryClient.invalidateQueries({ queryKey: WEB_QUERY_KEYS.landSubscriptions }),
    queryClient.invalidateQueries({ queryKey: WEB_QUERY_KEYS.holdings }),
    queryClient.invalidateQueries({ queryKey: WEB_QUERY_KEYS.returns }),
    queryClient.invalidateQueries({ queryKey: WEB_QUERY_KEYS.wallet }),
    queryClient.invalidateQueries({
      queryKey: WEB_QUERY_KEYS.walletTransactions,
    }),
    queryClient.invalidateQueries({ queryKey: WEB_QUERY_KEYS.bankAccounts }),
    queryClient.invalidateQueries({ queryKey: WEB_QUERY_KEYS.shopProducts }),
    queryClient.invalidateQueries({ queryKey: WEB_QUERY_KEYS.sellerListings }),
    queryClient.invalidateQueries({ queryKey: WEB_QUERY_KEYS.sellerOrders }),
    queryClient.invalidateQueries({ queryKey: WEB_QUERY_KEYS.shopOrders }),
  ]);
}
