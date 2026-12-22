import {
  formatNaira,
  type MarketAssetCategory,
  type MarketAssetRow,
  type MarketAssetSubcategory,
  type MarketCapSummary,
  type MarketCategoryTab,
  type MarketRiskLevel,
  type MarketSortOption,
} from '@agrochord/types';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import {
  MARKET_CATEGORY_TABS,
  SUBCATEGORIES_BY_CATEGORY,
} from '@/data/market-catalog';
import { AGROCHORD_QUERY_KEYS } from '@/hooks/use-live-queries';
import { agrochordApiClient } from '@/services/api-client';
import { mapCatalogAssetToMarketRow } from '@/utils/api-mappers';

export { MARKET_CATEGORY_TABS };

export const MARKET_RISK_OPTIONS: readonly MarketRiskLevel[] = [
  'Low Risk',
  'Medium Risk',
  'High Risk',
];

export interface MarketSubcategoryOption {
  subcategory: MarketAssetSubcategory;
  count: number;
}

export type MarketListItem =
  | { type: 'section'; id: string; title: string; count: number }
  | {
      type: 'asset';
      id: string;
      asset: MarketAssetRow;
      isLastInSection: boolean;
    };

const TOP_LEVEL_GROUP_ORDER: readonly MarketAssetCategory[] = [
  'Livestock',
  'Crops',
  'Plantations',
  'Land',
];

function buildAssetListItems(
  assets: readonly MarketAssetRow[],
  groupTitle?: string,
  groupKeyPrefix?: string,
): MarketListItem[] {
  const items: MarketListItem[] = [];
  if (groupTitle && groupKeyPrefix) {
    items.push({
      type: 'section',
      id: `section-${groupKeyPrefix}`,
      title: groupTitle,
      count: assets.length,
    });
  }

  assets.forEach((asset, assetIndex) => {
    items.push({
      type: 'asset',
      id: asset.id,
      asset,
      isLastInSection: assetIndex === assets.length - 1,
    });
  });

  return items;
}

