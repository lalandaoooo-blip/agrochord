import {
  AGROCHORD_PALETTE,
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import type { PortfolioFilter } from '@agrochord/types';
import { useRouter } from 'expo-router';
import { Bell } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemedStyles } from '@/hooks/use-app-theme';
import { PORTFOLIO_FILTERS } from '@/hooks/use-portfolio';

interface PortfolioTopBarProps {
  unreadNotificationsCount: number;
  selectedFilter: PortfolioFilter;
  onSelectFilter: (filter: PortfolioFilter) => void;
}

function createPortfolioTopBarStyles(colors: AgrochordThemeColors) {
  return {
    stickySafeArea: {
      backgroundColor: colors.brandForest,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingBottom: AGROCHORD_SPACING.sm,
      gap: AGROCHORD_SPACING.sm,
      zIndex: 10,
    },
    titleRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      paddingTop: AGROCHORD_SPACING.xs,
    },
    screenTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xxl - 2,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xxl - 2,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: AGROCHORD_PALETTE.white,
      letterSpacing: -0.3,
    },
    iconButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      position: 'relative' as const,
    },
    unreadDot: {
      position: 'absolute' as const,
      top: 6,
      right: 6,
      width: 9,
      height: 9,
      borderRadius: 5,
      backgroundColor: colors.error,
      borderWidth: 1.5,
      borderColor: colors.brandForest,
    },
    filterRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    filterTab: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingVertical: AGROCHORD_SPACING.xxs + 3,
      borderRadius: AGROCHORD_RADII.pill,
    },
    filterTabActive: {
      backgroundColor: AGROCHORD_PALETTE.softSage,
    },
    filterLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs + 2,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: AGROCHORD_PALETTE.sageBackground,
    },
    filterLabelActive: {
      color: AGROCHORD_PALETTE.forestGreen,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
    },
  };
}

export function PortfolioTopBar({
  unreadNotificationsCount,
  selectedFilter,
  onSelectFilter,
}: PortfolioTopBarProps) {
  const router = useRouter();
  const barStyles = useThemedStyles(createPortfolioTopBarStyles);

  return (
    <SafeAreaView edges={['top']} style={barStyles.stickySafeArea}>
      <View style={barStyles.titleRow}>
        <Text style={barStyles.screenTitle}>Portfolio</Text>

        <Pressable
          onPress={() => router.push('/notifications')}
          style={barStyles.iconButton}
          accessibilityLabel="Notifications"
        >
          <Bell color={AGROCHORD_PALETTE.white} size={21} />
          {unreadNotificationsCount > 0 ? (
            <View style={barStyles.unreadDot} />
          ) : null}
        </Pressable>
      </View>

      <View style={barStyles.filterRow}>
        {PORTFOLIO_FILTERS.map((filterOption) => {
          const isActive = filterOption === selectedFilter;
          return (
            <Pressable
              key={filterOption}
              onPress={() => onSelectFilter(filterOption)}
              style={[
                barStyles.filterTab,
                isActive ? barStyles.filterTabActive : null,
              ]}
            >
              <Text
                style={[
                  barStyles.filterLabel,
                  isActive ? barStyles.filterLabelActive : null,
                ]}
              >
                {filterOption}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}
