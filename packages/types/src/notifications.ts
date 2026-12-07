export type NotificationFilterTab = 'all' | 'alerts' | 'farm';

export type NotificationCategory = 'alerts' | 'farm';

export type NotificationIconType =
  | 'price_alert'
  | 'farm_update'
  | 'capital_protection'
  | 'sale_update'
  | 'plot_payment';

export interface NotificationDetailRow {
  readonly label: string;
  readonly value: string;
}

export interface AppNotificationItem {
  id: string;
  category: NotificationCategory;
  iconType: NotificationIconType;
  title: string;
  message: string;
  detailBody: string;
  relativeTimeLabel: string;
  fullTimestampLabel: string;
  metadataRows: readonly NotificationDetailRow[];
  ctaLabel: string;
  isRead: boolean;
  targetRoute: 'cattle_asset' | 'layer_holding' | 'wallet' | 'land_manage';
}

export interface UserProfileInfo {
  fullName: string;
  email: string;
  phoneNumber: string;
  memberId: string;
  locationLabel: string;
  avatarTint: string;
}
