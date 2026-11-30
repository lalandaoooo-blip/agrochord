import {
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import type { MarketAssetRow as MarketAssetRowData } from '@agrochord/types';
import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';
import { MarketAssetRow } from '@/components/markets/market-asset-row';
import { MarketCapCard } from '@/components/markets/market-cap-card';
import { MarketsTopBar } from '@/components/markets/markets-top-bar';
import { useThemedStyles } from '@/hooks/use-app-theme';
import { useMarkets } from '@/hooks/use-markets';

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
  const screenStyles = useThemedStyles(createMarketsScreenStyles);
  const {
    marketCap,
    selectedCategory,
    setSelectedCategory,
    isSearchOpen,
    toggleSearch,
    searchQuery,
    setSearchQuery,
    filteredAssets,
  } = useMarkets();

  return (
    <View style={screenStyles.screenContainer}>
      <StatusBar style="light" />

      <MarketsTopBar
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        isSearchOpen={isSearchOpen}
        onToggleSearch={toggleSearch}
        searchQuery={searchQuery}
        onChangeSearchQuery={setSearchQuery}
      />

      <FlashList
        data={filteredAssets}
        keyExtractor={(item: MarketAssetRowData) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={screenStyles.listContent}
        ListHeaderComponent={<MarketCapCard summary={marketCap} />}
        renderItem={({ item, index }) => (
          <MarketAssetRow
            asset={item}
            isLast={index === filteredAssets.length - 1}
            onPress={() =>
              router.push({
                pathname: '/asset/[id]',
                params: { id: item.id },
              })
            }
          />
        )}
        ListEmptyComponent={
          <View style={screenStyles.emptyContainer}>
            <Text style={screenStyles.emptyTitle}>No matching assets</Text>
            <Text style={screenStyles.emptySubtitle}>
              Try switching category filters or clearing your search query.
            </Text>
          </View>
        }
      />
    </View>
  );
}
