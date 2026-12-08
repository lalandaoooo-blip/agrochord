import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import type { PlayPlotCropId } from '@agrochord/types';
import { Image } from 'expo-image';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Play3dSproutIcon } from '@/components/mini-farm/play-3d-icons';
import { Play3dLevelPill } from '@/components/mini-farm/play-3d-primitives';
import { YourPlotsSheet } from '@/components/mini-farm/your-plots-sheet';
import { PLAY_IMAGES } from '@/constants/play-images';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { useAgrochordPlay } from '@/hooks/use-mini-farm-game';

function createFarmYardStyles(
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
    dioramaViewport: {
      flex: 1,
      position: 'relative' as const,
      overflow: 'hidden' as const,
    },
    dioramaImage: {
      width: '100%' as const,
      height: '100%' as const,
    },
    topFloatingCard: {
      position: 'absolute' as const,
      top: AGROCHORD_SPACING.sm,
      left: AGROCHORD_SPACING.md,
      right: AGROCHORD_SPACING.md,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
      backgroundColor: isDark
        ? 'rgba(19, 26, 23, 0.92)'
        : 'rgba(255, 255, 255, 0.93)',
      borderRadius: AGROCHORD_RADII.xl,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 10,
      boxShadow: '0 6px 18px rgba(9, 47, 32, 0.16)',
    },
    farmThumbBox: {
      width: 54,
      height: 54,
      borderRadius: AGROCHORD_RADII.md,
      overflow: 'hidden' as const,
      backgroundColor: colors.surfaceSecondary,
    },
    farmThumbImage: {
      width: '100%' as const,
      height: '100%' as const,
    },
    floatingTitleGroup: {
      flex: 1,
      gap: 2,
    },
    floatingFarmTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    floatingFarmSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      color: colors.textSecondary,
    },
    coopHotspot: {
      position: 'absolute' as const,
      left: '10%' as const,
      top: '44%' as const,
      width: '34%' as const,
      height: '18%' as const,
    },
    maizeHotspot: {
      position: 'absolute' as const,
      right: '6%' as const,
      top: '43%' as const,
      width: '40%' as const,
      height: '18%' as const,
    },
    pastureHotspot: {
      position: 'absolute' as const,
      right: '8%' as const,
      top: '62%' as const,
      width: '44%' as const,
      height: '16%' as const,
    },
    bottomFloatingStack: {
      position: 'absolute' as const,
      left: AGROCHORD_SPACING.md,
      right: AGROCHORD_SPACING.md,
      bottom: AGROCHORD_SPACING.sm,
      gap: AGROCHORD_SPACING.xs + 2,
    },
    statsCard: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      backgroundColor: isDark
        ? 'rgba(19, 26, 23, 0.94)'
        : 'rgba(255, 255, 255, 0.96)',
      borderRadius: AGROCHORD_RADII.xl,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      borderBottomWidth: 3.5,
      borderBottomColor: isDark ? '#060A08' : '#CBD8BE',
      paddingVertical: AGROCHORD_SPACING.sm,
      paddingHorizontal: AGROCHORD_SPACING.xs,
      boxShadow: '0 6px 18px rgba(9, 47, 32, 0.18)',
    },
    statColumn: {
      flex: 1,
      alignItems: 'center' as const,
      gap: 3,
    },
    statAssetImage: {
      width: 38,
      height: 38,
    },
    statDivider: {
      width: 1,
      height: 44,
      backgroundColor: colors.border,
    },
    statCountText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    statLabelText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 15,
      color: colors.textSecondary,
    },
    managePlotsCtaCard: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
      backgroundColor: isDark
        ? 'rgba(27, 36, 32, 0.96)'
        : 'rgba(243, 248, 236, 0.96)',
      borderRadius: AGROCHORD_RADII.xl,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      borderBottomWidth: 3.5,
      borderBottomColor: isDark ? '#060A08' : '#CBD8BE',
      paddingVertical: AGROCHORD_SPACING.sm + 2,
      paddingHorizontal: AGROCHORD_SPACING.md,
      boxShadow: '0 6px 18px rgba(9, 47, 32, 0.16)',
    },
    sproutBadge: {
      width: 38,
      height: 38,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    managePlotsText: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
  };
}

