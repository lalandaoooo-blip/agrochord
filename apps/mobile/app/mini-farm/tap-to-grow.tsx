import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import type { PlayCompanionId, PlayFloatingXp } from '@agrochord/types';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ChevronLeft, Droplets, Info, Wheat } from 'lucide-react-native';
import { memo, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PlayCompanionPortfolioSheet } from '@/components/mini-farm/play-challenges-sheet';
import {
  Play3dCoinIcon,
  Play3dEggIcon,
  Play3dSproutIcon,
} from '@/components/mini-farm/play-3d-icons';
import {
  Play3dAvatarRing,
  Play3dButton,
  Play3dLevelPill,
} from '@/components/mini-farm/play-3d-primitives';
import { PLAY_IMAGES } from '@/constants/play-images';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { useAgrochordPlay } from '@/hooks/use-mini-farm-game';

interface RisingXpChipProps {
  item: PlayFloatingXp;
}

const RisingXpChip = memo(function RisingXpChip({ item }: RisingXpChipProps) {
  const { colors } = useAppTheme();
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const floatAnim = Animated.parallel([
      Animated.timing(translateY, {
        toValue: -64,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.delay(350),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 450,
          useNativeDriver: true,
        }),
      ]),
    ]);

    floatAnim.start();
    return () => {
      floatAnim.stop();
    };
  }, [opacity, translateY]);

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        bottom: 44,
        alignSelf: 'center',
        marginLeft: item.offsetX,
        backgroundColor: colors.accent,
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: AGROCHORD_RADII.pill,
        transform: [{ translateY }],
        opacity,
        boxShadow: '0 4px 10px rgba(0, 0, 0, 0.22)',
      }}
    >
      <Text
        style={{
          fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
          lineHeight: 16,
          fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
          color: colors.textOnAccent,
        }}
      >
        {item.label}
      </Text>
    </Animated.View>
  );
});

function createTapToGrowStyles(
  colors: AgrochordThemeColors,
  mode: ResolvedTheme,
) {
  const isDark = mode === 'dark';

  return {
    screenContainer: {
      flex: 1,
      backgroundColor: colors.background,
    },
    topSafeArea: {
      backgroundColor: colors.background,
    },
    headerBar: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingVertical: AGROCHORD_SPACING.xs + 2,
    },
    headerActionButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    headerTitle: {
      flex: 1,
      textAlign: 'center' as const,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg + 1,
      lineHeight: 26,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    selectorScroll: {
      maxHeight: 102,
      flexGrow: 0,
    },
    selectorContent: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xxs,
      paddingBottom: AGROCHORD_SPACING.sm,
      gap: AGROCHORD_SPACING.md,
      alignItems: 'center' as const,
    },
    avatarChip: {
      alignItems: 'center' as const,
      gap: 4,
    },
    avatarImage: {
      width: '100%' as const,
      height: '100%' as const,
    },
    avatarLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: colors.textSecondary,
    },
    avatarLabelSelected: {
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    heroStageWrapper: {
      paddingHorizontal: AGROCHORD_SPACING.md,
    },
    heroImageFrame: {
      width: '100%' as const,
      borderRadius: AGROCHORD_RADII.xl,
      borderCurve: 'continuous' as const,
      overflow: 'hidden' as const,
      backgroundColor: colors.surfaceSecondary,
      position: 'relative' as const,
    },
    heroImageAnimatedFill: {
      width: '100%' as const,
      height: '100%' as const,
    },
    heroImage: {
      width: '100%' as const,
      height: '100%' as const,
    },
    levelPillPositioner: {
      position: 'absolute' as const,
      top: 14,
      right: 14,
    },
    bottomSheetSurface: {
      flex: 1,
      marginTop: -22,
      backgroundColor: colors.surface,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      borderTopWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: AGROCHORD_SPACING.lg,
      paddingTop: AGROCHORD_SPACING.md + 2,
      paddingBottom: AGROCHORD_SPACING.md,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    companionNameTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xl + 2,
      lineHeight: 30,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      textAlign: 'center' as const,
    },
    xpProgressRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    xpBarTrack: {
      flex: 1,
      height: 11,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surfaceSecondary,
      overflow: 'hidden' as const,
    },
    xpBarFill: {
      height: '100%' as const,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.success,
    },
    xpValueText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    careButtonContentRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: 10,
    },
    careButtonTextStack: {
      alignItems: 'center' as const,
    },
    careButtonTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
    careButtonSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 15,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textOnPrimary,
      opacity: 0.85,
    },
    rewardPreviewCard: {
      backgroundColor: isDark ? colors.surfaceSecondary : '#F6F4E8',
      borderRadius: AGROCHORD_RADII.xl,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      paddingVertical: AGROCHORD_SPACING.sm + 2,
      paddingHorizontal: AGROCHORD_SPACING.md,
      alignItems: 'center' as const,
      gap: 8,
    },
    rewardHeaderText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 17,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textSecondary,
    },
    rewardContentRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: 10,
    },
    rewardDetailText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 21,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    dotsRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 6,
      marginTop: 2,
    },
    dotItem: {
      width: 7,
      height: 7,
      borderRadius: 3.5,
      backgroundColor: colors.border,
    },
    dotItemActive: {
      width: 16,
      backgroundColor: colors.success,
    },
    toastBanner: {
      position: 'absolute' as const,
      top: 12,
      alignSelf: 'center' as const,
      backgroundColor: colors.brandDeep,
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: AGROCHORD_RADII.pill,
    },
    toastBannerText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: '#FFFFFF',
    },
  };
}

