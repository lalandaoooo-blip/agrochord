import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import { Image } from 'expo-image';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Plus,
} from 'lucide-react-native';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PlayChallengesSheet } from '@/components/mini-farm/play-challenges-sheet';
import {
  Play3dCoinIcon,
  Play3dStarIcon,
  Play3dTrophyIcon,
} from '@/components/mini-farm/play-3d-icons';
import { Play3dCard } from '@/components/mini-farm/play-3d-primitives';
import { PLAY_IMAGES } from '@/constants/play-images';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { useAgrochordPlay } from '@/hooks/use-mini-farm-game';

function createAgrochordPlayHomeStyles(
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
    backButton: {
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
    headerSpacer: {
      width: 40,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xxs,
      paddingBottom: AGROCHORD_SPACING.lg,
      gap: AGROCHORD_SPACING.md,
    },
    heroHeadingBlock: {
      alignItems: 'center' as const,
      gap: 3,
      paddingTop: AGROCHORD_SPACING.xxs,
    },
    heroHeading: {
      fontSize: 28,
      lineHeight: 34,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      textAlign: 'center' as const,
      letterSpacing: -0.4,
    },
    heroSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md - 1,
      lineHeight: 21,
      color: colors.textSecondary,
      textAlign: 'center' as const,
    },
    hudRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs + 2,
    },
    levelPillCard: {
      flex: 1.55,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 8,
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.pill,
      borderWidth: 1,
      borderColor: colors.border,
      borderBottomWidth: 3.5,
      borderBottomColor: isDark ? '#060A08' : '#CBD8BE',
      paddingVertical: 8,
      paddingHorizontal: 11,
      boxShadow: isDark
        ? '0 3px 10px rgba(0, 0, 0, 0.28)'
        : '0 3px 10px rgba(16, 61, 43, 0.08)',
    },
    levelMetaBlock: {
      flex: 1,
      gap: 4,
    },
    levelTopLine: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: 4,
    },
    levelLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 15,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    xpFractionLabel: {
      fontSize: 11,
      lineHeight: 14,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textSecondary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    xpTrack: {
      width: '100%' as const,
      height: 7,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surfaceSecondary,
      overflow: 'hidden' as const,
    },
    xpFill: {
      height: '100%' as const,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.success,
    },
    coinsPillCard: {
      flex: 1,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.pill,
      borderWidth: 1,
      borderColor: colors.border,
      borderBottomWidth: 3.5,
      borderBottomColor: isDark ? '#060A08' : '#CBD8BE',
      paddingVertical: 9,
      paddingLeft: 11,
      paddingRight: 8,
      boxShadow: isDark
        ? '0 3px 10px rgba(0, 0, 0, 0.28)'
        : '0 3px 10px rgba(16, 61, 43, 0.08)',
    },
    coinsValueGroup: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 6,
    },
    coinsValueText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md - 1,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    plusCircle: {
      width: 26,
      height: 26,
      borderRadius: 13,
      backgroundColor: colors.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    cardsColumnStack: {
      flex: 1,
      gap: AGROCHORD_SPACING.md,
    },
    modeCardInner: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm + 2,
      padding: AGROCHORD_SPACING.sm,
    },
    modeCardImageFrame: {
      width: '43%' as const,
      height: '100%' as const,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      overflow: 'hidden' as const,
      backgroundColor: colors.surfaceSecondary,
    },
    modeCardImage: {
      width: '100%' as const,
      height: '100%' as const,
    },
    modeCardBody: {
      flex: 1,
      gap: AGROCHORD_SPACING.xs,
      paddingRight: AGROCHORD_SPACING.xxs,
      justifyContent: 'center' as const,
    },
    modeCardTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xl - 1,
      lineHeight: 26,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    modeCardDesc: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 19,
      color: colors.textSecondary,
    },
    modeCtaButton: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      alignSelf: 'flex-start' as const,
      gap: 8,
      paddingVertical: 10,
      paddingHorizontal: 22,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
      borderBottomWidth: 2.5,
      borderBottomColor: isDark ? '#B8840E' : colors.brandDeep,
      marginTop: AGROCHORD_SPACING.xxs,
    },
    modeCtaText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
    challengeBannerInner: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
      paddingVertical: AGROCHORD_SPACING.sm + 2,
      paddingHorizontal: AGROCHORD_SPACING.md,
    },
    trophyWrap: {
      width: 44,
      height: 44,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    challengeBody: {
      flex: 1,
      gap: 4,
    },
    challengeHeaderRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 6,
    },
    challengeTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    challengeBadgeDot: {
      width: 7,
      height: 7,
      borderRadius: 3.5,
      backgroundColor: colors.accent,
    },
    challengeSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      color: colors.textSecondary,
    },
    challengeProgressRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
      marginTop: 2,
    },
    challengeTrack: {
      flex: 1,
      height: 7,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surfaceSecondary,
      overflow: 'hidden' as const,
    },
    challengeFill: {
      height: '100%' as const,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.success,
    },
    challengeCountText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 15,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    toastPill: {
      backgroundColor: colors.successSoft,
      borderWidth: 1,
      borderColor: colors.success,
      borderRadius: AGROCHORD_RADII.pill,
      paddingVertical: 7,
      paddingHorizontal: AGROCHORD_SPACING.md,
      alignSelf: 'center' as const,
    },
    toastText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
  };
}

