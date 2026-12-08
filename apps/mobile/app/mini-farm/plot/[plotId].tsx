import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ChevronLeft, CircleCheck, Clock } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Play3dCoinIcon,
  Play3dDropletIcon,
  Play3dSproutIcon,
} from '@/components/mini-farm/play-3d-icons';
import { Play3dButton } from '@/components/mini-farm/play-3d-primitives';
import { PLAY_IMAGES } from '@/constants/play-images';
import {
  formatPlotRemainingTime,
  PLAY_PLANT_BY_ID,
} from '@/data/mini-farm-catalog';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { useAgrochordPlay } from '@/hooks/use-mini-farm-game';

function createPlotDetailsStyles(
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
    heroBannerFrame: {
      width: '100%' as const,
      height: 232,
      position: 'relative' as const,
      backgroundColor: colors.surfaceSecondary,
    },
    heroBannerImage: {
      width: '100%' as const,
      height: '100%' as const,
    },
    plotWoodSign: {
      position: 'absolute' as const,
      top: 16,
      right: 16,
      backgroundColor: '#A9784F',
      borderWidth: 2,
      borderColor: '#6E492B',
      borderRadius: AGROCHORD_RADII.sm,
      paddingHorizontal: 14,
      paddingVertical: 7,
      boxShadow: '0 4px 10px rgba(0, 0, 0, 0.25)',
    },
    plotWoodSignText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: '#FFFDF7',
    },
    sheetSurface: {
      flex: 1,
      marginTop: -24,
      backgroundColor: colors.surface,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      borderTopWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: AGROCHORD_SPACING.lg,
      paddingTop: AGROCHORD_SPACING.lg,
      paddingBottom: AGROCHORD_SPACING.md,
      justifyContent: 'space-between' as const,
    },
    detailsSection: {
      gap: AGROCHORD_SPACING.md,
    },
    cropIdentityRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm + 2,
    },
    cropMiniIconFrame: {
      width: 52,
      height: 52,
      borderRadius: AGROCHORD_RADII.md,
      backgroundColor: isDark ? colors.surfaceSecondary : '#EBF3E3',
      overflow: 'hidden' as const,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cropMiniIconImage: {
      width: '100%' as const,
      height: '100%' as const,
    },
    cropTitleGroup: {
      flex: 1,
      gap: 2,
    },
    cropNameTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xl + 2,
      lineHeight: 28,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    cropStatusSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      color: colors.textSecondary,
    },
    progressRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    progressTrack: {
      flex: 1,
      height: 12,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surfaceSecondary,
      overflow: 'hidden' as const,
    },
    progressFill: {
      height: '100%' as const,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.success,
    },
    progressPercentText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    harvestCountdownRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 8,
    },
    harvestCountdownText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md - 1,
      lineHeight: 21,
      color: colors.textPrimary,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    waterCard: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
      backgroundColor: isDark ? colors.surfaceSecondary : '#EDF3E5',
      borderRadius: AGROCHORD_RADII.xl,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      paddingVertical: AGROCHORD_SPACING.sm + 2,
      paddingHorizontal: AGROCHORD_SPACING.md,
    },
    waterIconCircle: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: isDark ? colors.surface : '#FFFFFF',
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    waterCardTextGroup: {
      flex: 1,
      gap: 2,
    },
    waterCardTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 21,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    waterCardSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 17,
      color: colors.textSecondary,
    },
    waterActionPill: {
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
    },
    waterActionPillText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
    toastNoticePill: {
      backgroundColor: colors.successSoft,
      borderRadius: AGROCHORD_RADII.pill,
      borderWidth: 1,
      borderColor: colors.success,
      paddingVertical: 7,
      paddingHorizontal: AGROCHORD_SPACING.md,
      alignSelf: 'center' as const,
    },
    toastNoticeText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    ctaStack: {
      gap: AGROCHORD_SPACING.xs + 2,
    },
    primaryActionContentRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: 8,
    },
    primaryActionText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    coinCostChip: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: isDark
        ? 'rgba(9, 47, 32, 0.14)'
        : 'rgba(255, 255, 255, 0.16)',
    },
    secondaryActionButton: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      height: 50,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surface,
      borderWidth: 1.5,
      borderColor: colors.border,
      borderBottomWidth: 3,
      borderBottomColor: isDark ? '#060A08' : '#CBD8BE',
    },
    secondaryActionText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 21,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
  };
}

