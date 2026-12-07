import type {
  FarmerVerificationDraft,
  SecurityDevice,
  UserProfileInfo,
  VerificationStatus,
} from '@agrochord/types';
import { create } from 'zustand';
import {
  DEFAULT_FARMER_VERIFICATION_DRAFT,
  INITIAL_SECURITY_DEVICES,
} from '@/data/settings-data';

interface SettingsState {
  joinBulkOrders: boolean;
  priceAlertsEnabled: boolean;
  farmUpdatesEnabled: boolean;
  plotPaymentRemindersEnabled: boolean;
  generalUpdatesEnabled: boolean;
  capitalProtectionAlertsEnabled: boolean;
  biometricsEnabled: boolean;
  userProfile: UserProfileInfo;
  hasTransactionPin: boolean;
  lastSecurityUpdateLabel: string;
  accountVerificationStatus: VerificationStatus;
  farmerVerificationStatus: VerificationStatus;
  farmerVerificationDraft: FarmerVerificationDraft;
  activeDevices: readonly SecurityDevice[];
  activeLandPlanId: 'land-starter' | 'land-standard' | 'land-large';
  toggleJoinBulkOrders: () => void;
  setJoinBulkOrders: (enabled: boolean) => void;
  togglePriceAlertsEnabled: () => void;
  toggleFarmUpdatesEnabled: () => void;
  togglePlotPaymentRemindersEnabled: () => void;
  toggleGeneralUpdatesEnabled: () => void;
  toggleCapitalProtectionAlertsEnabled: () => void;
  toggleBiometricsEnabled: () => void;
  updateUserProfile: (patch: Partial<UserProfileInfo>) => void;
  submitAccountVerification: () => void;
  updateFarmerVerificationDraft: (
    patch: Partial<FarmerVerificationDraft>,
  ) => void;
  submitFarmerVerification: () => void;
  revokeDevice: (deviceId: string) => void;
  recordSecurityUpdate: (label: string) => void;
  setActiveLandPlanId: (
    planId: 'land-starter' | 'land-standard' | 'land-large',
  ) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  joinBulkOrders: true,
  priceAlertsEnabled: true,
  farmUpdatesEnabled: true,
  plotPaymentRemindersEnabled: true,
  generalUpdatesEnabled: true,
  capitalProtectionAlertsEnabled: true,
  biometricsEnabled: true,
  userProfile: {
    fullName: 'Chinedu Okafor',
    email: 'chinedu.okafor@agrochord.com',
    phoneNumber: '+234 803 456 7890',
    memberId: 'AGC-2026-0412',
    locationLabel: 'Enugu, NG',
    avatarTint: '#D2E2C7',
  },
  hasTransactionPin: true,
  lastSecurityUpdateLabel: 'No recent changes',
  accountVerificationStatus: 'unverified',
  farmerVerificationStatus: 'unverified',
  farmerVerificationDraft: DEFAULT_FARMER_VERIFICATION_DRAFT,
  activeDevices: INITIAL_SECURITY_DEVICES,
  activeLandPlanId: 'land-standard',
  toggleJoinBulkOrders: () =>
    set((state) => ({ joinBulkOrders: !state.joinBulkOrders })),
  setJoinBulkOrders: (enabled) => set({ joinBulkOrders: enabled }),
  togglePriceAlertsEnabled: () =>
    set((state) => ({ priceAlertsEnabled: !state.priceAlertsEnabled })),
  toggleFarmUpdatesEnabled: () =>
    set((state) => ({ farmUpdatesEnabled: !state.farmUpdatesEnabled })),
  togglePlotPaymentRemindersEnabled: () =>
    set((state) => ({
      plotPaymentRemindersEnabled: !state.plotPaymentRemindersEnabled,
    })),
  toggleGeneralUpdatesEnabled: () =>
    set((state) => ({
      generalUpdatesEnabled: !state.generalUpdatesEnabled,
    })),
  toggleCapitalProtectionAlertsEnabled: () =>
    set((state) => ({
      capitalProtectionAlertsEnabled: !state.capitalProtectionAlertsEnabled,
    })),
  toggleBiometricsEnabled: () =>
    set((state) => ({ biometricsEnabled: !state.biometricsEnabled })),
  updateUserProfile: (patch) =>
    set((state) => ({
      userProfile: {
        ...state.userProfile,
        ...patch,
      },
    })),
  submitAccountVerification: () =>
    set({ accountVerificationStatus: 'pending' }),
  updateFarmerVerificationDraft: (patch) =>
    set((state) => ({
      farmerVerificationDraft: {
        ...state.farmerVerificationDraft,
        ...patch,
      },
    })),
  submitFarmerVerification: () =>
    set({ farmerVerificationStatus: 'pending' }),
  revokeDevice: (deviceId) =>
    set((state) => ({
      activeDevices: state.activeDevices.filter(
        (device) => device.isCurrentDevice || device.id !== deviceId,
      ),
    })),
  recordSecurityUpdate: (label) =>
    set({
      hasTransactionPin: true,
      lastSecurityUpdateLabel: label,
    }),
  setActiveLandPlanId: (planId) => set({ activeLandPlanId: planId }),
}));
