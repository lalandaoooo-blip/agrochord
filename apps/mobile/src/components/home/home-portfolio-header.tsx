import {
  AGROCHORD_PALETTE,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import type {
  PortfolioSnapshot,
  PortfolioTimeframe,
} from '@agrochord/types';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Bell, User } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PortfolioValueCard } from '@/components/shared/portfolio-value-card';
import { ASSET_IMAGES } from '@/constants/asset-images';
import { useThemedStyles } from '@/hooks/use-app-theme';

interface HomeTopBarProps {
  unreadNotificationsCount: number;
}

interface HomePortfolioHeroProps {
  snapshot: PortfolioSnapshot;
  selectedTimeframe: PortfolioTimeframe;
  isBalanceHidden: boolean;
  onToggleBalance: () => void;
  onCycleTimeframe: () => void;
}

function createHeaderStyles(colors: AgrochordThemeColors) {
  return {
    stickyTopSafeArea: {
      backgroundColor: colors.brandForest,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingBottom: AGROCHORD_SPACING.sm,
      zIndex: 10,
    },
    topBar: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      paddingTop: AGROCHORD_SPACING.xs,
    },
    brandRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs + 2,
    },
    logoCircle: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: colors.brandDeep,
      overflow: 'hidden' as const,
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.14)',
    },
    logoImage: {
      width: 34,
      height: 34,
    },
    brandTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xl,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xl,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: '#FFFFFF',
      letterSpacing: -0.3,
    },
    topRightActions: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    iconCircleButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.12)',
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    badgeDot: {
      position: 'absolute' as const,
      top: -2,
      right: -2,
      minWidth: 17,
      height: 17,
      borderRadius: 9,
      backgroundColor: colors.error,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      paddingHorizontal: 4,
      borderWidth: 1.5,
      borderColor: colors.brandForest,
    },
    badgeText: {
      fontSize: 10,
      lineHeight: 12,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: '#FFFFFF',
    },
    avatarCircle: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: AGROCHORD_PALETTE.softSage,
      borderWidth: 1.5,
      borderColor: 'rgba(255, 255, 255, 0.35)',
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    heroWrapper: {
      position: 'relative' as const,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xxs,
    },
    headerBackdrop: {
      position: 'absolute' as const,
      top: -2,
      left: 0,
      right: 0,
      bottom: 18,
      backgroundColor: colors.brandForest,
      borderBottomLeftRadius: 30,
      borderBottomRightRadius: 30,
    },
  };
}

export function HomeTopBar({ unreadNotificationsCount }: HomeTopBarProps) {
  const router = useRouter();
  const headerStyles = useThemedStyles(createHeaderStyles);

  return (
    <SafeAreaView edges={['top']} style={headerStyles.stickyTopSafeArea}>
      <View style={headerStyles.topBar}>
        <View style={headerStyles.brandRow}>
          <View style={headerStyles.logoCircle}>
            <Image
              source={ASSET_IMAGES['agrochord-logo']}
              style={headerStyles.logoImage}
              contentFit="cover"
            />
          </View>
          <Text style={headerStyles.brandTitle}>Agrochord</Text>
        </View>

        <View style={headerStyles.topRightActions}>
          <Pressable
            onPress={() => router.push('/notifications')}
            style={headerStyles.iconCircleButton}
            accessibilityLabel="Notifications"
          >
            <Bell color="#FFFFFF" size={18} />
            {unreadNotificationsCount > 0 ? (
              <View style={headerStyles.badgeDot}>
                <Text style={headerStyles.badgeText}>
                  {unreadNotificationsCount}
                </Text>
              </View>
            ) : null}
          </Pressable>

          <Pressable
            onPress={() => router.push('/profile')}
            accessibilityLabel="Profile"
          >
            <View style={headerStyles.avatarCircle}>
              <User color={AGROCHORD_PALETTE.forestGreen} size={18} />
            </View>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

export function HomePortfolioHero({
  snapshot,
  selectedTimeframe,
  isBalanceHidden,
  onToggleBalance,
  onCycleTimeframe,
}: HomePortfolioHeroProps) {
  const headerStyles = useThemedStyles(createHeaderStyles);

  return (
    <View style={headerStyles.heroWrapper}>
      <View style={headerStyles.headerBackdrop} pointerEvents="none" />

      <PortfolioValueCard
        snapshot={snapshot}
        selectedTimeframe={selectedTimeframe}
        isBalanceHidden={isBalanceHidden}
        onToggleBalance={onToggleBalance}
        onCycleTimeframe={onCycleTimeframe}
      />
    </View>
  );
}
