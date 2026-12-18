import type { NigerianBankOption } from '@agrochord/types';

export const NIGERIAN_BANKS: readonly NigerianBankOption[] = [
  {
    bankCode: '044',
    bankName: 'Access Bank',
    shortCode: 'ACC',
    accentColor: '#1E40AF',
  },
  {
    bankCode: '058',
    bankName: 'Guaranty Trust Bank',
    shortCode: 'GTB',
    accentColor: '#C2410C',
  },
  {
    bankCode: '035',
    bankName: 'Wema Bank',
    shortCode: 'WEM',
    accentColor: '#6D28D9',
  },
  {
    bankCode: '057',
    bankName: 'Zenith Bank',
    shortCode: 'ZEN',
    accentColor: '#DC2626',
  },
  {
    bankCode: '011',
    bankName: 'First Bank of Nigeria',
    shortCode: 'FBN',
    accentColor: '#0F3B26',
  },
  {
    bankCode: '033',
    bankName: 'United Bank for Africa',
    shortCode: 'UBA',
    accentColor: '#B91C1C',
  },
  {
    bankCode: '070',
    bankName: 'Fidelity Bank',
    shortCode: 'FID',
    accentColor: '#1D4ED8',
  },
  {
    bankCode: '214',
    bankName: 'First City Monument Bank',
    shortCode: 'FCM',
    accentColor: '#7C2D12',
  },
  {
    bankCode: '032',
    bankName: 'Union Bank of Nigeria',
    shortCode: 'UBN',
    accentColor: '#0369A1',
  },
  {
    bankCode: '232',
    bankName: 'Sterling Bank',
    shortCode: 'STR',
    accentColor: '#991B1B',
  },
  {
    bankCode: '50211',
    bankName: 'Kuda Bank',
    shortCode: 'KUD',
    accentColor: '#4C1D95',
  },
  {
    bankCode: '999992',
    bankName: 'OPay Digital Services',
    shortCode: 'OPY',
    accentColor: '#15803D',
  },
  {
    bankCode: '999991',
    bankName: 'PalmPay',
    shortCode: 'PLM',
    accentColor: '#5B21B6',
  },
  {
    bankCode: '50515',
    bankName: 'Moniepoint MFB',
    shortCode: 'MNP',
    accentColor: '#1E3A8A',
  },
];

export function findBankByCode(
  bankCode: string,
): NigerianBankOption | undefined {
  return NIGERIAN_BANKS.find((bank) => bank.bankCode === bankCode.trim());
}
