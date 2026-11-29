import { formatNaira } from '@agrochord/types';
import { FlashList } from '@shopify/flash-list';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ScreenShell } from '@/components/screen-shell';
import { themeStyles } from '@/styles/theme-styles';

type CategoryFilter = 'All' | 'Livestock' | 'Crops' | 'Seeds';

interface MarketPreviewItem {
  id: string;
  symbol: string;
  name: string;
  category: Exclude<CategoryFilter, 'All'>;
  unitPriceKobo: number;
}

const MARKET_CATEGORIES: readonly CategoryFilter[] = [
  'All',
  'Livestock',
  'Crops',
  'Seeds',
];

const SAMPLE_PREVIEW_ITEMS: readonly MarketPreviewItem[] = [
  {
    id: 'preview-hen',
    symbol: 'LHEN',
    name: 'Point-of-Lay Layer Hen',
    category: 'Livestock',
    unitPriceKobo: 850_000,
  },
  {
    id: 'preview-maize',
    symbol: 'MAIZE',
    name: 'Hybrid Yellow Maize Lot',
    category: 'Crops',
    unitPriceKobo: 1_200_000,
  },
  {
    id: 'preview-soy',
    symbol: 'SOYSD',
    name: 'Certified Soybean Seed Pack',
    category: 'Seeds',
    unitPriceKobo: 450_000,
  },
];

export default function MarketsScreen() {
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>('All');

  const visibleItems =
    selectedCategory === 'All'
      ? [...SAMPLE_PREVIEW_ITEMS]
      : SAMPLE_PREVIEW_ITEMS.filter(
          (item) => item.category === selectedCategory,
        );

  return (
    <ScreenShell
      header={
        <View>
          <Text style={themeStyles.screenTitle}>Markets</Text>
          <Text style={themeStyles.screenSubtitle}>
            Discover livestock, crops, and seeds
          </Text>
        </View>
      }
    >
      <View style={themeStyles.pillRow}>
        {MARKET_CATEGORIES.map((category) => {
          const isActive = category === selectedCategory;
          return (
            <Pressable
              key={category}
              onPress={() => setSelectedCategory(category)}
              style={[themeStyles.pill, isActive ? themeStyles.pillActive : null]}
            >
              <Text
                style={[
                  themeStyles.pillText,
                  isActive ? themeStyles.pillTextActive : null,
                ]}
              >
                {category}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={{ minHeight: 260 }}>
        <FlashList
          data={visibleItems}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          renderItem={({ item }) => (
            <View style={themeStyles.card}>
              <View style={themeStyles.headerRow}>
                <View>
                  <Text style={themeStyles.sectionTitle}>{item.name}</Text>
                  <Text style={themeStyles.mutedText}>
                    {item.symbol} • {item.category} (Preview)
                  </Text>
                </View>
                <Text
                  selectable
                  style={[themeStyles.sectionTitle, themeStyles.tabularNumber]}
                >
                  {formatNaira(item.unitPriceKobo)}
                </Text>
              </View>
            </View>
          )}
        />
      </View>
    </ScreenShell>
  );
}