export default function PlotDetailsScreen() {
  const { plotId } = useLocalSearchParams<{ plotId?: string }>();
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const styles = useThemedStyles(createPlotDetailsStyles);
  const game = useAgrochordPlay();

  const targetPlot =
    game.plots.find((plotItem) => plotItem.plotId === plotId) ?? game.plots[0];

  if (!targetPlot) {
    return null;
  }

  const plantOption = targetPlot.cropId
    ? PLAY_PLANT_BY_ID[targetPlot.cropId]
    : null;

  const isEmptyAfterHarvest =
    targetPlot.status === 'empty' || targetPlot.cropId === null;

  const completionRatio =
    targetPlot.status === 'ready'
      ? 1
      : targetPlot.totalDurationSec > 0
        ? Math.max(
            0,
            Math.min(
              1,
              1 - targetPlot.remainingSec / targetPlot.totalDurationSec,
            ),
          )
        : 0;
  const percentCompleted = Math.round(completionRatio * 100);

  const handleHarvest = (allowEarly: boolean) => {
    const outcome = game.harvestPlot(targetPlot.plotId, allowEarly);
    if (outcome.ok) {
      setTimeout(() => {
        router.back();
      }, 650);
    }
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
            accessibilityLabel="Back from Plot Details"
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
            Plot Details
          </Text>

          <View style={styles.headerSpacer} />
        </View>
      </SafeAreaView>

      <View style={styles.heroBannerFrame}>
        <Image
          source={
            plantOption
              ? PLAY_IMAGES[plantOption.heroImageKey]
              : PLAY_IMAGES['play-maize-hero']
          }
          style={styles.heroBannerImage}
          contentFit="cover"
        />

        <View style={styles.plotWoodSign}>
          <Text style={styles.plotWoodSignText}>{targetPlot.plotCode}</Text>
        </View>
      </View>

      <SafeAreaView edges={['bottom']} style={styles.sheetSurface}>
        <View style={styles.detailsSection}>
          {isEmptyAfterHarvest ? (
            <View style={styles.cropIdentityRow}>
              <View style={styles.cropTitleGroup}>
                <Text style={styles.cropNameTitle}>Harvest Collected!</Text>
                <Text style={styles.cropStatusSubtitle}>
                  Returning to Farm Yard so you can plant your next crop...
                </Text>
              </View>
            </View>
          ) : (
            <>
              <View style={styles.cropIdentityRow}>
                {plantOption ? (
                  <View style={styles.cropMiniIconFrame}>
                    <Image
                      source={PLAY_IMAGES[plantOption.isoImageKey]}
                      style={styles.cropMiniIconImage}
                      contentFit="cover"
                    />
                  </View>
                ) : null}

                <View style={styles.cropTitleGroup}>
                  <Text style={styles.cropNameTitle}>
                    {targetPlot.cropName ?? plantOption?.name ?? 'Plot'}
                  </Text>
                  <Text style={styles.cropStatusSubtitle}>
                    {targetPlot.status === 'ready'
                      ? 'Ready to Harvest!'
                      : 'Growing...'}
                  </Text>
                </View>
              </View>

              <View style={styles.progressRow}>
                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${percentCompleted}%` },
                    ]}
                  />
                </View>
                <Text style={styles.progressPercentText}>
                  {percentCompleted}%
                </Text>
              </View>

              <View style={styles.harvestCountdownRow}>
                <Clock
                  color={colors.textSecondary}
                  size={18}
                  strokeWidth={2.2}
                />
                <Text style={styles.harvestCountdownText}>
                  {targetPlot.status === 'ready'
                    ? `Ready now! Collect +${targetPlot.fullHarvestCoins} Coins`
                    : `Time to harvest: ~ ${formatPlotRemainingTime(targetPlot.remainingSec)}`}
                </Text>
              </View>

              <Pressable
                onPress={() => game.waterPlot(targetPlot.plotId)}
                disabled={targetPlot.watered || targetPlot.status === 'ready'}
                style={styles.waterCard}
              >
                <View style={styles.waterIconCircle}>
                  <Play3dDropletIcon size={28} />
                </View>

                <View style={styles.waterCardTextGroup}>
                  <Text style={styles.waterCardTitle}>
                    {targetPlot.watered ? 'Watered' : 'Water Plot'}
                  </Text>
                  <Text style={styles.waterCardSubtitle}>
                    {targetPlot.watered
                      ? targetPlot.wateredAtLabel ?? 'Today'
                      : 'Tap to boost growth by 25%'}
                  </Text>
                </View>

                {targetPlot.watered ? (
                  <CircleCheck color={colors.success} size={22} />
                ) : targetPlot.status === 'growing' ? (
                  <View style={styles.waterActionPill}>
                    <Text style={styles.waterActionPillText}>Water</Text>
                  </View>
                ) : null}
              </Pressable>
            </>
          )}

          {game.toastMessage ? (
            <View style={styles.toastNoticePill}>
              <Text style={styles.toastNoticeText}>{game.toastMessage}</Text>
            </View>
          ) : null}
        </View>

        {!isEmptyAfterHarvest ? (
          <View style={styles.ctaStack}>
            {targetPlot.status === 'ready' ? (
              <Play3dButton
                onPress={() => handleHarvest(false)}
                variant="forest"
                height={56}
                accessibilityLabel="Harvest Now"
              >
                <View style={styles.primaryActionContentRow}>
                  <Play3dSproutIcon size={24} />
                  <Text style={styles.primaryActionText}>
                    Harvest Now · +{targetPlot.fullHarvestCoins} Coins
                  </Text>
                </View>
              </Play3dButton>
            ) : (
              <>
                <Play3dButton
                  onPress={() => game.speedUpPlot(targetPlot.plotId)}
                  variant="forest"
                  height={56}
                  accessibilityLabel={`Speed up for ${targetPlot.speedUpCostCoins} coins`}
                >
                  <View style={styles.primaryActionContentRow}>
                    <Play3dSproutIcon size={24} />
                    <Text style={styles.primaryActionText}>Speed Up</Text>
                    <View style={styles.coinCostChip}>
                      <Play3dCoinIcon size={20} />
                      <Text style={styles.primaryActionText}>
                        {targetPlot.speedUpCostCoins}
                      </Text>
                    </View>
                  </View>
                </Play3dButton>

                <Pressable
                  onPress={() => handleHarvest(true)}
                  style={styles.secondaryActionButton}
                >
                  <Text style={styles.secondaryActionText}>Harvest Early</Text>
                </Pressable>
              </>
            )}
          </View>
        ) : null}
      </SafeAreaView>
    </View>
  );
}
