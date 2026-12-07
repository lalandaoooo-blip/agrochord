import type {
  KoboAmount,
  SellerDeliveryMode,
  SellerListing,
  ShopCartItem,
  ShopDeliveryAddress,
  ShopDeliveryOption,
  ShopListingOriginTab,
  ShopListingSource,
  ShopOrder,
  ShopOrderItem,
  ShopPaymentMethod,
  ShopProduct,
  ShopProductCategory,
} from '@agrochord/types';
import { create } from 'zustand';
import type { AssetImageKey } from '@/constants/asset-images';
import {
  DEFAULT_FALLBACK_PRODUCT,
  INITIAL_SHOP_PRODUCTS,
  SHOP_DELIVERY_FEES_KOBO,
} from '@/data/shop-catalog';

export interface PublishListingInput {
  name: string;
  packLabel: string;
  category: ShopProductCategory;
  originTab: ShopListingOriginTab;
  quantityAvailable: number;
  priceKobo: KoboAmount;
  imageKeys: AssetImageKey[];
  deliveryMode: SellerDeliveryMode;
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
  latestOrderId: string | null;
  addToCart: (productId: string, quantity?: number) => void;
  updateCartQuantity: (productId: string, nextQuantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  setDeliveryAddress: (address: ShopDeliveryAddress) => void;
  placeOrder: (input: PlaceOrderInput) => ShopOrder | null;
  publishListing: (input: PublishListingInput) => SellerListing;
  toggleListingStatus: (listingId: string) => void;
}

function formatTransactionTimestamp(currentDate: Date): string {
  const datePart = currentDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const timePart = currentDate.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `${datePart} · ${timePart}`;
}

function mapOriginTabToSource(
  originTab: ShopListingOriginTab,
): ShopListingSource {
  if (originTab === 'processed') {
    return 'Processed by Agrochord';
  }
  if (originTab === 'other') {
    return 'Investor listing';
  }
  return 'Verified farmer';
}

export const useShopStore = create<ShopStoreState>((set, get) => ({
  products: [...INITIAL_SHOP_PRODUCTS],
  userListings: [],
  cartItems: [],
  deliveryAddress: {
    street: '12 Farm Road, Enugu',
    region: 'Enugu State, Nigeria',
  },
  orders: [],
  latestOrderId: null,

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

  placeOrder: ({ deliveryOption, paymentMethod }) => {
    const currentState = get();
    if (currentState.cartItems.length === 0) {
      return null;
    }

    const orderItems: ShopOrderItem[] = [];
    for (const cartEntry of currentState.cartItems) {
      const matchedProduct = currentState.products.find(
        (product) => product.id === cartEntry.productId,
      );
      if (matchedProduct) {
        orderItems.push({
          productId: matchedProduct.id,
          name: matchedProduct.name,
          packLabel: matchedProduct.packLabel,
          quantity: cartEntry.quantity,
          unitPriceKobo: matchedProduct.priceKobo,
          imageKey: matchedProduct.imageKey,
        });
      }
    }

    if (orderItems.length === 0) {
      return null;
    }

    const leadOrderItem = orderItems[0];
    if (!leadOrderItem) {
      return null;
    }

    const subtotalKobo = orderItems.reduce(
      (runningTotal, item) => runningTotal + item.unitPriceKobo * item.quantity,
      0,
    );
    const deliveryFeeKobo = SHOP_DELIVERY_FEES_KOBO[deliveryOption];
    const totalKobo = subtotalKobo + deliveryFeeKobo;

    const firstProduct = currentState.products.find(
      (product) => product.id === leadOrderItem.productId,
    );
    const orderNumber = 2041 + currentState.orders.length;
    const referenceCode = `AG-${orderNumber}`;
    const createdTimestamp = formatTransactionTimestamp(new Date());

    const createdOrder: ShopOrder = {
      id: referenceCode.toLowerCase(),
      referenceCode,
      items: orderItems,
      subtotalKobo,
      deliveryFeeKobo,
      totalKobo,
      deliveryOption,
      paymentMethod,
      paymentMethodLabel:
        paymentMethod === 'wallet'
          ? 'Agrochord Wallet'
          : 'Card or Bank Transfer',
      transactionDateLabel: createdTimestamp,
      arrivalBannerLabel:
        deliveryOption === 'express'
          ? 'Arriving Tomorrow'
          : 'Arriving in 2–3 days',
      deliveryAddress: currentState.deliveryAddress,
      seller: firstProduct?.seller ?? DEFAULT_FALLBACK_PRODUCT.seller,
      stages: [
        {
          key: 'placed',
          title: 'Order Placed',
          subtitle: createdTimestamp,
          state: 'completed',
        },
        {
          key: 'packed',
          title: 'Packed at the Farm',
          subtitle: 'Quality inspected and sealed',
          state: 'completed',
        },
        {
          key: 'transit',
          title: 'On the Way',
          subtitle: 'In transit',
          state: 'current',
        },
        {
          key: 'delivered',
          title: 'Delivered',
          subtitle:
            deliveryOption === 'express'
              ? 'Expected tomorrow'
              : 'Expected in 2–3 days',
          state: 'upcoming',
        },
      ],
    };

    set((state) => ({
      orders: [createdOrder, ...state.orders],
      latestOrderId: createdOrder.id,
      cartItems: [],
    }));

    return createdOrder;
  },

  publishListing: (input) => {
    const currentState = get();
    const listingSequence = currentState.userListings.length + 1;
    const productId = `user-listing-${Date.now()}-${listingSequence}`;
    const listingId = `seller-listing-${listingSequence}`;
    const chosenImages: AssetImageKey[] =
      input.imageKeys.length > 0 ? input.imageKeys : ['asset-layer-hens'];
    const leadImageKey: AssetImageKey = chosenImages[0] ?? 'asset-layer-hens';
    const batchSuffix = String(100 + listingSequence).padStart(3, '0');

    const newSellerListing: SellerListing = {
      id: listingId,
      productId,
      name: input.name.trim(),
      packLabel: input.packLabel.trim() || '1 unit',
      category: input.category,
      originTab: input.originTab,
      quantityAvailable: input.quantityAvailable,
      priceKobo: input.priceKobo,
      imageKeys: chosenImages,
      deliveryMode: input.deliveryMode,
      status: 'active',
      ordersWaiting: 1,
      createdAtLabel: 'Just now',
    };

    const newShopProduct: ShopProduct = {
      id: productId,
      name: newSellerListing.name,
      packLabel: newSellerListing.packLabel,
      category: input.category,
      priceKobo: input.priceKobo,
      sourceLabel: mapOriginTabToSource(input.originTab),
      stockCount: input.quantityAvailable,
      imageKey: leadImageKey,
      galleryImageKeys: chosenImages,
      seller: {
        id: 'seller-you',
        name: 'You (Agrochord Seller)',
        location: currentState.deliveryAddress.street,
        farmName: 'Your Agrochord Storefront',
        verifiedLabel: 'Verified Investor & Farmer Listing',
        rating: '5.0',
        activeProduceCount: listingSequence,
        phoneDisplay: '+234 800 247 6246',
        avatarImageKey: leadImageKey,
      },
      traceability: {
        harvestedLabel: 'today',
        packedLabel: 'today',
        batchId: `USR-2026-${batchSuffix}`,
      },
      isUserListing: true,
    };

    set((state) => ({
      userListings: [newSellerListing, ...state.userListings],
      products: [newShopProduct, ...state.products],
    }));

    return newSellerListing;
  },

  toggleListingStatus: (listingId) => {
    set((state) => {
      const targetListing = state.userListings.find(
        (entry) => entry.id === listingId,
      );
      if (!targetListing) {
        return state;
      }

      const nextStatus =
        targetListing.status === 'active' ? 'sold_out' : 'active';
      const nextStock =
        nextStatus === 'active'
          ? Math.max(1, targetListing.quantityAvailable)
          : 0;

      return {
        userListings: state.userListings.map((entry) =>
          entry.id === listingId ? { ...entry, status: nextStatus } : entry,
        ),
        products: state.products.map((product) =>
          product.id === targetListing.productId
            ? { ...product, stockCount: nextStock }
            : product,
        ),
      };
    });
  },
}));