export default function FarmYardScreen() {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const styles = useThemedStyles(createFarmYardStyles);
  const game = useAgrochordPlay();
  const [plotsSheetOpen, setPlotsSheetOpen] = useState(false);

  const handleOpenPlotDetail = (plotId: string) => {
    setPlotsSheetOpen(false);
    router.push({
      pathname: '/mini-farm/plot/[plotId]',
      params: { plotId },
    });
  };

  const handlePlantCrop = (plotId: string, cropId: PlayPlotCropId) => {
    const outcome = game.plantOnPlot(plotId, cropId);
    return outcome.ok;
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
            accessibilityLabel="Back from Farm Yard"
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
            Farm Yard
          </Text>

          <View style={styles.headerSpacer} />
        </View>
      </SafeAreaView>

      <View style={styles.dioramaViewport}>
        <Image
          source={PLAY_IMAGES['play-farm-yard']}
          style={styles.dioramaImage}
          contentFit="cover"
        />

        <Pressable
          onPress={() =>
            router.push({
              pathname: '/mini-farm/tap-to-grow',
              params: { companionId: 'chicken' },
            })
          }
          accessibilityRole="button"
          accessibilityLabel="Care for Chickens"
          style={styles.coopHotspot}
        />

        <Pressable
          onPress={() => handleOpenPlotDetail('plot-a1')}
          accessibilityRole="button"
          accessibilityLabel="Open Maize Plot A1"
          style={styles.maizeHotspot}
        />

        <Pressable
          onPress={() =>
            router.push({
              pathname: '/mini-farm/tap-to-grow',
              params: { companionId: 'cattle' },
            })
          }
          accessibilityRole="button"
          accessibilityLabel="Care for Cattle and Goat"
          style={styles.pastureHotspot}
        />

        <View style={styles.topFloatingCard}>
          <View style={styles.farmThumbBox}>
            <Image
              source={PLAY_IMAGES['play-farm-yard']}
              style={styles.farmThumbImage}
              contentFit="cover"
            />
          </View>

          <View style={styles.floatingTitleGroup}>
            <Text style={styles.floatingFarmTitle}>Farm Yard</Text>
            <Text numberOfLines={1} style={styles.floatingFarmSubtitle}>
              A thriving farm, one plot at a time!
            </Text>
          </View>

          <Play3dLevelPill level={game.farmLevelInfo.currentLevel.level} />
        </View>

        <SafeAreaView edges={['bottom']} style={styles.bottomFloatingStack}>
          <View style={styles.statsCard}>
            <Pressable
              onPress={() =>
                router.push({
                  pathname: '/mini-farm/tap-to-grow',
                  params: { companionId: 'chicken' },
                })
              }
              style={styles.statColumn}
            >
              <Image
                source={PLAY_IMAGES['play-cutout-chicken']}
                style={styles.statAssetImage}
                contentFit="contain"
              />
              <Text style={styles.statCountText}>2</Text>
              <Text style={styles.statLabelText}>Chickens</Text>
            </Pressable>

            <View style={styles.statDivider} />

            <Pressable
              onPress={() =>
                router.push({
                  pathname: '/mini-farm/tap-to-grow',
                  params: { companionId: 'cattle' },
                })
              }
              style={styles.statColumn}
            >
              <Image
                source={PLAY_IMAGES['play-cutout-cattle']}
                style={styles.statAssetImage}
                contentFit="contain"
              />
              <Text style={styles.statCountText}>1</Text>
              <Text style={styles.statLabelText}>Cattle</Text>
            </Pressable>

            <View style={styles.statDivider} />

            <Pressable
              onPress={() => setPlotsSheetOpen(true)}
              style={styles.statColumn}
            >
              <Image
                source={PLAY_IMAGES['play-cutout-maize']}
                style={styles.statAssetImage}
                contentFit="contain"
              />
              <Text style={styles.statCountText}>{game.activePlotsCount}</Text>
              <Text style={styles.statLabelText}>Plots</Text>
            </Pressable>
          </View>

          <Pressable
            onPress={() => setPlotsSheetOpen(true)}
            style={styles.managePlotsCtaCard}
          >
            <View style={styles.sproutBadge}>
              <Play3dSproutIcon size={32} />
            </View>
            <Text style={styles.managePlotsText}>
              Tap a plot to plant or manage your crops.
            </Text>
            <ChevronRight
              color={colors.textSecondary}
              size={20}
              strokeWidth={2.2}
            />
          </Pressable>
        </SafeAreaView>
      </View>

      <YourPlotsSheet
        visible={plotsSheetOpen}
        plots={game.plots}
        activePlotsCount={game.activePlotsCount}
        totalPlotsCount={game.totalPlotsCount}
        coins={game.coins}
        onClose={() => setPlotsSheetOpen(false)}
        onOpenPlotDetail={handleOpenPlotDetail}
        onPlantOnPlot={handlePlantCrop}
      />
    </View>
  );
}
