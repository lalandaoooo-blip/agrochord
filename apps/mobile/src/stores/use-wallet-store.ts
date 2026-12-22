import type {
  KoboAmount,
  WalletBankAccount,
  WalletTransaction,
} from '@agrochord/types';
import { create } from 'zustand';
import { agrochordApiClient } from '@/services/api-client';
import {
  mapSavedBankToUi,
  mapWalletLedgerTxToUi,
} from '@/utils/api-mappers';

interface WalletState {
  balanceKobo: KoboAmount;
  pendingFundsKobo: KoboAmount;
  transactions: WalletTransaction[];
  bankAccounts: WalletBankAccount[];
  selectedBankAccountId: string;
  isLoading: boolean;
  hasLoaded: boolean;
  errorMessage: string | null;
  refreshWallet: () => Promise<void>;
  refreshTransactions: () => Promise<void>;
  refreshBankAccounts: () => Promise<void>;
  syncAll: () => Promise<void>;
  selectBankAccount: (bankAccountId: string) => void;
  addBankAccount: (params: {
    bankCode: string;
    accountNumber: string;
    accountHolderName: string;
  }) => Promise<void>;
  setBalanceFromServer: (availableBalanceKobo: KoboAmount) => void;
  reset: () => void;
}

export const useWalletStore = create<WalletState>((set, get) => ({
  balanceKobo: 0,
  pendingFundsKobo: 0,
  transactions: [],
  bankAccounts: [],
  selectedBankAccountId: '',
  isLoading: false,
  hasLoaded: false,
  errorMessage: null,

  refreshWallet: async () => {
    try {
      const summary = await agrochordApiClient.getWalletSummary();
      set({
        balanceKobo: summary.availableBalanceKobo,
        pendingFundsKobo: summary.lockedBalanceKobo,
        hasLoaded: true,
        errorMessage: null,
      });
    } catch (error) {
      set({
        errorMessage:
          error instanceof Error ? error.message : 'Unable to load wallet',
      });
    }
  },

  refreshTransactions: async () => {
    try {
      const response = await agrochordApiClient.getWalletTransactions({
        page: 1,
        limit: 50,
      });
      set({
        transactions: response.items.map(mapWalletLedgerTxToUi),
        errorMessage: null,
      });
    } catch (error) {
      set({
        errorMessage:
          error instanceof Error
            ? error.message
            : 'Unable to load wallet transactions',
      });
    }
  },

  refreshBankAccounts: async () => {
    try {
      const accounts = await agrochordApiClient.getBankAccounts();
      const mapped = accounts.map(mapSavedBankToUi);
      const currentSelected = get().selectedBankAccountId;
      const defaultAccount =
        accounts.find((account) => account.isDefault) ?? accounts[0];
      set({
        bankAccounts: mapped,
        selectedBankAccountId:
          mapped.some((account) => account.id === currentSelected)
            ? currentSelected
            : (defaultAccount?.id ?? ''),
        errorMessage: null,
      });
    } catch {
      // Bank accounts remain empty if request fails
    }
  },

  addBankAccount: async (params) => {
    const created = await agrochordApiClient.createBankAccount({
      bankCode: params.bankCode,
      accountNumber: params.accountNumber,
      accountHolderName: params.accountHolderName,
    });
    const mappedCreated = mapSavedBankToUi(created);
    set((state) => ({
      bankAccounts: [mappedCreated, ...state.bankAccounts],
      selectedBankAccountId: mappedCreated.id,
    }));
  },

  syncAll: async () => {
    set({ isLoading: true });
    await Promise.all([
      get().refreshWallet(),
      get().refreshTransactions(),
      get().refreshBankAccounts(),
    ]);
    set({ isLoading: false, hasLoaded: true });
  },

  selectBankAccount: (bankAccountId) => {
    set({ selectedBankAccountId: bankAccountId });
  },

  setBalanceFromServer: (availableBalanceKobo) => {
    set({ balanceKobo: availableBalanceKobo });
  },

  reset: () => {
    set({
      balanceKobo: 0,
      pendingFundsKobo: 0,
      transactions: [],
      bankAccounts: [],
      selectedBankAccountId: '',
      isLoading: false,
      hasLoaded: false,
      errorMessage: null,
    });
  },
}));
