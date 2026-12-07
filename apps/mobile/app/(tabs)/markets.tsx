import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { X } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { MarketAssetRow } from '@/components/markets/market-asset-row';
import { MarketCapCard } from '@/components/markets/market-cap-card';
import {
  MARKET_SORT_CHOICES,
  MarketFilterSheet,
} from '@/components/markets/market-filter-sheet';
import { MarketsTopBar } from '@/components/markets/markets-top-bar';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { type MarketListItem, useMarkets } from '@/hooks/use-markets';

function createMarketsScreenStyles(colors: AgrochordThemeColors) {
  return {
    screenContainer: {
      flex: 1,
      backgroundColor: colors.surface,
    },
    listContent: {
      paddingBottom: AGROCHORD_SPACING.xxl + 10,
      backgroundColor: colors.surface,
    },
    activeFiltersBar: {
      flexDirection: 'row' as const,
      flexWrap: 'wrap' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingBottom: AGROCHORD_SPACING.sm,
      backgroundColor: colors.surface,
    },
    activeFilterPill: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 6,
      backgroundColor: colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: AGROCHORD_RADII.pill,
      paddingHorizontal: AGROCHORD_SPACING.sm + 2,
      paddingVertical: 5,
    },
    activeFilterText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    clearFiltersButton: {
      paddingHorizontal: AGROCHORD_SPACING.xs,
      paddingVertical: 5,
    },
    clearFiltersText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.primary,
    },
    sectionHeaderRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.md,
      paddingBottom: AGROCHORD_SPACING.xs,
      backgroundColor: colors.surface,
    },
    sectionHeaderTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textSecondary,
      letterSpacing: 0.7,
    },
    sectionCountBadge: {
      paddingHorizontal: AGROCHORD_SPACING.xs + 2,
      paddingVertical: 2,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surfaceSecondary,
    },
    sectionCountText: {
      fontSize: 11,
      lineHeight: 14,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textSecondary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    emptyContainer: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingVertical: AGROCHORD_SPACING.xl,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
      backgroundColor: colors.surface,
    },
    emptyTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    emptySubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      color: colors.textSecondary,
      textAlign: 'center' as const,
    },
  };
}

export default function MarketsScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const screenStyles = useThemedStyles(createMarketsScreenStyles);
  const {
    marketCap,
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
    filteredAssetsCount,
    listItems,
  } = useMarkets();

  const activeSortLabel =
    MARKET_SORT_CHOICES.find((choice) => choice.value === sortOption)?.label ??
    'Featured';

  return (
    <View style={screenStyles.screenContainer}>
      <StatusBar style="light" />

      <MarketsTopBar
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        activeFilterCount={activeFilterCount}
        onPressFilter={openFilterSheet}
        isSearchOpen={isSearchOpen}
        onToggleSearch={toggleSearch}
        searchQuery={searchQuery}
        onChangeSearchQuery={setSearchQuery}
      />

      <FlashList
        data={listItems}
        keyExtractor={(item: MarketListItem) => item.id}
        getItemType={(item: MarketListItem) => item.type}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={screenStyles.listContent}
        ListHeaderComponent={
          <View>
            <MarketCapCard summary={marketCap} />

            {activeFilterCount > 0 ? (
              <View style={screenStyles.activeFiltersBar}>
                {selectedSubcategory !== null ? (
                  <Pressable
                    onPress={() => setSelectedSubcategory(null)}
                    style={screenStyles.activeFilterPill}
                  >
                    <Text style={screenStyles.activeFilterText}>
                      {selectedSubcategory}
                    </Text>
                    <X color={colors.textSecondary} size={13} />
                  </Pressable>
                ) : null}

                {selectedRiskLevel !== null ? (
                  <Pressable
                    onPress={() => setSelectedRiskLevel(null)}
                    style={screenStyles.activeFilterPill}
                  >
                    <Text style={screenStyles.activeFilterText}>
                      {selectedRiskLevel}
                    </Text>
                    <X color={colors.textSecondary} size={13} />
                  </Pressable>
                ) : null}

                {sortOption !== 'featured' ? (
                  <Pressable
                    onPress={() => setSortOption('featured')}
                    style={screenStyles.activeFilterPill}
                  >
                    <Text style={screenStyles.activeFilterText}>
                      {activeSortLabel}
                    </Text>
                    <X color={colors.textSecondary} size={13} />
                  </Pressable>
                ) : null}

                <Pressable
                  onPress={clearAllFilters}
                  style={screenStyles.clearFiltersButton}
                >
                  <Text style={screenStyles.clearFiltersText}>Clear</Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        }
        renderItem={({ item }) => {
          if (item.type === 'section') {
            return (
              <View style={screenStyles.sectionHeaderRow}>
                <Text style={screenStyles.sectionHeaderTitle}>
                  {item.title.toUpperCase()}
                </Text>
                <View style={screenStyles.sectionCountBadge}>
                  <Text style={screenStyles.sectionCountText}>
                    {item.count}
                  </Text>
                </View>
              </View>
            );
          }

          return (
            <MarketAssetRow
              asset={item.asset}
              isLast={item.isLastInSection}
              onPress={() =>
                router.push({
                  pathname: '/asset/[id]',
                  params: { id: item.asset.id },
                })
              }
            />
          );
        }}
        ListEmptyComponent={
          <View style={screenStyles.emptyContainer}>
            <Text style={screenStyles.emptyTitle}>No matching assets</Text>
            <Text style={screenStyles.emptySubtitle}>
              Try switching category filters or clearing your search query.
            </Text>
          </View>
        }
      />

      <MarketFilterSheet
        visible={isFilterSheetOpen}
        onClose={closeFilterSheet}
        availableSubcategories={availableSubcategories}
        selectedSubcategory={selectedSubcategory}
        onSelectSubcategory={setSelectedSubcategory}
        selectedRiskLevel={selectedRiskLevel}
        onSelectRiskLevel={setSelectedRiskLevel}
        sortOption={sortOption}
        onSelectSortOption={setSortOption}
        activeFilterCount={activeFilterCount}
        onResetAll={clearAllFilters}
        resultCount={filteredAssetsCount}
      />
    </View>
  );
}
