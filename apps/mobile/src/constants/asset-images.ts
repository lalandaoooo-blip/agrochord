import type { ImageRequireSource } from 'react-native';

export type AssetImageKey =
  | 'hub-sprout'
  | 'agrochord-logo'
  | 'featured-cattle'
  | 'holding-cattle-herd'
  | 'asset-layer-hens'
  | 'asset-maize'
  | 'asset-farmland'
  | 'asset-fish-farming'
  | 'hub-my-farm'
  | 'hub-tuesday-live'
  | 'hub-wallet'
  | 'hub-live-feed'
  | 'hub-breeding'
  | 'hub-price-alerts';

export const ASSET_IMAGES: Record<AssetImageKey, ImageRequireSource> = {
  'hub-sprout': require('../../assets/images/hub-sprout.jpg'),
  'agrochord-logo': require('../../assets/images/agrochord-logo.jpg'),
  'featured-cattle': require('../../assets/images/featured-cattle.jpg'),
  'holding-cattle-herd': require('../../assets/images/holding-cattle-herd.jpg'),
  'asset-layer-hens': require('../../assets/images/asset-layer-hens.jpg'),
  'asset-maize': require('../../assets/images/asset-maize.jpg'),
  'asset-farmland': require('../../assets/images/asset-farmland.jpg'),
  'asset-fish-farming': require('../../assets/images/asset-fish-farming.jpg'),
  'hub-my-farm': require('../../assets/images/hub-my-farm.jpg'),
  'hub-tuesday-live': require('../../assets/images/hub-tuesday-live.jpg'),
  'hub-wallet': require('../../assets/images/hub-wallet.jpg'),
  'hub-live-feed': require('../../assets/images/hub-live-feed.jpg'),
  'hub-breeding': require('../../assets/images/hub-breeding.jpg'),
  'hub-price-alerts': require('../../assets/images/hub-price-alerts.jpg'),
};
