import type {
  ApiSuccessResponse,
  AssetsListResponse,
  MarketAssetCategory,
  MarketAssetRow,
  MarketRiskLevel,
} from '@agrochord/types';
import { useQuery } from '@tanstack/react-query';
import { Link, createFileRoute } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SparklineChart } from '~/components/shared/sparkline-chart';
import { AppShell } from '~/components/shell/app-shell';
import {
  agrochordWebApiClient,
  fetchWebAuthSession,
} from '~/services/api-client';
import { getBackendBaseUrl } from '~/services/backend-config';
import { WEB_QUERY_KEYS } from '~/services/query-keys';
import { resolveWebAssetImageUrl } from '~/utils/asset-images';
import { formatNairaWhole } from '~/utils/home-mappers';
import { mapCatalogAssetToMarketRow } from '~/utils/web-mappers';

type MarketCategoryTab = 'All' | MarketAssetCategory;
type MarketSortKey = 'featured' | 'price_asc' | 'price_desc' | 'change_desc';

const CATEGORY_TABS: readonly MarketCategoryTab[] = [
  'All',
  'Livestock',
  'Crops',
  'Plantations',
  'Land',
];

const RISK_OPTIONS: readonly MarketRiskLevel[] = [
  'Low Risk',
  'Medium Risk',
  'High Risk',
];

const SORT_OPTIONS: readonly { readonly value: MarketSortKey; readonly label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'change_desc', label: 'Top Gainers' },
];

