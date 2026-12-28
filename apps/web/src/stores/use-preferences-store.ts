import type { PortfolioTimeframe } from '@agrochord/types';
import { create } from 'zustand';
import { PORTFOLIO_TIMEFRAMES } from '~/utils/home-mappers';

export type WebThemeMode = 'light' | 'dark';

interface WebPreferencesState {
  themeMode: WebThemeMode;
  isBalanceHidden: boolean;
  selectedTimeframe: PortfolioTimeframe;
  joinBulkOrders: boolean;
  farmUpdatesEnabled: boolean;
  priceAlertsEnabled: boolean;
  paymentRemindersEnabled: boolean;
  toggleThemeMode: () => void;
  setThemeMode: (mode: WebThemeMode) => void;
  toggleBalanceVisibility: () => void;
  cycleTimeframe: () => void;
  toggleJoinBulkOrders: () => void;
  toggleFarmUpdates: () => void;
  togglePriceAlerts: () => void;
  togglePaymentReminders: () => void;
}

export const useWebPreferencesStore = create<WebPreferencesState>((set) => ({
  themeMode: 'light',
  isBalanceHidden: false,
  selectedTimeframe: '30D',
  joinBulkOrders: false,
  farmUpdatesEnabled: true,
  priceAlertsEnabled: true,
  paymentRemindersEnabled: true,
  toggleThemeMode: () =>
    set((state) => ({
      themeMode: state.themeMode === 'dark' ? 'light' : 'dark',
    })),
  setThemeMode: (mode) => set({ themeMode: mode }),
  toggleBalanceVisibility: () =>
    set((state) => ({
      isBalanceHidden: !state.isBalanceHidden,
    })),
  cycleTimeframe: () =>
    set((state) => {
      const currentIndex = PORTFOLIO_TIMEFRAMES.indexOf(state.selectedTimeframe);
      const nextIndex = (currentIndex + 1) % PORTFOLIO_TIMEFRAMES.length;
      return {
        selectedTimeframe: PORTFOLIO_TIMEFRAMES[nextIndex] ?? '30D',
      };
    }),
  toggleJoinBulkOrders: () =>
    set((state) => ({ joinBulkOrders: !state.joinBulkOrders })),
  toggleFarmUpdates: () =>
    set((state) => ({ farmUpdatesEnabled: !state.farmUpdatesEnabled })),
  togglePriceAlerts: () =>
    set((state) => ({ priceAlertsEnabled: !state.priceAlertsEnabled })),
  togglePaymentReminders: () =>
    set((state) => ({
      paymentRemindersEnabled: !state.paymentRemindersEnabled,
    })),
}));
