import type {
  ShopCategory,
  ShopDeliveryOption,
  ShopProduct,
} from '@agrochord/types';
import type { ImageRequireSource } from 'react-native';
import { ASSET_IMAGES, type AssetImageKey } from '@/constants/asset-images';

export const SHOP_CATEGORIES: readonly ShopCategory[] = [
  'All',
  'Eggs',
  'Meat',
  'Grains',
  'Oils',
];

export const SHOP_DELIVERY_FEES_KOBO: Record<ShopDeliveryOption, number> = {
  standard: 100_000,
  express: 200_000,
};

export const SELLER_PHOTO_OPTIONS: readonly {
  key: AssetImageKey;
  label: string;
}[] = [
  { key: 'asset-layer-hens', label: 'Layer Eggs' },
  { key: 'asset-maize', label: 'Maize Harvest' },
  { key: 'featured-cattle', label: 'Cattle Ranch' },
  { key: 'asset-fish-farming', label: 'Fish Pond' },
  { key: 'holding-cattle-herd', label: 'Livestock Herd' },
  { key: 'asset-farmland', label: 'Palm & Farm' },
  { key: 'hub-my-farm', label: 'Poultry Farm' },
];

export function resolveShopImage(imageKey: string): ImageRequireSource {
  if (imageKey in ASSET_IMAGES) {
    return ASSET_IMAGES[imageKey as AssetImageKey];
  }
  return ASSET_IMAGES['asset-layer-hens'];
}

export const DEFAULT_FALLBACK_PRODUCT: ShopProduct = {
  id: 'fresh-eggs',
  name: 'Fresh eggs',
  packLabel: 'Crate of 30',
  category: 'Eggs',
  priceKobo: 450_000,
  sourceLabel: 'Verified farmer',
  stockCount: 40,
  imageKey: 'asset-layer-hens',
  galleryImageKeys: ['asset-layer-hens', 'hub-my-farm'],
  seller: {
    id: 'seller-chinedu',
    name: 'Chinedu O.',
    location: 'Enugu',
    farmName: 'Emerald Nest Poultry',
    verifiedLabel: 'Verified Farm · Enugu Agro Zone',
    rating: '4.9',
    activeProduceCount: 6,
    phoneDisplay: '+234 803 412 8890',
    avatarImageKey: 'hub-my-farm',
  },
  traceability: {
    harvestedLabel: '2 days ago',
    packedLabel: 'today',
    batchId: 'EGG-2026-048',
  },
};

