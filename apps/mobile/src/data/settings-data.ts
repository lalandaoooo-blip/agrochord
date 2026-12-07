import type {
  FarmerVerificationDraft,
  SecurityDevice,
  SettingsFaqItem,
  SupportIssueCategory,
} from '@agrochord/types';

export const INITIAL_SECURITY_DEVICES: readonly SecurityDevice[] = [
  {
    id: 'device-current-iphone',
    deviceName: 'iPhone 15 Pro',
    locationLabel: 'Lagos, NG',
    lastActiveLabel: 'Current device',
    isCurrentDevice: true,
  },
  {
    id: 'device-macbook-web',
    deviceName: 'MacBook Air (Web)',
    locationLabel: 'Lagos, NG',
    lastActiveLabel: 'Active 2 days ago',
    isCurrentDevice: false,
  },
];

export const SETTINGS_FAQ_ITEMS: readonly SettingsFaqItem[] = [
  {
    id: 'faq-bulk-orders',
    question: 'How does joining bulk orders work?',
    answer:
      'When enabled, verified business buyers can purchase your ready agricultural assets automatically, oldest first. You pay a lower 8% selling fee instead of the standard 10% market fee.',
  },
  {
    id: 'faq-withdrawals',
    question: 'How long do wallet withdrawals take?',
    answer:
      'Withdrawals to verified Nigerian bank accounts typically settle within minutes, with some interbank transfers taking up to 24 hours. Any applicable fee is shown before you confirm.',
  },
  {
    id: 'faq-capital-protection',
    question: 'How is my capital protected?',
    answer:
      'Every eligible livestock, crop, and plantation purchase is backed by insurance and the Agrochord reserve fund. Reimbursement depends on product terms and verified loss events.',
  },
  {
    id: 'faq-verified-farmer',
    question: 'What does becoming a Verified Farmer unlock?',
    answer:
      'Once our team approves your details, farm location, and photos, you can list your produce in the Agrochord Shop, answer community questions, and display a Verified Farmer badge.',
  },
  {
    id: 'faq-maturity-exit',
    question: 'Can I exit an asset before maturity?',
    answer:
      'Yes. You can resell growing holdings early to other investors on the market or choose bulk matching once an asset is ready. Applicable exit or market fees are shown upfront before confirming.',
  },
];

export const FARMER_CROP_OPTIONS: readonly string[] = [
  'Maize',
  'Cassava',
  'Layer Eggs',
  'Cattle',
  'Goats',
  'Plantain',
  'Catfish',
  'Honey',
];

export const FARMER_SAMPLE_PHOTOS: readonly { id: string; label: string }[] = [
  { id: 'photo-farmland', label: 'Farmland overview photo' },
  { id: 'photo-produce', label: 'Crops or livestock photo' },
  { id: 'photo-gov-id', label: 'Government ID front' },
  { id: 'photo-address', label: 'Farm land document' },
];

export const SUPPORT_ISSUE_CATEGORIES: readonly SupportIssueCategory[] = [
  'Wallet & Payouts',
  'Investments & Maturity',
  'Bulk Orders',
  'Shop & Delivery',
  'Account & Security',
];

export const DEFAULT_FARMER_VERIFICATION_DRAFT: FarmerVerificationDraft = {
  fullName: 'Chinedu Okafor',
  phoneNumber: '+234 803 456 7890',
  idNumber: '',
  stateName: '',
  townOrVillage: '',
  farmSize: '',
  selectedCrops: ['Maize'],
  farmPhotoIds: [],
};
