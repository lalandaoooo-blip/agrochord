import type { ActivityIconKind } from './wallet';

export type ProductIconKind =
  | 'cattle'
  | 'goat'
  | 'pig'
  | 'poultry'
  | 'egg'
  | 'fish'
  | 'shrimp'
  | 'honey_bee'
  | 'snail'
  | 'rabbit'
  | 'camel'
  | 'maize'
  | 'grain'
  | 'legume'
  | 'tuber'
  | 'vegetable'
  | 'fruit'
  | 'palm_tree'
  | 'tree_nut'
  | 'leaf_crop'
  | 'land_plot';

export type NotificationBadgeIconKind = 'price_alert' | 'farm_update';

export type AgrochordIconKind =
  | ProductIconKind
  | ActivityIconKind
  | NotificationBadgeIconKind;