export default function AgrochordPlayScreen() {
  const router = useRouter();
  const { height: windowHeight } = useWindowDimensions();
  const { colors, isDark } = useAppTheme();
  const styles = useThemedStyles(createAgrochordPlayHomeStyles);
  const game = useAgrochordPlay();
  const [challengesSheetOpen, setChallengesSheetOpen] = useState(false);

  const modeCardMinHeight = Math.round(
    Math.min(232, Math.max(158, (windowHeight - 410) * 0.48)),
  );

  const primaryChallengeRatio = game.primaryChallenge
    ? Math.min(
        1,
        game.primaryChallenge.currentCount /
          Math.max(1, game.primaryChallenge.targetCount),
      )
    : 0;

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
            accessibilityLabel="Back from Agrochord Play"
            style={({ pressed }) => [
              styles.backButton,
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
            Agrochord Play
          </Text>

          <View style={styles.headerSpacer} />
        </View>
      </SafeAreaView>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroHeadingBlock}>
          <Text style={styles.heroHeading}>Grow. Farm. Earn.</Text>
          <Text style={styles.heroSubtitle}>Your virtual farm, your way!</Text>
        </View>

        {game.toastMessage ? (
          <View style={styles.toastPill}>
            <Text style={styles.toastText}>{game.toastMessage}</Text>
          </View>
        ) : null}

        <View style={styles.hudRow}>
          <View style={styles.levelPillCard}>
            <Play3dStarIcon size={28} />

            <View style={styles.levelMetaBlock}>
              <View style={styles.levelTopLine}>
                <Text style={styles.levelLabel}>
                  Lv.{game.farmLevelInfo.currentLevel.level}
                </Text>
                <Text style={styles.xpFractionLabel}>
                  {game.farmLevelInfo.currentLevel.nextLevelXp === null
                    ? 'Max XP'
                    : `${game.farmLevelInfo.xpIntoLevel} / ${game.farmLevelInfo.xpSpan} XP`}
                </Text>
              </View>
              <View style={styles.xpTrack}>
                <View
                  style={[
                    styles.xpFill,
                    {
                      width: `${Math.round(game.farmLevelInfo.progress * 100)}%`,
                    },
                  ]}
                />
              </View>
            </View>
          </View>

          <Pressable
            onPress={() => setChallengesSheetOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Open free coin challenges"
            style={styles.coinsPillCard}
          >
            <View style={styles.coinsValueGroup}>
              <Play3dCoinIcon size={24} />
              <Text style={styles.coinsValueText}>
                {game.coins.toLocaleString()}
              </Text>
            </View>
            <View style={styles.plusCircle}>
              <Plus color={colors.textOnPrimary} size={15} strokeWidth={2.8} />
            </View>
          </Pressable>
        </View>

        <View style={styles.cardsColumnStack}>
          <Play3dCard
            onPress={() => router.push({ pathname: '/mini-farm/tap-to-grow' })}
            style={{
              flex: 1,
              minHeight: modeCardMinHeight,
              maxHeight: 244,
            }}
            contentStyle={styles.modeCardInner}
          >
            <View
              style={[
                styles.modeCardImageFrame,
                { minHeight: modeCardMinHeight - 24 },
              ]}
            >
              <Image
                source={PLAY_IMAGES['play-chicken-hero']}
                style={styles.modeCardImage}
                contentFit="cover"
              />
            </View>

            <View style={styles.modeCardBody}>
              <Text style={styles.modeCardTitle}>Tap to Grow</Text>
              <Text style={styles.modeCardDesc}>
                Feed, water and level up your animals and crops.
              </Text>
              <View style={styles.modeCtaButton}>
                <Text style={styles.modeCtaText}>Play</Text>
                <ArrowRight
                  color={colors.textOnPrimary}
                  size={16}
                  strokeWidth={2.4}
                />
              </View>
            </View>
          </Play3dCard>

          <Play3dCard
            onPress={() => router.push({ pathname: '/mini-farm/farm-yard' })}
            style={{
              flex: 1,
              minHeight: modeCardMinHeight,
              maxHeight: 244,
            }}
            contentStyle={styles.modeCardInner}
          >
            <View
              style={[
                styles.modeCardImageFrame,
                { minHeight: modeCardMinHeight - 24 },
              ]}
            >
              <Image
                source={PLAY_IMAGES['play-farm-yard']}
                style={styles.modeCardImage}
                contentFit="cover"
              />
            </View>

            <View style={styles.modeCardBody}>
              <Text style={styles.modeCardTitle}>Farm Yard</Text>
              <Text style={styles.modeCardDesc}>
                Plant crops, raise livestock and manage your farm.
              </Text>
              <View style={styles.modeCtaButton}>
                <Text style={styles.modeCtaText}>Enter</Text>
                <ArrowRight
                  color={colors.textOnPrimary}
                  size={16}
                  strokeWidth={2.4}
                />
              </View>
            </View>
          </Play3dCard>
        </View>

        {game.primaryChallenge ? (
          <Play3dCard
            onPress={() => setChallengesSheetOpen(true)}
            faceBackgroundColor={isDark ? colors.surface : '#FAF9F0'}
            contentStyle={styles.challengeBannerInner}
          >
            <View style={styles.trophyWrap}>
              <Play3dTrophyIcon size={36} />
            </View>

            <View style={styles.challengeBody}>
              <View style={styles.challengeHeaderRow}>
                <Text style={styles.challengeTitle}>Daily Challenge</Text>
                {game.claimableChallengesCount > 0 ||
                !game.streakClaimedToday ? (
                  <View style={styles.challengeBadgeDot} />
                ) : null}
              </View>
              <Text style={styles.challengeSubtitle}>
                {game.primaryChallenge.description}
              </Text>
              <View style={styles.challengeProgressRow}>
                <View style={styles.challengeTrack}>
                  <View
                    style={[
                      styles.challengeFill,
                      { width: `${Math.round(primaryChallengeRatio * 100)}%` },
                    ]}
                  />
                </View>
                <Text style={styles.challengeCountText}>
                  {game.primaryChallenge.currentCount} /{' '}
                  {game.primaryChallenge.targetCount}
                </Text>
              </View>
            </View>

            <ChevronRight
              color={colors.textSecondary}
              size={20}
              strokeWidth={2.2}
            />
          </Play3dCard>
        ) : null}
      </ScrollView>

      <PlayChallengesSheet
        visible={challengesSheetOpen}
        challenges={game.challenges}
        streakDay={game.streakDay}
        streakClaimedToday={game.streakClaimedToday}
        onClose={() => setChallengesSheetOpen(false)}
        onClaimChallenge={game.claimChallenge}
        onClaimStreak={game.claimDailyStreak}
      />
    </View>
  );
}
