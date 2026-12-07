export type VerificationStatus = 'unverified' | 'pending' | 'verified';

export type FarmerVerificationStep = 1 | 2 | 3 | 4;

export interface FarmerVerificationDraft {
  fullName: string;
  phoneNumber: string;
  idNumber: string;
  stateName: string;
  townOrVillage: string;
  farmSize: string;
  selectedCrops: readonly string[];
  farmPhotoIds: readonly string[];
}

export interface SecurityDevice {
  id: string;
  deviceName: string;
  locationLabel: string;
  lastActiveLabel: string;
  isCurrentDevice: boolean;
}

export interface SettingsFaqItem {
  id: string;
  question: string;
  answer: string;
}

export type SupportIssueCategory =
  | 'Wallet & Payouts'
  | 'Investments & Maturity'
  | 'Bulk Orders'
  | 'Shop & Delivery'
  | 'Account & Security';
