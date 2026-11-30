import type { MarketCategoryTab, MarketsScreenData } from '@agrochord/types';
import { useMemo, useState } from 'react';

export const MARKET_CATEGORY_TABS: readonly MarketCategoryTab[] = [
  'All',
  'Livestock',
  'Crops',
  'Land',
];

const MOCK_MARKETS_DATA: MarketsScreenData = {
  marketCap: {
    totalCapLabel: '₦12.4B',
    changePercent: 11.2,
    timeframeLabel: '30D',
    barSeries: [22, 30, 26, 42, 38, 52, 46, 62, 58, 72, 68, 92],
  },
  assets: [
    {
      id: 'cattle',
      symbol: 'CATL',
      name: 'Cattle',
      subtitle: '5–6 mo',
      category: 'Livestock',
      unitPriceKobo: 12_000_000,
      changePercent: 8.4,
      imageKey: 'holding-cattle-herd',
      sparklinePoints: [18, 22, 20, 26, 24, 30, 29, 36],
      timeframeCaption: '24h',
    },
    {
      id: 'layer-hens',
      symbol: 'LHEN',
      name: 'Layer Hens',
      subtitle: '72 wks · Egg yields',
      category: 'Livestock',
      unitPriceKobo: 1_250_000,
      changePercent: 6.1,
      imageKey: 'asset-layer-hens',
      sparklinePoints: [14, 17, 16, 21, 19, 24, 23, 28],
      timeframeCaption: '24h',
    },
    {
      id: 'maize',
      symbol: 'MAIZE',
      name: 'Maize',
      subtitle: '6 mo · 1 LU/unit',
      requiredLandUnits: 1,
      category: 'Crops',
      unitPriceKobo: 8_500_000,
      changePercent: 5.7,
      imageKey: 'asset-maize',
      sparklinePoints: [12, 16, 15, 20, 19, 25, 24, 29],
      timeframeCaption: '24h',
    },
    {
      id: 'fish-farming',
      symbol: 'FISH',
      name: 'Fish Farming',
      subtitle: '5 mo',
      category: 'Livestock',
      unitPriceKobo: 7_500_000,
      changePercent: 4.9,
      imageKey: 'asset-fish-farming',
      sparklinePoints: [16, 19, 17, 23, 21, 26, 25, 31],
      timeframeCaption: '24h',
    },
    {
      id: 'land-starter',
      symbol: 'LAND-S',
      name: 'Starter Plot',
      subtitle: '200 sqm · 5 LU',
      priceSuffix: '/mo',
      landAreaSqm: 200,
      landCapacityUnits: 5,
      category: 'Land',
      unitPriceKobo: 500_000,
      changePercent: 0,
      imageKey: 'asset-farmland',
      sparklinePoints: [],
      timeframeCaption: 'Monthly',
    },
    {
      id: 'land-standard',
      symbol: 'LAND-M',
      name: 'Standard Plot',
      subtitle: '400 sqm · 10 LU',
      priceSuffix: '/mo',
      landAreaSqm: 400,
      landCapacityUnits: 10,
      category: 'Land',
      unitPriceKobo: 900_000,
      changePercent: 0,
      imageKey: 'asset-farmland',
      sparklinePoints: [],
      timeframeCaption: 'Monthly',
    },
    {
      id: 'land-large',
      symbol: 'LAND-L',
      name: 'Large Plot',
      subtitle: '800 sqm · 20 LU',
      priceSuffix: '/mo',
      landAreaSqm: 800,
      landCapacityUnits: 20,
      category: 'Land',
      unitPriceKobo: 1_600_000,
      changePercent: 0,
      imageKey: 'asset-farmland',
      sparklinePoints: [],
      timeframeCaption: 'Monthly',
    },
  ],
};

export function useMarkets() {
  const [selectedCategory, setSelectedCategory] =
    useState<MarketCategoryTab>('All');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const toggleSearch = () => {
    setIsSearchOpen((previous) => {
      if (previous) {
        setSearchQuery('');
      }
      return !previous;
    });
  };

  const filteredAssets = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return MOCK_MARKETS_DATA.assets.filter((asset) => {
      const matchesCategory =
        selectedCategory === 'All' || asset.category === selectedCategory;

      if (!matchesCategory) {
        return false;
      }

      if (normalizedQuery.length === 0) {
        return true;
      }

      return (
        asset.name.toLowerCase().includes(normalizedQuery) ||
        asset.symbol.toLowerCase().includes(normalizedQuery) ||
        (asset.subtitle?.toLowerCase().includes(normalizedQuery) ?? false)
      );
    });
  }, [selectedCategory, searchQuery]);

  return {
    marketCap: MOCK_MARKETS_DATA.marketCap,
    selectedCategory,
    setSelectedCategory,
    isSearchOpen,
    toggleSearch,
    searchQuery,
    setSearchQuery,
    filteredAssets,
  };
}
