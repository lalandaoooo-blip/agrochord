import type { AssetCategory } from '@agrochord/types';

export const WEB_ASSET_IMAGE_PATHS: Readonly<Record<string, string>> = {
  'featured-cattle': '/images/featured-cattle.jpg',
  'holding-cattle-herd': '/images/holding-cattle-herd.jpg',
  'asset-layer-hens': '/images/asset-layer-hens.jpg',
  'asset-maize': '/images/asset-maize.jpg',
  'asset-farmland': '/images/asset-farmland.jpg',
  'asset-fish-farming': '/images/asset-fish-farming.jpg',
  'asset-plantations': '/images/asset-plantations.jpg',
  'hub-sprout': '/images/hub-sprout.jpg',
  'hub-tuesday-live': '/images/hub-tuesday-live.jpg',
};

export function resolveWebAssetImageUrl(
  imageKey: string,
  category?: AssetCategory,
): string {
  const directMatch = WEB_ASSET_IMAGE_PATHS[imageKey];
  if (directMatch) {
    return directMatch;
  }
  if (category === 'CROP') {
    return '/images/asset-maize.jpg';
  }
  if (category === 'LIVESTOCK') {
    return '/images/holding-cattle-herd.jpg';
  }
  if (category === 'PLANTATION') {
    return '/images/asset-plantations.jpg';
  }
  return '/images/asset-farmland.jpg';
}
