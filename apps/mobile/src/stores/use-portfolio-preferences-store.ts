import type { PortfolioTimeframe } from '@agrochord/types';
import { create } from 'zustand';

const TIMEFRAME_ORDER: readonly PortfolioTimeframe[] = [
  '7D',
  '30D',
  '90D',
  '1Y',
];

interface PortfolioPreferencesState {
  isBalanceHidden: boolean;
  selectedTimeframe: PortfolioTimeframe;
  toggleBalanceVisibility: () => void;
  cycleTimeframe: () => void;
}

export const usePortfolioPreferencesStore = create<PortfolioPreferencesState>(
  (set) => ({
    isBalanceHidden: false,
    selectedTimeframe: '30D',
    toggleBalanceVisibility: () =>
      set((state) => ({ isBalanceHidden: !state.isBalanceHidden })),
    cycleTimeframe: () =>
      set((state) => {
        const currentIndex = TIMEFRAME_ORDER.indexOf(state.selectedTimeframe);
        const nextIndex = (currentIndex + 1) % TIMEFRAME_ORDER.length;
        return { selectedTimeframe: TIMEFRAME_ORDER[nextIndex] ?? '30D' };
      }),
  }),
);
