import {
  AGROCHORD_PALETTE,
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import type { MarketCategoryTab } from '@agrochord/types';
import { Search, SlidersHorizontal, X } from 'lucide-react-native';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemedStyles } from '@/hooks/use-app-theme';
import { MARKET_CATEGORY_TABS } from '@/hooks/use-markets';

interface MarketsTopBarProps {
  selectedCategory: MarketCategoryTab;
  onSelectCategory: (category: MarketCategoryTab) => void;
  activeFilterCount: number;
  onPressFilter: () => void;
  isSearchOpen: boolean;
  onToggleSearch: () => void;
  searchQuery: string;
  onChangeSearchQuery: (query: string) => void;
}

function createMarketsTopBarStyles(colors: AgrochordThemeColors) {
  return {
    stickySafeArea: {
      backgroundColor: colors.brandForest,
      paddingBottom: AGROCHORD_SPACING.sm,
      gap: AGROCHORD_SPACING.sm,
      zIndex: 10,
    },
    titleRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      paddingTop: AGROCHORD_SPACING.xs,
      paddingHorizontal: AGROCHORD_SPACING.md,
    },
    screenTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xxl - 2,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xxl - 2,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: AGROCHORD_PALETTE.white,
      letterSpacing: -0.3,
    },
    actionsRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    iconButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      position: 'relative' as const,
    },
    filterBadge: {
      position: 'absolute' as const,
      top: 4,
      right: 4,
      minWidth: 15,
      height: 15,
      borderRadius: 8,
      backgroundColor: AGROCHORD_PALETTE.warmGold,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      paddingHorizontal: 3,
    },
    filterBadgeText: {
      fontSize: 9,
      lineHeight: 11,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: AGROCHORD_PALETTE.forestGreen,
    },
    searchBoxWrap: {
      paddingHorizontal: AGROCHORD_SPACING.md,
    },
    searchBox: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
      backgroundColor: colors.brandDeep,
      borderRadius: AGROCHORD_RADII.md,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: AGROCHORD_SPACING.sm,
      height: 42,
    },
    searchInput: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      color: AGROCHORD_PALETTE.white,
      paddingVertical: 0,
    },
    categoryRowContent: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
      paddingHorizontal: AGROCHORD_SPACING.md,
    },
    categoryTab: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingVertical: AGROCHORD_SPACING.xxs + 3,
      borderRadius: AGROCHORD_RADII.pill,
    },
    categoryTabActive: {
      backgroundColor: AGROCHORD_PALETTE.softSage,
    },
    categoryLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs + 2,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: AGROCHORD_PALETTE.sageBackground,
    },
    categoryLabelActive: {
      color: AGROCHORD_PALETTE.forestGreen,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
    },
  };
}

export function MarketsTopBar({
  selectedCategory,
  onSelectCategory,
  activeFilterCount,
  onPressFilter,
  isSearchOpen,
  onToggleSearch,
  searchQuery,
  onChangeSearchQuery,
}: MarketsTopBarProps) {
  const barStyles = useThemedStyles(createMarketsTopBarStyles);

  return (
    <SafeAreaView edges={['top']} style={barStyles.stickySafeArea}>
      <View style={barStyles.titleRow}>
        <Text style={barStyles.screenTitle}>Markets</Text>

        <View style={barStyles.actionsRow}>
          <Pressable
            onPress={onPressFilter}
            style={barStyles.iconButton}
            accessibilityLabel="Filter and sort market assets"
          >
            <SlidersHorizontal color={AGROCHORD_PALETTE.white} size={20} />
            {activeFilterCount > 0 ? (
              <View style={barStyles.filterBadge}>
                <Text style={barStyles.filterBadgeText}>
                  {activeFilterCount}
                </Text>
              </View>
            ) : null}
          </Pressable>

          <Pressable
            onPress={onToggleSearch}
            style={barStyles.iconButton}
            accessibilityLabel={
              isSearchOpen ? 'Close market search' : 'Search market assets'
            }
          >
            {isSearchOpen ? (
              <X color={AGROCHORD_PALETTE.white} size={21} />
            ) : (
              <Search color={AGROCHORD_PALETTE.white} size={21} />
            )}
          </Pressable>
        </View>
      </View>

      {isSearchOpen ? (
        <View style={barStyles.searchBoxWrap}>
          <View style={barStyles.searchBox}>
            <Search color={AGROCHORD_PALETTE.secondaryText} size={16} />
            <TextInput
              value={searchQuery}
              onChangeText={onChangeSearchQuery}
              placeholder="Search livestock, crops, plantations, land..."
              placeholderTextColor={AGROCHORD_PALETTE.secondaryText}
              autoFocus
              returnKeyType="search"
              style={barStyles.searchInput}
            />
          </View>
        </View>
      ) : null}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={barStyles.categoryRowContent}
      >
        {MARKET_CATEGORY_TABS.map((category) => {
          const isActive = category === selectedCategory;
          return (
            <Pressable
              key={category}
              onPress={() => onSelectCategory(category)}
              style={[
                barStyles.categoryTab,
                isActive ? barStyles.categoryTabActive : null,
              ]}
            >
              <Text
                style={[
                  barStyles.categoryLabel,
                  isActive ? barStyles.categoryLabelActive : null,
                ]}
              >
                {category}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
