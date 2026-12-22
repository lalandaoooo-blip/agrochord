import {
  type KoboAmount,
  type SellerDeliveryMode,
  type SellerListing,
  type ShopCartItem,
  ShopCheckoutMethod,
  type ShopDeliveryAddress,
  type ShopDeliveryOption,
  ShopFulfillmentMode,
  type ShopListingOriginTab,
  ShopOrderLifecycleStatus,
  type ShopOrder,
  type ShopPaymentMethod,
  type ShopProduct,
  type ShopProductCategory,
  ShopProductStatus,
  ShopShippingTier,
} from '@agrochord/types';
import { create } from 'zustand';
import type { AssetImageKey } from '@/constants/asset-images';
import { agrochordApiClient } from '@/services/api-client';
import { useWalletStore } from '@/stores/use-wallet-store';
import {
  mapSellerListingToUi,
  mapShopOrderToUi,
  mapShopProductToUi,
  mapUiOriginTabToApi,
  mapUiShopCategoryToApi,
} from '@/utils/api-mappers';

export interface PublishListingInput {
  name: string;
  packLabel: string;
  category: ShopProductCategory;
  originTab: ShopListingOriginTab;
  quantityAvailable: number;
  priceKobo: KoboAmount;
  imageKeys: AssetImageKey[];
  deliveryMode: SellerDeliveryMode;
  holdingId?: string;
}

interface PlaceOrderInput {
  deliveryOption: ShopDeliveryOption;
  paymentMethod: ShopPaymentMethod;
}

