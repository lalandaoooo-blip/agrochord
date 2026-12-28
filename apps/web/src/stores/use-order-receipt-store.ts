import type { OrderReceipt } from '@agrochord/types';
import { create } from 'zustand';

interface OrderReceiptState {
  latestReceipt: OrderReceipt | null;
  setLatestReceipt: (receipt: OrderReceipt) => void;
  clearReceipt: () => void;
}

export const useOrderReceiptStore = create<OrderReceiptState>((set) => ({
  latestReceipt: null,
  setLatestReceipt: (receipt) => set({ latestReceipt: receipt }),
  clearReceipt: () => set({ latestReceipt: null }),
}));
