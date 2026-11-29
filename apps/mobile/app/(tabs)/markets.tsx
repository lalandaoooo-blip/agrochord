import { formatNaira } from '@agrochord/types';
import { FlashList } from '@shopify/flash-list';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ScreenShell } from '@/components/screen-shell';
import { useAppTheme } from '@/hooks/use-app-theme';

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

function MarketListSeparator() {
  const { styles } = useAppTheme();
  return <View style={styles.listSeparator} />;
}

export default function MarketsScreen() {
  const { styles } = useAppTheme();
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
          <Text style={styles.screenTitle}>Markets</Text>
          <Text style={styles.screenSubtitle}>
            Discover livestock, crops, and seeds
          </Text>
        </View>
      }
    >
      <View style={styles.pillRow}>
        {MARKET_CATEGORIES.map((category) => {
          const isActive = category === selectedCategory;
          return (
            <Pressable
              key={category}
              onPress={() => setSelectedCategory(category)}
              style={[styles.pill, isActive ? styles.pillActive : null]}
            >
              <Text
                style={[
                  styles.pillText,
                  isActive ? styles.pillTextActive : null,
                ]}
              >
                {category}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.marketListContainer}>
        <FlashList
          data={visibleItems}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          ItemSeparatorComponent={MarketListSeparator}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.headerRow}>
                <View>
                  <Text style={styles.sectionTitle}>{item.name}</Text>
                  <Text style={styles.mutedText}>
                    {item.symbol} • {item.category} (Preview)
                  </Text>
                </View>
                <Text
                  selectable
                  style={[styles.sectionTitle, styles.tabularNumber]}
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