export function useMarkets() {
  const [selectedCategory, setSelectedCategoryState] =
    useState<MarketCategoryTab>('All');
  const [selectedSubcategory, setSelectedSubcategory] =
    useState<MarketAssetSubcategory | null>(null);
  const [selectedRiskLevel, setSelectedRiskLevel] =
    useState<MarketRiskLevel | null>(null);
  const [sortOption, setSortOption] = useState<MarketSortOption>('featured');
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const assetsQuery = useQuery({
    queryKey: AGROCHORD_QUERY_KEYS.assets,
    queryFn: () => agrochordApiClient.getAssets({ limit: 50 }),
  });

  const liveAssets = useMemo<readonly MarketAssetRow[]>(
    () => (assetsQuery.data?.items ?? []).map(mapCatalogAssetToMarketRow),
    [assetsQuery.data],
  );

function formatCompactNaira(koboAmount: number): string {
  if (koboAmount <= 0) {
    return '₦0';
  }
  const nairaAmount = koboAmount / 100;
  if (nairaAmount >= 1_000_000_000) {
    return `₦${(nairaAmount / 1_000_000_000).toFixed(1).replace(/\.0$/, '')}B`;
  }
  if (nairaAmount >= 1_000_000) {
    return `₦${(nairaAmount / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  return formatNaira(koboAmount).replace('.00', '');
}

  const marketCapSummary = useMemo<MarketCapSummary>(() => {
    const totalMarketCapKobo = assetsQuery.data?.summary.totalMarketCapKobo ?? 0;
    if (totalMarketCapKobo <= 0) {
      return {
        totalCapLabel: '₦0',
        changePercent: 0,
        timeframeLabel: 'Live Market',
        barSeries: [],
      };
    }

    const avgChange =
      liveAssets.length > 0
        ? Number(
            (
              liveAssets.reduce((sum, asset) => sum + asset.changePercent, 0) /
              liveAssets.length
            ).toFixed(1),
          )
        : 0;
    const barSeries =
      avgChange !== 0 && liveAssets.length > 0
        ? liveAssets
            .slice(0, 8)
            .map((asset) => Math.max(0, asset.changePercent + 10))
        : [];

    return {
      totalCapLabel: formatCompactNaira(totalMarketCapKobo),
      changePercent: avgChange,
      timeframeLabel: 'Live Market',
      barSeries,
    };
  }, [assetsQuery.data, liveAssets]);

  const setSelectedCategory = (nextCategory: MarketCategoryTab) => {
    setSelectedCategoryState(nextCategory);
    if (nextCategory === 'All') {
      return;
    }

    const allowedSubcategories = SUBCATEGORIES_BY_CATEGORY[nextCategory];
    if (
      selectedSubcategory !== null &&
      !allowedSubcategories.includes(selectedSubcategory)
    ) {
      setSelectedSubcategory(null);
    }
  };

  const availableSubcategories = useMemo<readonly MarketSubcategoryOption[]>(
    () => {
      if (selectedCategory === 'Plantations' || selectedCategory === 'Land') {
        return [];
      }

      const candidateSubcategories: readonly MarketAssetSubcategory[] =
        selectedCategory === 'All'
          ? [
              ...SUBCATEGORIES_BY_CATEGORY.Livestock,
              ...SUBCATEGORIES_BY_CATEGORY.Crops,
              ...SUBCATEGORIES_BY_CATEGORY.Plantations,
            ]
          : SUBCATEGORIES_BY_CATEGORY[selectedCategory];

      return candidateSubcategories
        .map((subcategory) => ({
          subcategory,
          count: liveAssets.filter(
            (asset) =>
              asset.subcategory === subcategory &&
              (selectedCategory === 'All' ||
                asset.category === selectedCategory),
          ).length,
        }))
        .filter((entry) => entry.count > 0);
    },
    [liveAssets, selectedCategory],
  );

  const toggleSearch = () => {
    setIsSearchOpen((previous) => {
      if (previous) {
        setSearchQuery('');
      }
      return !previous;
    });
  };

  const openFilterSheet = () => {
    setIsFilterSheetOpen(true);
  };

  const closeFilterSheet = () => {
    setIsFilterSheetOpen(false);
  };

  const clearAllFilters = () => {
    setSelectedSubcategory(null);
    setSelectedRiskLevel(null);
    setSortOption('featured');
  };

  const filteredAssets = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const matchedAssets = liveAssets.filter((asset) => {
      const matchesCategory =
        selectedCategory === 'All' || asset.category === selectedCategory;

      if (!matchesCategory) {
        return false;
      }

      if (
        selectedSubcategory !== null &&
        asset.subcategory !== selectedSubcategory
      ) {
        return false;
      }

      if (selectedRiskLevel !== null && asset.riskLevel !== selectedRiskLevel) {
        return false;
      }

      if (normalizedQuery.length === 0) {
        return true;
      }

      return (
        asset.name.toLowerCase().includes(normalizedQuery) ||
        asset.symbol.toLowerCase().includes(normalizedQuery) ||
        asset.subcategory.toLowerCase().includes(normalizedQuery) ||
        asset.riskLevel.toLowerCase().includes(normalizedQuery) ||
        (asset.subtitle?.toLowerCase().includes(normalizedQuery) ?? false) ||
        (asset.regionTag?.toLowerCase().includes(normalizedQuery) ?? false)
      );
    });

    if (sortOption === 'featured') {
      return matchedAssets;
    }

    const sortedAssets = [...matchedAssets];
    if (sortOption === 'price_asc') {
      sortedAssets.sort(
        (firstAsset, secondAsset) =>
          firstAsset.unitPriceKobo - secondAsset.unitPriceKobo,
      );
    } else if (sortOption === 'price_desc') {
      sortedAssets.sort(
        (firstAsset, secondAsset) =>
          secondAsset.unitPriceKobo - firstAsset.unitPriceKobo,
      );
    } else if (sortOption === 'change_desc') {
      sortedAssets.sort(
        (firstAsset, secondAsset) =>
          secondAsset.changePercent - firstAsset.changePercent,
      );
    }

    return sortedAssets;
  }, [
    liveAssets,
    selectedCategory,
    selectedRiskLevel,
    selectedSubcategory,
    searchQuery,
    sortOption,
  ]);

  const listItems = useMemo<readonly MarketListItem[]>(() => {
    const isGroupedFeaturedView =
      sortOption === 'featured' &&
      searchQuery.trim().length === 0 &&
      selectedSubcategory === null &&
      selectedRiskLevel === null;

    if (!isGroupedFeaturedView) {
      return buildAssetListItems(filteredAssets);
    }

    if (selectedCategory === 'All') {
      return TOP_LEVEL_GROUP_ORDER.flatMap((categoryGroup) => {
        const groupAssets = filteredAssets.filter(
          (asset) => asset.category === categoryGroup,
        );
        if (groupAssets.length === 0) {
          return [];
        }
        return buildAssetListItems(
          groupAssets,
          categoryGroup,
          categoryGroup.toLowerCase(),
        );
      });
    }

    if (selectedCategory === 'Livestock' || selectedCategory === 'Crops') {
      const subcategoryGroups = SUBCATEGORIES_BY_CATEGORY[selectedCategory];
      return subcategoryGroups.flatMap((subcategoryName) => {
        const groupAssets = filteredAssets.filter(
          (asset) => asset.subcategory === subcategoryName,
        );
        if (groupAssets.length === 0) {
          return [];
        }
        return buildAssetListItems(
          groupAssets,
          subcategoryName,
          subcategoryName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        );
      });
    }

    return buildAssetListItems(filteredAssets);
  }, [
    filteredAssets,
    searchQuery,
    selectedCategory,
    selectedRiskLevel,
    selectedSubcategory,
    sortOption,
  ]);

  const activeFilterCount =
    (selectedSubcategory !== null ? 1 : 0) +
    (selectedRiskLevel !== null ? 1 : 0) +
    (sortOption !== 'featured' ? 1 : 0);

  return {
    marketCap: marketCapSummary,
    selectedCategory,
    setSelectedCategory,
    selectedSubcategory,
    setSelectedSubcategory,
    selectedRiskLevel,
    setSelectedRiskLevel,
    sortOption,
    setSortOption,
    availableSubcategories,
    activeFilterCount,
    clearAllFilters,
    isFilterSheetOpen,
    openFilterSheet,
    closeFilterSheet,
    isSearchOpen,
    toggleSearch,
    searchQuery,
    setSearchQuery,
    filteredAssets,
    filteredAssetsCount: filteredAssets.length,
    listItems,
  };
}
