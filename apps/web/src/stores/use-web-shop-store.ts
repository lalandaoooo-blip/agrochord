import type { ShopCartItem, ShopDeliveryAddress } from '@agrochord/types';
import { create } from 'zustand';

const STORAGE_KEY = 'agrochord_web_shop_state_v1';

interface PersistedShopState {
  cartItems: ShopCartItem[];
  deliveryAddress: ShopDeliveryAddress;
}

function readPersistedShopState(): PersistedShopState | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<PersistedShopState>;
    return {
      cartItems: Array.isArray(parsed.cartItems) ? parsed.cartItems : [],
      deliveryAddress:
        parsed.deliveryAddress &&
        typeof parsed.deliveryAddress.street === 'string' &&
        typeof parsed.deliveryAddress.region === 'string'
          ? parsed.deliveryAddress
          : { street: '12 Farm Road, Enugu', region: 'Enugu State, Nigeria' },
    };
  } catch {
    return null;
  }
}

function persistShopState(state: PersistedShopState): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    return;
  }
}

interface WebShopStoreState {
  cartItems: ShopCartItem[];
  deliveryAddress: ShopDeliveryAddress;
  hasHydrated: boolean;
  hydrateFromStorage: () => void;
  addToCart: (productId: string, quantity?: number, maxStock?: number) => void;
  updateCartQuantity: (
    productId: string,
    nextQuantity: number,
    maxStock?: number,
  ) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  setDeliveryAddress: (address: ShopDeliveryAddress) => void;
}

const DEFAULT_DELIVERY_ADDRESS: ShopDeliveryAddress = {
  street: '12 Farm Road, Enugu',
  region: 'Enugu State, Nigeria',
};

export const useWebShopStore = create<WebShopStoreState>((set, get) => ({
  cartItems: [],
  deliveryAddress: DEFAULT_DELIVERY_ADDRESS,
  hasHydrated: false,

  hydrateFromStorage: () => {
    if (get().hasHydrated) {
      return;
    }
    const stored = readPersistedShopState();
    if (stored) {
      set({
        cartItems: stored.cartItems,
        deliveryAddress: stored.deliveryAddress,
        hasHydrated: true,
      });
      return;
    }
    set({ hasHydrated: true });
  },

  addToCart: (productId, quantity = 1, maxStock = 99) => {
    if (quantity <= 0) {
      return;
    }
    set((state) => {
      const existing = state.cartItems.find(
        (entry) => entry.productId === productId,
      );
      const nextCartItems = existing
        ? state.cartItems.map((entry) =>
            entry.productId === productId
              ? {
                  ...entry,
                  quantity: Math.min(maxStock, entry.quantity + quantity),
                }
              : entry,
          )
        : [
            ...state.cartItems,
            { productId, quantity: Math.min(maxStock, quantity) },
          ];
      persistShopState({
        cartItems: nextCartItems,
        deliveryAddress: state.deliveryAddress,
      });
      return { cartItems: nextCartItems };
    });
  },

  updateCartQuantity: (productId, nextQuantity, maxStock = 99) => {
    if (nextQuantity <= 0) {
      get().removeFromCart(productId);
      return;
    }
    set((state) => {
      const nextCartItems = state.cartItems.map((entry) =>
        entry.productId === productId
          ? { ...entry, quantity: Math.min(maxStock, nextQuantity) }
          : entry,
      );
      persistShopState({
        cartItems: nextCartItems,
        deliveryAddress: state.deliveryAddress,
      });
      return { cartItems: nextCartItems };
    });
  },

  removeFromCart: (productId) => {
    set((state) => {
      const nextCartItems = state.cartItems.filter(
        (entry) => entry.productId !== productId,
      );
      persistShopState({
        cartItems: nextCartItems,
        deliveryAddress: state.deliveryAddress,
      });
      return { cartItems: nextCartItems };
    });
  },

  clearCart: () => {
    set((state) => {
      persistShopState({
        cartItems: [],
        deliveryAddress: state.deliveryAddress,
      });
      return { cartItems: [] };
    });
  },

  setDeliveryAddress: (address) => {
    set((state) => {
      persistShopState({
        cartItems: state.cartItems,
        deliveryAddress: address,
      });
      return { deliveryAddress: address };
    });
  },
}));
