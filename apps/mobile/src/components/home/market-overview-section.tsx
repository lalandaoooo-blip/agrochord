import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { formatNaira, type MarketOverviewItem } from '@agrochord/types';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { ArrowRight, BarChart2 } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SparklineChart } from '@/components/sparkline-chart';
import { ASSET_IMAGES } from '@/constants/asset-images';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

interface MarketOverviewSectionProps {
  items: readonly MarketOverviewItem[];
}

function createMarketSectionStyles(colors: AgrochordThemeColors) {
  return {
    section: {
      gap: AGROCHORD_SPACING.sm,
    },
    headerRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    titleRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    sectionTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    viewAllButton: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
    },
    viewAllText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
    },
    horizontalListContent: {
      gap: AGROCHORD_SPACING.sm,
      paddingRight: AGROCHORD_SPACING.xxs,
    },
    assetCard: {
      width: 176,
      backgroundColor: colors.surfaceSecondary,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.xs + 2,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs + 2,
      boxShadow: '0 2px 8px rgba(16, 61, 43, 0.05)',
    },
    thumbnail: {
      width: 50,
      height: 62,
      borderRadius: AGROCHORD_RADII.sm + 2,
      backgroundColor: colors.surfaceSecondary,
    },
    infoColumn: {
      flex: 1,
      gap: 2,
    },
    assetName: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 15,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: colors.textSecondary,
    },
    assetPrice: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    deltaAndChartRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      marginTop: 2,
    },
    changeText: {
      fontSize: 11,
      lineHeight: 14,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    changeTextNegative: {
      fontSize: 11,
      lineHeight: 14,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.error,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
  };
}

export function MarketOverviewSection({ items }: MarketOverviewSectionProps) {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const marketStyles = useThemedStyles(createMarketSectionStyles);
  const iconColor = isDark ? colors.accent : colors.brandForest;

  return (
    <View style={marketStyles.section}>
      <View style={marketStyles.headerRow}>
        <View style={marketStyles.titleRow}>
          <BarChart2 color={iconColor} size={18} strokeWidth={2.4} />
          <Text style={marketStyles.sectionTitle}>Market Overview</Text>
        </View>

        <Pressable
          onPress={() => router.navigate('/markets')}
          style={marketStyles.viewAllButton}
        >
          <Text style={marketStyles.viewAllText}>View All</Text>
          <ArrowRight color={colors.success} size={14} strokeWidth={2.4} />
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={marketStyles.horizontalListContent}
      >
        {items.map((item) => {
          const hasTrend = item.changePercent !== 0;
          const isPositive = item.changePercent > 0;
          const trendColor = isPositive ? colors.success : colors.error;

          return (
            <Pressable
              key={item.id}
              onPress={() =>
                router.push({
                  pathname: '/asset/[id]',
                  params: {
                    id: item.id === 'farmland' ? 'land-standard' : item.id,
                  },
                })
              }
              style={marketStyles.assetCard}
            >
              <Image
                source={ASSET_IMAGES[item.imageKey]}
                style={marketStyles.thumbnail}
                contentFit="cover"
              />
              <View style={marketStyles.infoColumn}>
                <Text style={marketStyles.assetName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text selectable style={marketStyles.assetPrice} numberOfLines={1}>
                  {formatNaira(item.unitPriceKobo).replace('.00', '')}
                </Text>
                {hasTrend ? (
                  <View style={marketStyles.deltaAndChartRow}>
                    <Text
                      style={
                        isPositive
                          ? marketStyles.changeText
                          : marketStyles.changeTextNegative
                      }
                    >
                      {isPositive
                        ? `▲ +${item.changePercent.toFixed(1)}%`
                        : `▼ ${item.changePercent.toFixed(1)}%`}
                    </Text>
                    <SparklineChart
                      points={item.sparklinePoints}
                      width={42}
                      height={16}
                      strokeColor={trendColor}
                      strokeWidth={1.8}
                    />
                  </View>
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