export const INITIAL_SHOP_PRODUCTS: readonly ShopProduct[] = [
  DEFAULT_FALLBACK_PRODUCT,
  {
    id: 'maize-flour',
    name: 'Maize flour',
    packLabel: '5 kg bag',
    category: 'Grains',
    priceKobo: 380_000,
    sourceLabel: 'Verified farmer',
    stockCount: 28,
    imageKey: 'asset-maize',
    galleryImageKeys: ['asset-maize', 'asset-farmland'],
    seller: {
      id: 'seller-amina',
      name: 'Amina B.',
      location: 'Kaduna',
      farmName: 'Zaria Golden Grain Co-op',
      verifiedLabel: 'Verified Farm · Kaduna Mill Belt',
      rating: '4.8',
      activeProduceCount: 4,
      phoneDisplay: '+234 805 229 1403',
      avatarImageKey: 'asset-maize',
    },
    traceability: {
      harvestedLabel: '4 days ago',
      packedLabel: 'yesterday',
      batchId: 'MZF-2026-114',
    },
  },
  {
    id: 'whole-chicken',
    name: 'Whole chicken',
    packLabel: 'About 2 kg',
    category: 'Meat',
    priceKobo: 950_000,
    sourceLabel: 'Processed by Agrochord',
    stockCount: 22,
    imageKey: 'hub-my-farm',
    galleryImageKeys: ['hub-my-farm', 'asset-layer-hens'],
    seller: {
      id: 'seller-processing-hub',
      name: 'Agrochord Processing Hub',
      location: 'Ogun',
      farmName: 'Abeokuta Cold-Chain Facility',
      verifiedLabel: 'NAFDAC Inspected Cold-Chain Hub',
      rating: '4.9',
      activeProduceCount: 11,
      phoneDisplay: '+234 809 700 4120',
      avatarImageKey: 'agrochord-logo',
    },
    traceability: {
      harvestedLabel: '1 day ago',
      packedLabel: 'today',
      batchId: 'CHK-2026-209',
    },
  },
  {
    id: 'catfish-fresh',
    name: 'Catfish',
    packLabel: '1 kg',
    category: 'Meat',
    priceKobo: 320_000,
    sourceLabel: 'Investor listing',
    stockCount: 35,
    imageKey: 'asset-fish-farming',
    galleryImageKeys: ['asset-fish-farming', 'hub-my-farm'],
    seller: {
      id: 'seller-tunde',
      name: 'Tunde K.',
      location: 'Lagos',
      farmName: 'Epe Aquaculture Pond 4',
      verifiedLabel: 'Investor Harvest · Managed Pond',
      rating: '4.7',
      activeProduceCount: 3,
      phoneDisplay: '+234 802 645 9012',
      avatarImageKey: 'asset-fish-farming',
    },
    traceability: {
      harvestedLabel: 'today',
      packedLabel: 'today',
      batchId: 'CAT-2026-312',
    },
  },
  {
    id: 'palm-oil-5l',
    name: 'Palm oil',
    packLabel: '5 litres',
    category: 'Oils',
    priceKobo: 1_200_000,
    sourceLabel: 'Verified farmer',
    stockCount: 18,
    imageKey: 'asset-farmland',
    galleryImageKeys: ['asset-farmland', 'hub-sprout'],
    seller: {
      id: 'seller-ngozi',
      name: 'Ngozi E.',
      location: 'Imo',
      farmName: 'Ohaji Red Palm Press',
      verifiedLabel: 'Verified Plantation · Cold Press',
      rating: '4.9',
      activeProduceCount: 5,
      phoneDisplay: '+234 806 318 7741',
      avatarImageKey: 'asset-farmland',
    },
    traceability: {
      harvestedLabel: '3 days ago',
      packedLabel: 'yesterday',
      batchId: 'PAL-2026-087',
    },
  },
  {
    id: 'cashew-nuts',
    name: 'Cashew nuts',
    packLabel: '1 kg',
    category: 'Grains',
    priceKobo: 650_000,
    sourceLabel: 'Investor listing',
    stockCount: 12,
    imageKey: 'holding-cattle-herd',
    galleryImageKeys: ['holding-cattle-herd', 'asset-farmland'],
    seller: {
      id: 'seller-ibrahim',
      name: 'Ibrahim S.',
      location: 'Kogi',
      farmName: 'Anyigba Orchard Block B',
      verifiedLabel: 'Investor Harvest · Sun Dried',
      rating: '4.8',
      activeProduceCount: 2,
      phoneDisplay: '+234 807 190 5532',
      avatarImageKey: 'asset-farmland',
    },
    traceability: {
      harvestedLabel: '5 days ago',
      packedLabel: '2 days ago',
      batchId: 'CSH-2026-164',
    },
  },
  {
    id: 'beef-cuts',
    name: 'Fresh beef cuts',
    packLabel: '2 kg pack',
    category: 'Meat',
    priceKobo: 1_150_000,
    sourceLabel: 'Processed by Agrochord',
    stockCount: 16,
    imageKey: 'featured-cattle',
    galleryImageKeys: ['featured-cattle', 'holding-cattle-herd'],
    seller: {
      id: 'seller-abattoir',
      name: 'Agrochord Abattoir',
      location: 'Abuja',
      farmName: 'Gwagwalada Meat Hub',
      verifiedLabel: 'Veterinary Certified Facility',
      rating: '4.9',
      activeProduceCount: 8,
      phoneDisplay: '+234 809 811 2200',
      avatarImageKey: 'featured-cattle',
    },
    traceability: {
      harvestedLabel: '1 day ago',
      packedLabel: 'today',
      batchId: 'BEF-2026-405',
    },
  },
  {
    id: 'groundnut-oil',
    name: 'Groundnut oil',
    packLabel: '2 litres',
    category: 'Oils',
    priceKobo: 780_000,
    sourceLabel: 'Verified farmer',
    stockCount: 24,
    imageKey: 'hub-sprout',
    galleryImageKeys: ['hub-sprout', 'asset-maize'],
    seller: {
      id: 'seller-musa',
      name: 'Musa D.',
      location: 'Kano',
      farmName: 'Dambatta Nut Mill',
      verifiedLabel: 'Verified Farm · Pure Pressed',
      rating: '4.8',
      activeProduceCount: 4,
      phoneDisplay: '+234 803 914 6670',
      avatarImageKey: 'asset-maize',
    },
    traceability: {
      harvestedLabel: '3 days ago',
      packedLabel: 'today',
      batchId: 'GNO-2026-193',
    },
  },
];