export default function TapToGrowScreen() {
  const router = useRouter();
  const { height: windowHeight } = useWindowDimensions();
  const { companionId } = useLocalSearchParams<{ companionId?: string }>();
  const { colors, isDark } = useAppTheme();
  const styles = useThemedStyles(createTapToGrowStyles);
  const game = useAgrochordPlay();

  const [rewardTierIndex, setRewardTierIndex] = useState(0);
  const [portfolioSheetOpen, setPortfolioSheetOpen] = useState(false);
  const heroScale = useRef(new Animated.Value(1)).current;

  const responsiveHeroHeight = Math.round(
    Math.min(340, Math.max(248, windowHeight * 0.34)),
  );

  useEffect(() => {
    if (
      companionId === 'chicken' ||
      companionId === 'goat' ||
      companionId === 'maize' ||
      companionId === 'tomato' ||
      companionId === 'cattle'
    ) {
      game.selectCompanion(companionId as PlayCompanionId);
    }
  }, [companionId, game.selectCompanion]);

  const companion = game.selectedCompanion;
  if (!companion) {
    return null;
  }

  const xpProgress = Math.min(
    1,
    companion.xp / Math.max(1, companion.xpToNextLevel),
  );

  const handleCareTap = () => {
    heroScale.stopAnimation();
    heroScale.setValue(0.96);
    Animated.spring(heroScale, {
      toValue: 1,
      speed: 24,
      bounciness: 9,
      useNativeDriver: true,
    }).start();
    game.triggerCompanionCare();
  };

  const handleCycleRewardPreview = () => {
    setRewardTierIndex((previous) => (previous + 1) % 3);
  };

  const activeRewardLabel =
    companion.nextTierRewards[rewardTierIndex] ?? companion.nextTierRewards[0];

  const handleOpenRealHolding = (holdingId: string) => {
    setPortfolioSheetOpen(false);
    router.push({
      pathname: '/holding/[id]',
      params: { id: holdingId },
    });
  };

  return (
    <View style={styles.screenContainer}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <SafeAreaView edges={['top']} style={styles.topSafeArea}>
        <View style={styles.headerBar}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Back from Tap to Grow"
            style={({ pressed }) => [
              styles.headerActionButton,
              pressed ? { opacity: 0.7 } : null,
            ]}
          >
            <ChevronLeft
              color={colors.textPrimary}
              size={24}
              strokeWidth={2.2}
            />
          </Pressable>

          <Text numberOfLines={1} style={styles.headerTitle}>
            Tap to Grow
          </Text>

          {companion.linkedHoldingId ? (
            <Pressable
              onPress={() => setPortfolioSheetOpen(true)}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={`View real portfolio link for ${companion.name}`}
              style={styles.headerActionButton}
            >
              <Info color={colors.textSecondary} size={20} strokeWidth={2.1} />
            </Pressable>
          ) : (
            <View style={styles.headerActionButton} />
          )}
        </View>
      </SafeAreaView>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.selectorScroll}
        contentContainerStyle={styles.selectorContent}
      >
        {game.companions.map((companionItem) => {
          const isSelected = companionItem.id === companion.id;
          return (
            <Pressable
              key={companionItem.id}
              onPress={() => {
                setRewardTierIndex(0);
                game.selectCompanion(companionItem.id);
              }}
              style={styles.avatarChip}
            >
              <Play3dAvatarRing active={isSelected} size={68}>
                <Image
                  source={PLAY_IMAGES[companionItem.imageKey]}
                  style={styles.avatarImage}
                  contentFit="cover"
                />
              </Play3dAvatarRing>
              <Text
                style={[
                  styles.avatarLabel,
                  isSelected ? styles.avatarLabelSelected : null,
                ]}
              >
                {companionItem.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.heroStageWrapper}>
        <Pressable
          onPress={handleCareTap}
          style={[styles.heroImageFrame, { height: responsiveHeroHeight }]}
        >
          <Animated.View
            style={[
              styles.heroImageAnimatedFill,
              { transform: [{ scale: heroScale }] },
            ]}
          >
            <Image
              source={PLAY_IMAGES[companion.imageKey]}
              style={styles.heroImage}
              contentFit="cover"
            />
          </Animated.View>

          <View style={styles.levelPillPositioner}>
            <Play3dLevelPill level={companion.level} />
          </View>

          {game.toastMessage ? (
            <View style={styles.toastBanner}>
              <Text style={styles.toastBannerText}>{game.toastMessage}</Text>
            </View>
          ) : null}

          {game.floatingXpItems.map((xpItem) => (
            <RisingXpChip key={xpItem.id} item={xpItem} />
          ))}
        </Pressable>
      </View>

      <SafeAreaView edges={['bottom']} style={styles.bottomSheetSurface}>
        <View style={{ gap: AGROCHORD_SPACING.sm }}>
          <Text style={styles.companionNameTitle}>{companion.name}</Text>

          <View style={styles.xpProgressRow}>
            <View style={styles.xpBarTrack}>
              <View
                style={[
                  styles.xpBarFill,
                  { width: `${Math.round(xpProgress * 100)}%` },
                ]}
              />
            </View>
            <Text style={styles.xpValueText}>
              {companion.xp} / {companion.xpToNextLevel} XP
            </Text>
          </View>
        </View>

        <Play3dButton
          onPress={handleCareTap}
          variant="green"
          height={62}
          accessibilityLabel={`${companion.careVerb} ${companion.name}`}
        >
          <View style={styles.careButtonContentRow}>
            {companion.careVerb === 'Feed' ? (
              <Wheat color={colors.textOnPrimary} size={22} strokeWidth={2.2} />
            ) : (
              <Droplets
                color={colors.textOnPrimary}
                size={22}
                strokeWidth={2.2}
              />
            )}
            <View style={styles.careButtonTextStack}>
              <Text style={styles.careButtonTitle}>
                {companion.careVerb} {companion.name}
              </Text>
              <Text style={styles.careButtonSubtitle}>
                +{companion.careXp} XP
              </Text>
            </View>
          </View>
        </Play3dButton>

        <Pressable
          onPress={handleCycleRewardPreview}
          style={styles.rewardPreviewCard}
        >
          <Text style={styles.rewardHeaderText}>{companion.rewardTitle}</Text>

          <View style={styles.rewardContentRow}>
            {companion.rewardIcon === 'egg' ? (
              <Play3dEggIcon size={32} />
            ) : companion.rewardIcon === 'coin' ? (
              <Play3dCoinIcon size={28} />
            ) : (
              <Play3dSproutIcon size={30} />
            )}
            <Text style={styles.rewardDetailText}>{activeRewardLabel}</Text>
          </View>

          <View style={styles.dotsRow}>
            {[0, 1, 2].map((dotIndex) => (
              <View
                key={dotIndex}
                style={[
                  styles.dotItem,
                  dotIndex === rewardTierIndex ? styles.dotItemActive : null,
                ]}
              />
            ))}
          </View>
        </Pressable>
      </SafeAreaView>

      <PlayCompanionPortfolioSheet
        companion={portfolioSheetOpen ? companion : null}
        onClose={() => setPortfolioSheetOpen(false)}
        onOpenRealHolding={handleOpenRealHolding}
      />
    </View>
  );
}