interface ShopStoreState {
  products: ShopProduct[];
  userListings: SellerListing[];
  cartItems: ShopCartItem[];
  deliveryAddress: ShopDeliveryAddress;
  orders: ShopOrder[];
  orderStatusById: Record<string, ShopOrderLifecycleStatus>;
  latestOrderId: string | null;
  isLoading: boolean;
  addToCart: (productId: string, quantity?: number) => void;
  updateCartQuantity: (productId: string, nextQuantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  setDeliveryAddress: (address: ShopDeliveryAddress) => void;
  refreshProducts: () => Promise<void>;
  refreshMyListings: () => Promise<void>;
  refreshMyOrders: () => Promise<void>;
  fetchOrderDetail: (orderId: string) => Promise<ShopOrder | null>;
  placeOrder: (input: PlaceOrderInput) => Promise<ShopOrder | null>;
  confirmOrderDelivery: (orderId: string) => Promise<ShopOrder | null>;
  cancelOrder: (orderId: string) => Promise<ShopOrder | null>;
  publishListing: (input: PublishListingInput) => Promise<SellerListing>;
  toggleListingStatus: (listingId: string) => Promise<void>;
}

export const useShopStore = create<ShopStoreState>((set, get) => ({
  products: [],
  userListings: [],
  cartItems: [],
  deliveryAddress: {
    street: '12 Farm Road, Enugu',
    region: 'Enugu State, Nigeria',
  },
  orders: [],
  orderStatusById: {},
  latestOrderId: null,
  isLoading: false,

  addToCart: (productId, quantity = 1) => {
    const product = get().products.find((entry) => entry.id === productId);
    if (!product || product.stockCount <= 0 || quantity <= 0) {
      return;
    }

    set((state) => {
      const existingItem = state.cartItems.find(
        (entry) => entry.productId === productId,
      );
      if (existingItem) {
        const clampedQuantity = Math.min(
          product.stockCount,
          existingItem.quantity + quantity,
        );
        return {
          cartItems: state.cartItems.map((entry) =>
            entry.productId === productId
              ? { ...entry, quantity: clampedQuantity }
              : entry,
          ),
        };
      }

      return {
        cartItems: [
          ...state.cartItems,
          {
            productId,
            quantity: Math.min(product.stockCount, quantity),
          },
        ],
      };
    });
  },

  updateCartQuantity: (productId, nextQuantity) => {
    if (nextQuantity <= 0) {
      get().removeFromCart(productId);
      return;
    }

    const product = get().products.find((entry) => entry.id === productId);
    const maxStock = product ? product.stockCount : nextQuantity;
    const clampedQuantity = Math.min(maxStock, nextQuantity);

    set((state) => ({
      cartItems: state.cartItems.map((entry) =>
        entry.productId === productId
          ? { ...entry, quantity: clampedQuantity }
          : entry,
      ),
    }));
  },

  removeFromCart: (productId) => {
    set((state) => ({
      cartItems: state.cartItems.filter(
        (entry) => entry.productId !== productId,
      ),
    }));
  },

  clearCart: () => {
    set({ cartItems: [] });
  },

  setDeliveryAddress: (address) => {
    set({ deliveryAddress: address });
  },

  refreshProducts: async () => {
    set({ isLoading: true });
    try {
      const response = await agrochordApiClient.listShopProducts({ limit: 50 });
      set({
        products: response.items.map(mapShopProductToUi),
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },

  refreshMyListings: async () => {
    try {
      const listings = await agrochordApiClient.listMyShopListings();
      set({
        userListings: listings.map(mapSellerListingToUi),
      });
    } catch {
      // Unauthenticated or transient error keeps existing listings empty
    }
  },

  refreshMyOrders: async () => {
    try {
      const response = await agrochordApiClient.listMyShopOrders({ limit: 50 });
      const statusMap: Record<string, ShopOrderLifecycleStatus> = {};
      const mappedOrders = response.items.map((record) => {
        statusMap[record.id] = record.status;
        return mapShopOrderToUi(record);
      });
      set((state) => ({
        orders: mappedOrders,
        orderStatusById: { ...state.orderStatusById, ...statusMap },
      }));
    } catch {
      // Keep existing orders state on transient errors
    }
  },

  fetchOrderDetail: async (orderId) => {
    try {
      const record = await agrochordApiClient.getShopOrderDetail(orderId);
      const mapped = mapShopOrderToUi(record);
      set((state) => {
        const remaining = state.orders.filter(
          (existing) => existing.id !== mapped.id,
        );
        return {
          orders: [mapped, ...remaining],
          orderStatusById: {
            ...state.orderStatusById,
            [record.id]: record.status,
          },
        };
      });
      return mapped;
    } catch {
      return null;
    }
  },

  placeOrder: async ({ deliveryOption, paymentMethod }) => {
    const currentState = get();
    if (currentState.cartItems.length === 0) {
      return null;
    }

    const idempotencyKey = `mob_shop_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const result = await agrochordApiClient.placeShopOrder({
      items: currentState.cartItems.map((entry) => ({
        productId: entry.productId,
        quantity: entry.quantity,
      })),
      deliveryOption:
        deliveryOption === 'express'
          ? ShopShippingTier.EXPRESS
          : ShopShippingTier.STANDARD,
      paymentMethod:
        paymentMethod === 'card_transfer'
          ? ShopCheckoutMethod.CARD_TRANSFER
          : ShopCheckoutMethod.WALLET,
      deliveryStreet: currentState.deliveryAddress.street,
      deliveryRegion: currentState.deliveryAddress.region,
      idempotencyKey,
    });

    useWalletStore
      .getState()
      .setBalanceFromServer(result.walletAvailableBalanceKobo);

    const mappedOrder = mapShopOrderToUi(result.order);
    set((state) => ({
      orders: [
        mappedOrder,
        ...state.orders.filter((existing) => existing.id !== mappedOrder.id),
      ],
      orderStatusById: {
        ...state.orderStatusById,
        [result.order.id]: result.order.status,
      },
      latestOrderId: mappedOrder.id,
      cartItems: [],
    }));

    void get().refreshProducts();
    return mappedOrder;
  },

  confirmOrderDelivery: async (orderId) => {
    const result = await agrochordApiClient.confirmShopOrderDelivery(orderId);
    useWalletStore
      .getState()
      .setBalanceFromServer(result.walletAvailableBalanceKobo);

    const mappedOrder = mapShopOrderToUi(result.order);
    set((state) => ({
      orders: [
        mappedOrder,
        ...state.orders.filter((existing) => existing.id !== mappedOrder.id),
      ],
      orderStatusById: {
        ...state.orderStatusById,
        [result.order.id]: result.order.status,
      },
    }));
    return mappedOrder;
  },

  cancelOrder: async (orderId) => {
    const result = await agrochordApiClient.cancelShopOrder(orderId);
    useWalletStore
      .getState()
      .setBalanceFromServer(result.walletAvailableBalanceKobo);

    const mappedOrder = mapShopOrderToUi(result.order);
    set((state) => ({
      orders: [
        mappedOrder,
        ...state.orders.filter((existing) => existing.id !== mappedOrder.id),
      ],
      orderStatusById: {
        ...state.orderStatusById,
        [result.order.id]: result.order.status,
      },
    }));
    void get().refreshProducts();
    return mappedOrder;
  },

  publishListing: async (input) => {
    const created = await agrochordApiClient.createShopListing({
      name: input.name.trim(),
      packLabel: input.packLabel.trim() || '1 unit',
      category: mapUiShopCategoryToApi(input.category),
      origin: mapUiOriginTabToApi(input.originTab),
      priceKobo: input.priceKobo,
      stockCount: input.quantityAvailable,
      deliveryMode:
        input.deliveryMode === 'pickup'
          ? ShopFulfillmentMode.PICKUP
          : ShopFulfillmentMode.AGROCHORD,
      imageKeys:
        input.imageKeys.length > 0 ? input.imageKeys : ['asset-layer-hens'],
      ...(input.holdingId ? { holdingId: input.holdingId } : {}),
    });

    const mappedListing = mapSellerListingToUi(created);
    const mappedProduct = mapShopProductToUi(created);

    set((state) => ({
      userListings: [mappedListing, ...state.userListings],
      products: [mappedProduct, ...state.products],
    }));

    return mappedListing;
  },

  toggleListingStatus: async (listingId) => {
    const targetListing = get().userListings.find(
      (entry) => entry.id === listingId,
    );
    if (!targetListing) {
      return;
    }

    const nextApiStatus =
      targetListing.status === 'active'
        ? ShopProductStatus.SOLD_OUT
        : ShopProductStatus.ACTIVE;

    const updated = await agrochordApiClient.updateShopListing(listingId, {
      status: nextApiStatus,
      ...(nextApiStatus === ShopProductStatus.ACTIVE &&
      targetListing.quantityAvailable === 0
        ? { stockCount: 1 }
        : {}),
    });

    const mappedListing = mapSellerListingToUi(updated);
    set((state) => ({
      userListings: state.userListings.map((entry) =>
        entry.id === listingId ? mappedListing : entry,
      ),
    }));
    await get().refreshProducts();
  },
}));
