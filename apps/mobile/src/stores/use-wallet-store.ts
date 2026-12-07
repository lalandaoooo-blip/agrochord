import type {
  KoboAmount,
  WalletBankAccount,
  WalletTopUpMethod,
  WalletTransaction,
} from '@agrochord/types';
import { create } from 'zustand';
import {
  INITIAL_PENDING_FUNDS_KOBO,
  INITIAL_WALLET_BALANCE_KOBO,
  INITIAL_WALLET_TRANSACTIONS,
  SAVED_BANK_ACCOUNTS,
} from '@/data/wallet-seed';
import { formatShopNaira } from '@/utils/format-shop-price';

interface TopUpParams {
  amountKobo: KoboAmount;
  method: WalletTopUpMethod;
}

interface WithdrawParams {
  amountKobo: KoboAmount;
  bankAccountId: string;
}

interface WalletState {
  balanceKobo: KoboAmount;
  pendingFundsKobo: KoboAmount;
  transactions: WalletTransaction[];
  bankAccounts: WalletBankAccount[];
  selectedBankAccountId: string;
  debitWallet: (amountKobo: KoboAmount, note?: string) => boolean;
  creditWallet: (amountKobo: KoboAmount) => void;
  topUpWallet: (params: TopUpParams) => WalletTransaction | null;
  withdrawFromWallet: (params: WithdrawParams) => WalletTransaction | null;
  selectBankAccount: (bankAccountId: string) => void;
  addBankAccount: (account: WalletBankAccount) => void;
}

function formatMethodLabel(method: WalletTopUpMethod): string {
  if (method === 'debit_card') {
    return 'Debit card';
  }
  if (method === 'ussd') {
    return 'USSD transfer';
  }
  return 'Bank transfer';
}

function formatCurrentTimeLabel(): string {
  const nowDate = new Date();
  const timeText = nowDate.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `Today, ${timeText}`;
}

export const useWalletStore = create<WalletState>((set, get) => ({
  balanceKobo: INITIAL_WALLET_BALANCE_KOBO,
  pendingFundsKobo: INITIAL_PENDING_FUNDS_KOBO,
  transactions: [...INITIAL_WALLET_TRANSACTIONS],
  bankAccounts: [...SAVED_BANK_ACCOUNTS],
  selectedBankAccountId: SAVED_BANK_ACCOUNTS[0]?.id ?? 'bank-access',

  debitWallet: (amountKobo, note) => {
    const currentState = get();
    if (amountKobo <= 0 || currentState.balanceKobo < amountKobo) {
      return false;
    }

    const referenceNumber = 1950 + currentState.transactions.length;
    const referenceCode = `AGW-2026-00${referenceNumber}`;
    const orderTransaction: WalletTransaction = {
      id: `tx-${referenceNumber}-${Date.now()}`,
      referenceCode,
      title: note ?? 'Agrochord Shop order',
      relativeDateLabel: 'Just now',
      fullTimestampLabel: formatCurrentTimeLabel(),
      direction: 'debit',
      amountKobo,
      status: 'Successful',
      iconKind: 'shop_order',
      transactionTypeLabel: 'Shop payment',
      assetLabel: 'Farm Produce',
      breakdownRows: [
        { label: 'Order total', value: formatShopNaira(amountKobo) },
        { label: 'Wallet fee', value: '₦0' },
      ],
      finalAmountLabel: 'Amount debited',
      finalAmountKobo: amountKobo,
    };

    set({
      balanceKobo: currentState.balanceKobo - amountKobo,
      transactions: [orderTransaction, ...currentState.transactions],
    });
    return true;
  },

  creditWallet: (amountKobo) => {
    if (amountKobo <= 0) {
      return;
    }
    set((state) => ({ balanceKobo: state.balanceKobo + amountKobo }));
  },

  topUpWallet: ({ amountKobo, method }) => {
    if (amountKobo <= 0) {
      return null;
    }

    const currentState = get();
    const referenceNumber = 1950 + currentState.transactions.length;
    const referenceCode = `AGW-2026-00${referenceNumber}`;

    const createdTransaction: WalletTransaction = {
      id: `tx-topup-${referenceNumber}-${Date.now()}`,
      referenceCode,
      title: 'Top up',
      relativeDateLabel: 'Just now',
      fullTimestampLabel: formatCurrentTimeLabel(),
      direction: 'credit',
      amountKobo,
      status: 'Successful',
      iconKind: 'top_up',
      transactionTypeLabel: 'Wallet funding',
      breakdownRows: [
        { label: 'Payment method', value: formatMethodLabel(method) },
        { label: 'Funding amount', value: formatShopNaira(amountKobo) },
        { label: 'Fee', value: '₦0' },
      ],
      finalAmountLabel: 'Amount credited',
      finalAmountKobo: amountKobo,
    };

    set({
      balanceKobo: currentState.balanceKobo + amountKobo,
      transactions: [createdTransaction, ...currentState.transactions],
    });

    return createdTransaction;
  },

  withdrawFromWallet: ({ amountKobo, bankAccountId }) => {
    const currentState = get();
    if (amountKobo <= 0 || amountKobo > currentState.balanceKobo) {
      return null;
    }

    const destinationAccount =
      currentState.bankAccounts.find(
        (account) => account.id === bankAccountId,
      ) ?? currentState.bankAccounts[0];

    const referenceNumber = 1950 + currentState.transactions.length;
    const referenceCode = `AGW-2026-00${referenceNumber}`;

    const createdTransaction: WalletTransaction = {
      id: `tx-withdraw-${referenceNumber}-${Date.now()}`,
      referenceCode,
      title: `Withdrawal · ${destinationAccount?.bankName ?? 'Bank account'}`,
      relativeDateLabel: 'Just now',
      fullTimestampLabel: formatCurrentTimeLabel(),
      direction: 'debit',
      amountKobo,
      status: 'Pending',
      iconKind: 'withdrawal',
      transactionTypeLabel: 'Bank withdrawal',
      breakdownRows: [
        {
          label: 'Destination bank',
          value: destinationAccount?.bankName ?? 'Access Bank',
        },
        {
          label: 'Account',
          value: destinationAccount?.maskedAccountNumber ?? '012•••7890',
        },
        { label: 'Withdrawal fee', value: '₦0' },
      ],
      finalAmountLabel: 'Amount to receive',
      finalAmountKobo: amountKobo,
    };

    set({
      balanceKobo: currentState.balanceKobo - amountKobo,
      pendingFundsKobo: currentState.pendingFundsKobo + amountKobo,
      transactions: [createdTransaction, ...currentState.transactions],
    });

    return createdTransaction;
  },

  selectBankAccount: (bankAccountId) => {
    set({ selectedBankAccountId: bankAccountId });
  },

  addBankAccount: (account) => {
    set((state) => ({
      bankAccounts: [...state.bankAccounts, account],
      selectedBankAccountId: account.id,
    }));
  },
}));
