import {
  AGROCHORD_PALETTE,
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import {
  formatNaira,
  type PortfolioSnapshot,
  type PortfolioTimeframe,
} from '@agrochord/types';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import {
  ArrowUp,
  Bell,
  ChevronDown,
  Eye,
  EyeOff,
  User,
} from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SparklineChart } from '@/components/sparkline-chart';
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

const SPARKLINE_COLOR = '#35C96B';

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
    portfolioCard: {
      position: 'relative' as const,
      backgroundColor: colors.brandDeep,
      borderRadius: AGROCHORD_RADII.xl,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.12)',
      paddingHorizontal: AGROCHORD_SPACING.md + 2,
      paddingVertical: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.xs,
      overflow: 'hidden' as const,
      boxShadow: '0 8px 20px rgba(9, 47, 32, 0.24)',
    },
    cardTopRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    labelWithEye: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    portfolioLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: '#D5E2DA',
    },
    timeframePill: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
      paddingHorizontal: AGROCHORD_SPACING.sm,
      paddingVertical: 4,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.14)',
    },
    timeframeText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: '#FFFFFF',
    },
    portfolioAmount: {
      fontSize: 28,
      lineHeight: 34,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: '#FFFFFF',
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
      letterSpacing: -0.5,
    },
    deltaRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
      paddingRight: 126,
    },
    deltaPercentText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: SPARKLINE_COLOR,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    deltaAmountText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: '#E5EFE8',
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    chartOverlay: {
      position: 'absolute' as const,
      right: 12,
      bottom: 10,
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
            onPress={() =>
              router.push({
                pathname: '/hub/[feature]',
                params: { feature: 'notifications' },
              })
            }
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
            onPress={() => router.navigate('/settings')}
            accessibilityLabel="Profile and settings"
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

  const formattedTotal = isBalanceHidden
    ? '••••••••'
    : formatNaira(snapshot.totalValueKobo);
  const formattedGain = isBalanceHidden
    ? '(••••)'
    : `(+${formatNaira(snapshot.changeAmountKobo)})`;

  return (
    <View style={headerStyles.heroWrapper}>
      <View style={headerStyles.headerBackdrop} pointerEvents="none" />

      <View style={headerStyles.portfolioCard}>
        <View style={headerStyles.cardTopRow}>
          <Pressable
            onPress={onToggleBalance}
            style={headerStyles.labelWithEye}
            accessibilityLabel="Toggle portfolio balance visibility"
          >
            <Text style={headerStyles.portfolioLabel}>Total Portfolio Value</Text>
            {isBalanceHidden ? (
              <EyeOff color="#B5C8BC" size={15} />
            ) : (
              <Eye color="#B5C8BC" size={15} />
            )}
          </Pressable>

          <Pressable
            onPress={onCycleTimeframe}
            style={headerStyles.timeframePill}
            accessibilityLabel="Switch portfolio timeframe"
          >
            <Text style={headerStyles.timeframeText}>{selectedTimeframe}</Text>
            <ChevronDown color="#FFFFFF" size={14} />
          </Pressable>
        </View>

        <Text
          selectable
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.75}
          style={headerStyles.portfolioAmount}
        >
          {formattedTotal}
        </Text>

        <View style={headerStyles.deltaRow}>
          <ArrowUp color={SPARKLINE_COLOR} size={14} strokeWidth={2.6} />
          <Text numberOfLines={1} style={headerStyles.deltaPercentText}>
            +{snapshot.changePercent.toFixed(1)}%
          </Text>
          <Text numberOfLines={1} style={headerStyles.deltaAmountText}>
            {formattedGain}
          </Text>
        </View>

        <View style={headerStyles.chartOverlay} pointerEvents="none">
          <SparklineChart
            points={snapshot.sparklinePoints}
            width={122}
            height={54}
            strokeColor={SPARKLINE_COLOR}
            strokeWidth={2.5}
            showAreaFill
            showEndDot
          />
        </View>
      </View>
    </View>
  );
}
