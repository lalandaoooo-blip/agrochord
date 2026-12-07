import type { AppNotificationItem } from '@agrochord/types';
import { create } from 'zustand';

const INITIAL_NOTIFICATIONS: readonly AppNotificationItem[] = [
  {
    id: 'notif-price-cattle',
    category: 'alerts',
    iconType: 'price_alert',
    title: 'Price Alert',
    message: 'Premium Cattle is now above your target price.',
    detailBody:
      'Premium Cattle moved above your target alert threshold of ₦440,000 today. You can inspect live market pricing, price audit sources, or place a buy or sell order directly from the asset page.',
    relativeTimeLabel: '2h ago',
    fullTimestampLabel: 'Today, 10:15 AM',
    metadataRows: [
      { label: 'Asset', value: 'Premium Cattle' },
      { label: 'Target price', value: '₦440,000' },
      { label: 'Current price', value: '₦452,000 (+4.8%)' },
      { label: 'Alert type', value: 'Above target' },
    ],
    ctaLabel: 'View Premium Cattle',
    isRead: false,
    targetRoute: 'cattle_asset',
  },
  {
    id: 'notif-farm-hens',
    category: 'farm',
    iconType: 'farm_update',
    title: 'Farm Update',
    message: 'Your layer hens will mature in 14 days.',
    detailBody:
      'Your Enugu Farm A layer hen batch is on track for full maturity in 14 days. Weekly egg production remains healthy, and you can choose to collect egg proceeds, sell at market price, or join bulk orders when ready.',
    relativeTimeLabel: '4h ago',
    fullTimestampLabel: 'Today, 8:20 AM',
    metadataRows: [
      { label: 'Holding', value: 'Layer Hens' },
      { label: 'Farm location', value: 'Enugu Farm A' },
      { label: 'Estimated maturity', value: 'In 14 days' },
      { label: 'Status', value: 'On schedule' },
    ],
    ctaLabel: 'View Layer Hens',
    isRead: false,
    targetRoute: 'layer_holding',
  },
  {
    id: 'notif-capital-protection',
    category: 'alerts',
    iconType: 'capital_protection',
    title: 'Capital Protection',
    message: 'Your capital is protected under our insurance policy.',
    detailBody:
      'Your active insured livestock and crop purchases remain covered by Agrochord partner insurance and the reserve fund. Eligibility and any reimbursement depend on applicable product terms and verified loss events.',
    relativeTimeLabel: '1d ago',
    fullTimestampLabel: 'Yesterday, 4:05 PM',
    metadataRows: [
      { label: 'Coverage status', value: 'Active' },
      { label: 'Protected holdings', value: '3 active holdings' },
      { label: 'Policy reference', value: 'AGC-INS-2026-081' },
    ],
    ctaLabel: 'Open Wallet',
    isRead: false,
    targetRoute: 'wallet',
  },
  {
    id: 'notif-sale-maize',
    category: 'farm',
    iconType: 'sale_update',
    title: 'Sale Update',
    message: 'Maize sold for ₦18,500 per bag.',
    detailBody:
      'Your maize harvest batch settled on the Agrochord market at ₦18,500 per bag. Net proceeds after the standard market fee have been credited straight into your Naira wallet.',
    relativeTimeLabel: '1d ago',
    fullTimestampLabel: 'Yesterday, 11:30 AM',
    metadataRows: [
      { label: 'Asset', value: 'Maize' },
      { label: 'Settlement price', value: '₦18,500 / bag' },
      { label: 'Destination', value: 'Agrochord Wallet' },
      { label: 'Status', value: 'Credited' },
    ],
    ctaLabel: 'View Wallet Activity',
    isRead: true,
    targetRoute: 'wallet',
  },
  {
    id: 'notif-plot-payment',
    category: 'farm',
    iconType: 'plot_payment',
    title: 'Plot Payment',
    message: 'Your land subscription payment is due soon.',
    detailBody:
      'Your Standard Plot (400 sqm · 10 land units) renews in 5 days. Keeping your land subscription active ensures uninterrupted growth tracking and harvest scheduling for all crops on your plot.',
    relativeTimeLabel: '2d ago',
    fullTimestampLabel: '2 days ago, 9:00 AM',
    metadataRows: [
      { label: 'Plot plan', value: 'Standard · 400 sqm' },
      { label: 'Monthly fee', value: '₦9,000' },
      { label: 'Capacity used', value: '6 of 10 land units' },
      { label: 'Grace period', value: '60 days if missed' },
    ],
    ctaLabel: 'Manage Land Plot',
    isRead: true,
    targetRoute: 'land_manage',
  },
];

interface NotificationsState {
  notifications: readonly AppNotificationItem[];
  markAsRead: (notificationId: string) => void;
  markAllAsRead: () => void;
}

export const useNotificationsStore = create<NotificationsState>((set) => ({
  notifications: INITIAL_NOTIFICATIONS,

  markAsRead: (notificationId) =>
    set((state) => ({
      notifications: state.notifications.map((entry) =>
        entry.id === notificationId ? { ...entry, isRead: true } : entry,
      ),
    })),

  markAllAsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((entry) => ({
        ...entry,
        isRead: true,
      })),
    })),
}));
