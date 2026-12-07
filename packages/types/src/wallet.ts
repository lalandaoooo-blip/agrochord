import type { KoboAmount } from './money';

export type ActivityIconKind =
  | 'maize'
  | 'egg'
  | 'breeding_bonus'
  | 'land_crop'
  | 'top_up'
  | 'withdrawal'
  | 'shop_order'
  | 'capital_protection';

export type WalletTransactionDirection = 'credit' | 'debit';

export type WalletTransactionStatus = 'Successful' | 'Pending' | 'Failed';

export type WalletTransactionFilter = 'All' | 'Credits' | 'Debits';

export type WalletTopUpMethod = 'bank_transfer' | 'debit_card' | 'ussd';

export interface WalletBankAccount {
  id: string;
  bankName: string;
  maskedAccountNumber: string;
  accountHolderName: string;
  shortCode: string;
  accentColor: string;
}

export interface WalletTransactionBreakdownRow {
  label: string;
  value: string;
  tone?: 'default' | 'error' | 'success';
}

export interface WalletTransaction {
  id: string;
  referenceCode: string;
  title: string;
  relativeDateLabel: string;
  fullTimestampLabel: string;
  direction: WalletTransactionDirection;
  amountKobo: KoboAmount;
  status: WalletTransactionStatus;
  iconKind: ActivityIconKind;
  transactionTypeLabel: string;
  assetLabel?: string;
  breakdownRows: WalletTransactionBreakdownRow[];
  finalAmountLabel: string;
  finalAmountKobo: KoboAmount;
}