const loadInitialMarkets = createServerFn({ method: 'GET' }).handler(
  async (): Promise<AssetsListResponse | null> => {
    try {
      const response = await fetch(`${getBackendBaseUrl()}/api/v1/assets?limit=50`, {
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) {
        return null;
      }
      const envelope =
        (await response.json()) as ApiSuccessResponse<AssetsListResponse>;
      return envelope.data;
    } catch {
      return null;
    }
  },
);

export const Route = createFileRoute('/markets')({
  loader: async () => {
    const initialMarkets = await loadInitialMarkets();
    return { initialMarkets };
  },
  component: MarketsPage,
});

function MarketsPage() {
  const { initialMarkets } = Route.useLoaderData();
  const [selectedCategory, setSelectedCategory] =
    useState<MarketCategoryTab>('All');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(
    null,
  );
  const [selectedRisk, setSelectedRisk] = useState<MarketRiskLevel | null>(null);
  const [sortKey, setSortKey] = useState<MarketSortKey>('featured');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const sessionQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.session,
    queryFn: fetchWebAuthSession,
    staleTime: 60_000,
  });

  const assetsQuery = useQuery({
    queryKey: [...WEB_QUERY_KEYS.assets, 'catalog'],
    queryFn: () => agrochordWebApiClient.getAssets({ limit: 50 }),
    initialData: initialMarkets ?? undefined,
  });

  const allMarketRows = useMemo(
    () => (assetsQuery.data?.items ?? []).map(mapCatalogAssetToMarketRow),
    [assetsQuery.data],
  );

  const summary = assetsQuery.data?.summary;

  const availableSubcategories = useMemo(() => {
    const sourceRows =
      selectedCategory === 'All'
        ? allMarketRows
        : allMarketRows.filter((row) => row.category === selectedCategory);
    return Array.from(new Set(sourceRows.map((row) => row.subcategory)));
  }, [allMarketRows, selectedCategory]);

  const filteredRows = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    const matching = allMarketRows.filter((row) => {
      if (selectedCategory !== 'All' && row.category !== selectedCategory) {
        return false;
      }
      if (selectedSubcategory && row.subcategory !== selectedSubcategory) {
        return false;
      }
      if (selectedRisk && row.riskLevel !== selectedRisk) {
        return false;
      }
      if (normalizedQuery.length > 0) {
        const matchesName = row.name.toLowerCase().includes(normalizedQuery);
        const matchesSubcategory = row.subcategory
          .toLowerCase()
          .includes(normalizedQuery);
        const matchesSymbol = row.symbol.toLowerCase().includes(normalizedQuery);
        if (!matchesName && !matchesSubcategory && !matchesSymbol) {
          return false;
        }
      }
      return true;
    });

    const sorted = [...matching];
    if (sortKey === 'price_asc') {
      sorted.sort((first, second) => first.unitPriceKobo - second.unitPriceKobo);
    } else if (sortKey === 'price_desc') {
      sorted.sort((first, second) => second.unitPriceKobo - first.unitPriceKobo);
    } else if (sortKey === 'change_desc') {
      sorted.sort((first, second) => second.changePercent - first.changePercent);
    }
    return sorted;
  }, [
    allMarketRows,
    searchQuery,
    selectedCategory,
    selectedRisk,
    selectedSubcategory,
    sortKey,
  ]);

  const groupedSections = useMemo(() => {
    const groups = new Map<string, MarketAssetRow[]>();
    for (const row of filteredRows) {
      const existing = groups.get(row.subcategory) ?? [];
      existing.push(row);
      groups.set(row.subcategory, existing);
    }
    return Array.from(groups.entries()).map(([title, rows]) => ({
      title,
      rows,
    }));
  }, [filteredRows]);

  const activeFilterCount =
    (selectedSubcategory ? 1 : 0) +
    (selectedRisk ? 1 : 0) +
    (sortKey !== 'featured' ? 1 : 0);

  const clearAllFilters = () => {
    setSelectedSubcategory(null);
    setSelectedRisk(null);
    setSortKey('featured');
    setSearchQuery('');
  };

  return (
    <AppShell pageTitle="Markets" session={sessionQuery.data}>
      <div className="page-container">
        <div className="market-cap-hero">
          <div>
            <span className="market-cap-label">Total Market Cap</span>
            <p className="market-cap-value tabular-nums">
              {formatNairaWhole(summary?.totalMarketCapKobo ?? 0)}
            </p>
          </div>
          <div className="market-cap-counts">
            <span className="market-cap-pill tabular-nums">
              {summary?.livestockCount ?? 0} Livestock
            </span>
            <span className="market-cap-pill tabular-nums">
              {summary?.cropCount ?? 0} Crops
            </span>
            <span className="market-cap-pill tabular-nums">
              {summary?.plantationCount ?? 0} Plantations
            </span>
            <span className="market-cap-pill tabular-nums">
              {summary?.landCount ?? 0} Land
            </span>
          </div>
        </div>

        <div className="controls-toolbar">
          <div className="chip-strip" role="tablist" aria-label="Asset categories">
            {CATEGORY_TABS.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setSelectedCategory(category);
                    setSelectedSubcategory(null);
                  }}
                  className={`filter-chip ${isSelected ? 'filter-chip-active' : ''}`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="search-filter-row">
            <div className="search-input-box">
              <Search size={17} className="input-leading-icon" />
              <input
                type="search"
                value={searchQuery}
                onChange={(changeEvent) => setSearchQuery(changeEvent.target.value)}
                placeholder="Search livestock, crops, land..."
                className="text-input"
              />
              {searchQuery.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="input-trailing-btn"
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              ) : null}
            </div>

            <button
              type="button"
              onClick={() => setShowFilters((current) => !current)}
              className={`secondary-pill-btn ${activeFilterCount > 0 ? 'secondary-pill-btn-active' : ''}`}
            >
              <SlidersHorizontal size={16} />
              <span>
                Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
              </span>
            </button>
          </div>
        </div>

        {showFilters ? (
          <div className="filter-panel-card">
            <div className="filter-group">
              <span className="filter-group-label">Sort By</span>
              <div className="chip-strip">
                {SORT_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setSortKey(option.value)}
                    className={`filter-chip ${sortKey === option.value ? 'filter-chip-active' : ''}`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <span className="filter-group-label">Risk Level</span>
              <div className="chip-strip">
                {RISK_OPTIONS.map((risk) => (
                  <button
                    key={risk}
                    type="button"
                    onClick={() =>
                      setSelectedRisk((current) =>
                        current === risk ? null : risk,
                      )
                    }
                    className={`filter-chip ${selectedRisk === risk ? 'filter-chip-active' : ''}`}
                  >
                    {risk}
                  </button>
                ))}
              </div>
            </div>

            {availableSubcategories.length > 1 ? (
              <div className="filter-group">
                <span className="filter-group-label">Subcategory</span>
                <div className="chip-strip">
                  {availableSubcategories.map((subcategory) => (
                    <button
                      key={subcategory}
                      type="button"
                      onClick={() =>
                        setSelectedSubcategory((current) =>
                          current === subcategory ? null : subcategory,
                        )
                      }
                      className={`filter-chip ${selectedSubcategory === subcategory ? 'filter-chip-active' : ''}`}
                    >
                      {subcategory}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="filter-panel-footer">
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-button-link"
              >
                Reset filters
              </button>
              <button
                type="button"
                onClick={() => setShowFilters(false)}
                className="primary-pill-btn"
              >
                Done ({filteredRows.length})
              </button>
            </div>
          </div>
        ) : null}

        {activeFilterCount > 0 ? (
          <div className="active-filters-bar">
            {selectedSubcategory ? (
              <button
                type="button"
                onClick={() => setSelectedSubcategory(null)}
                className="active-filter-pill"
              >
                <span>{selectedSubcategory}</span>
                <X size={13} />
              </button>
            ) : null}
            {selectedRisk ? (
              <button
                type="button"
                onClick={() => setSelectedRisk(null)}
                className="active-filter-pill"
              >
                <span>{selectedRisk}</span>
                <X size={13} />
              </button>
            ) : null}
            {sortKey !== 'featured' ? (
              <button
                type="button"
                onClick={() => setSortKey('featured')}
                className="active-filter-pill"
              >
                <span>
                  {SORT_OPTIONS.find((opt) => opt.value === sortKey)?.label}
                </span>
                <X size={13} />
              </button>
            ) : null}
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-button-link"
            >
              Clear
            </button>
          </div>
        ) : null}

        {assetsQuery.isLoading && allMarketRows.length === 0 ? (
          <div className="empty-state-card">
            <p className="empty-state-copy">Loading live market assets...</p>
          </div>
        ) : groupedSections.length === 0 ? (
          <div className="empty-state-card">
            <h2 className="empty-state-title">No matching assets</h2>
            <p className="empty-state-copy">
              Try switching category filters or clearing your search query.
            </p>
          </div>
        ) : (
          <div className="market-groups-stack">
            {groupedSections.map((group) => (
              <section key={group.title} className="market-group-section">
                <div className="market-group-header">
                  <h2 className="market-group-title">
                    {group.title.toUpperCase()}
                  </h2>
                  <span className="count-badge tabular-nums">
                    {group.rows.length}
                  </span>
                </div>

                <div className="market-rows-card">
                  {group.rows.map((asset) => {
                    const hasTrend = asset.changePercent !== 0;
                    const isPositive = asset.changePercent > 0;
                    return (
                      <Link
                        key={asset.id}
                        to="/asset/$slug"
                        params={{ slug: asset.id }}
                        className="market-list-row"
                      >
                        <img
                          src={resolveWebAssetImageUrl(asset.imageKey)}
                          alt={asset.name}
                          className="market-row-thumb"
                        />
                        <div className="market-row-main">
                          <span className="market-row-name">{asset.name}</span>
                          <span className="market-row-caption">
                            {asset.subtitle ?? asset.timeframeCaption}
                          </span>
                        </div>
                        {hasTrend && asset.sparklinePoints.length >= 2 ? (
                          <div className="market-row-spark">
                            <SparklineChart
                              points={asset.sparklinePoints}
                              width={68}
                              height={24}
                              strokeColor={isPositive ? '#278052' : '#D65C55'}
                              strokeWidth={2}
                            />
                          </div>
                        ) : null}
                        <div className="market-row-price-col tabular-nums">
                          <span className="market-row-price">
                            {formatNairaWhole(asset.unitPriceKobo)}
                            {asset.priceSuffix ? (
                              <span className="price-suffix">
                                {asset.priceSuffix}
                              </span>
                            ) : null}
                          </span>
                          {hasTrend ? (
                            <span
                              className={
                                isPositive ? 'trend-positive' : 'trend-negative'
                              }
                            >
                              {isPositive
                                ? `▲ +${asset.changePercent.toFixed(1)}%`
                                : `▼ ${asset.changePercent.toFixed(1)}%`}
                            </span>
                          ) : null}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
