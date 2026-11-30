import {
  AGROCHORD_SPACING,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { StatusBar } from 'expo-status-bar';
import { ScrollView, View } from 'react-native';
import { FeaturedAssetCarousel } from '@/components/home/featured-asset-carousel';
import { HoldingsPreviewSection } from '@/components/home/holdings-preview-section';
import {
  HomePortfolioHero,
  HomeTopBar,
} from '@/components/home/home-portfolio-header';
import { MarketOverviewSection } from '@/components/home/market-overview-section';
import { QuickActionsRow } from '@/components/home/quick-actions-row';
import { useThemedStyles } from '@/hooks/use-app-theme';
import { useHomeDashboard } from '@/hooks/use-home-dashboard';

function createHomeScreenStyles(colors: AgrochordThemeColors) {
  return {
    screenContainer: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      paddingBottom: AGROCHORD_SPACING.xxl + 10,
      gap: AGROCHORD_SPACING.md + 2,
    },
    bodySection: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.lg,
    },
  };
}

export default function HomeScreen() {
  const homeStyles = useThemedStyles(createHomeScreenStyles);
  const {
    dashboard,
    activeSnapshot,
    isBalanceHidden,
    toggleBalanceVisibility,
    selectedTimeframe,
    cycleTimeframe,
    activeFeaturedIndex,
    setActiveFeaturedIndex,
  } = useHomeDashboard();

  return (
    <View style={homeStyles.screenContainer}>
      <StatusBar style="light" />
      <HomeTopBar
        unreadNotificationsCount={dashboard.unreadNotificationsCount}
      />

      <ScrollView
        contentContainerStyle={homeStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <HomePortfolioHero
          snapshot={activeSnapshot}
          selectedTimeframe={selectedTimeframe}
          isBalanceHidden={isBalanceHidden}
          onToggleBalance={toggleBalanceVisibility}
          onCycleTimeframe={cycleTimeframe}
        />

        <View style={homeStyles.bodySection}>
          <QuickActionsRow />

          <FeaturedAssetCarousel
            slides={dashboard.featuredSlides}
            activeIndex={activeFeaturedIndex}
            onChangeIndex={setActiveFeaturedIndex}
          />

          <MarketOverviewSection items={dashboard.marketOverview} />

          <HoldingsPreviewSection holdings={dashboard.holdings} />
        </View>
      </ScrollView>
    </View>
  );
}
