import type { WalletBankAccount, WalletTransaction } from '@agrochord/types';

export const INITIAL_WALLET_BALANCE_KOBO = 8_640_000;
export const INITIAL_PENDING_FUNDS_KOBO = 1_260_000;

export const WALLET_VIRTUAL_ACCOUNT = {
  accountName: 'Agrochord Payments',
  bankName: 'Wema Bank',
  accountNumber: '0123456789',
} as const;

export const SAVED_BANK_ACCOUNTS: readonly WalletBankAccount[] = [
  {
    id: 'bank-access',
    bankName: 'Access Bank',
    maskedAccountNumber: '012•••7890',
    accountHolderName: 'CHINEDU OKAFOR',
    shortCode: 'ACC',
    accentColor: '#1E40AF',
  },
  {
    id: 'bank-gtb',
    bankName: 'Guaranty Trust Bank',
    maskedAccountNumber: '024•••3318',
    accountHolderName: 'CHINEDU OKAFOR',
    shortCode: 'GTB',
    accentColor: '#C2410C',
  },
  {
    id: 'bank-wema',
    bankName: 'Wema Bank',
    maskedAccountNumber: '012•••6789',
    accountHolderName: 'CHINEDU OKAFOR',
    shortCode: 'WEM',
    accentColor: '#6D28D9',
  },
];

export const INITIAL_WALLET_TRANSACTIONS: readonly WalletTransaction[] = [
  {
    id: 'tx-maize-sale',
    referenceCode: 'AGW-2026-001944',
    title: 'Maize sale',
    relativeDateLabel: 'Today',
    fullTimestampLabel: 'Today, 10:42 AM',
    direction: 'credit',
    amountKobo: 1_944_000,
    status: 'Successful',
    iconKind: 'maize',
    transactionTypeLabel: 'Sale credit',
    assetLabel: 'Maize',
    breakdownRows: [
      { label: 'Gross sale value', value: '₦21,600' },
      { label: 'Market fee (10%)', value: '-₦2,160', tone: 'error' },
    ],
    finalAmountLabel: 'Amount credited',
    finalAmountKobo: 1_944_000,
  },
  {
    id: 'tx-egg-sale',
    referenceCode: 'AGW-2026-001939',
    title: 'Egg sale',
    relativeDateLabel: 'Yesterday',
    fullTimestampLabel: 'Yesterday, 3:18 PM',
    direction: 'credit',
    amountKobo: 3_850_000,
    status: 'Successful',
    iconKind: 'egg',
    transactionTypeLabel: 'Egg yield credit',
    assetLabel: 'Layer Hens',
    breakdownRows: [
      { label: 'Gross sale value', value: '₦40,526' },
      { label: 'Platform fee (5%)', value: '-₦2,026', tone: 'error' },
    ],
    finalAmountLabel: 'Amount credited',
    finalAmountKobo: 3_850_000,
  },
  {
    id: 'tx-breeding-bonus',
    referenceCode: 'AGW-2026-001928',
    title: 'Breeding Bonus Credit',
    relativeDateLabel: '2 days ago',
    fullTimestampLabel: '12 Jun, 11:05 AM',
    direction: 'credit',
    amountKobo: 1_260_000,
    status: 'Pending',
    iconKind: 'breeding_bonus',
    transactionTypeLabel: 'Breeding payout',
    assetLabel: 'Cattle Herd',
    breakdownRows: [
      { label: 'Offspring bonus', value: '₦12,600' },
      { label: 'Processing fee', value: '₦0' },
    ],
    finalAmountLabel: 'Amount credited',
    finalAmountKobo: 1_260_000,
  },
  {
    id: 'tx-cassava-plot',
    referenceCode: 'AGW-2026-001911',
    title: 'Cassava, 1 hectare',
    relativeDateLabel: '4 days ago',
    fullTimestampLabel: '10 Jun, 9:20 AM',
    direction: 'debit',
    amountKobo: 500_000,
    status: 'Successful',
    iconKind: 'land_crop',
    transactionTypeLabel: 'Crop purchase',
    assetLabel: 'Cassava',
    breakdownRows: [
      { label: 'Unit purchase', value: '₦5,000' },
      { label: 'Insurance & care', value: 'Included', tone: 'success' },
    ],
    finalAmountLabel: 'Amount debited',
    finalAmountKobo: 500_000,
  },
  {
    id: 'tx-top-up-initial',
    referenceCode: 'AGW-2026-001890',
    title: 'Top up',
    relativeDateLabel: '1 week ago',
    fullTimestampLabel: '7 Jun, 2:14 PM',
    direction: 'credit',
    amountKobo: 5_000_000,
    status: 'Failed',
    iconKind: 'top_up',
    transactionTypeLabel: 'Wallet funding',
    breakdownRows: [
      { label: 'Funding method', value: 'Bank transfer' },
      { label: 'Fee', value: '₦0' },
    ],
    finalAmountLabel: 'Amount requested',
    finalAmountKobo: 5_000_000,
  },
];
