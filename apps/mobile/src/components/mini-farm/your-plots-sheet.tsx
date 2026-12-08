import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import type { PlayPlotCropId, PlayPlotState } from '@agrochord/types';
import { Image } from 'expo-image';
import { ArrowLeft, Clock, Coins, Sparkles, X } from 'lucide-react-native';
import { memo, useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { PlotDiamondSvg } from '@/components/mini-farm/plot-diamond-svg';
import { PLAY_IMAGES } from '@/constants/play-images';
import {
  formatPlotRemainingTime,
  PLAY_PLANT_BY_ID,
  PLAY_PLANT_OPTIONS,
} from '@/data/mini-farm-catalog';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

interface YourPlotsSheetProps {
  visible: boolean;
  plots: readonly PlayPlotState[];
  activePlotsCount: number;
  totalPlotsCount: number;
  coins: number;
  onClose: () => void;
  onOpenPlotDetail: (plotId: string) => void;
  onPlantOnPlot: (plotId: string, cropId: PlayPlotCropId) => boolean;
}

function createYourPlotsSheetStyles(
  colors: AgrochordThemeColors,
  mode: ResolvedTheme,
) {
  const isDark = mode === 'dark';

  return {
    overlayBackdrop: {
      flex: 1,
      justifyContent: 'flex-end' as const,
      backgroundColor: isDark
        ? 'rgba(0, 0, 0, 0.72)'
        : 'rgba(9, 47, 32, 0.42)',
    },
    sheetPanel: {
      backgroundColor: isDark ? colors.surface : '#FAFDF7',
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      borderTopWidth: 1,
      borderColor: colors.border,
      paddingTop: AGROCHORD_SPACING.sm,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingBottom: AGROCHORD_SPACING.xl + 4,
      gap: AGROCHORD_SPACING.md,
    },
    grabber: {
      width: 44,
      height: 4,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.border,
      alignSelf: 'center' as const,
    },
    headerRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    titleRowLeft: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    backIconBtn: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    titleText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xl,
      lineHeight: 28,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    usedCountText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textSecondary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    headerRightGroup: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    closeButton: {
      width: 30,
      height: 30,
      borderRadius: 15,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    gridContainer: {
      flexDirection: 'row' as const,
      flexWrap: 'wrap' as const,
      justifyContent: 'space-between' as const,
      rowGap: AGROCHORD_SPACING.sm,
    },
    plotCard: {
      width: '31.5%' as const,
      backgroundColor: isDark ? colors.surfaceSecondary : '#FFFFFF',
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden' as const,
      boxShadow: isDark
        ? '0 2px 8px rgba(0, 0, 0, 0.25)'
        : '0 2px 8px rgba(16, 61, 43, 0.06)',
    },
    plotCardEmpty: {
      backgroundColor: isDark ? colors.surfaceSecondary : '#EAF4DC',
      borderColor: isDark ? colors.border : '#D7E7C6',
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      paddingVertical: AGROCHORD_SPACING.md,
      paddingHorizontal: AGROCHORD_SPACING.xs,
      minHeight: 152,
      gap: AGROCHORD_SPACING.sm,
    },
    plotCardLocked: {
      backgroundColor: isDark ? colors.background : '#EEF3EC',
      borderColor: colors.border,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      paddingVertical: AGROCHORD_SPACING.md,
      paddingHorizontal: AGROCHORD_SPACING.xs,
      minHeight: 152,
      gap: AGROCHORD_SPACING.sm,
    },
    isoTopArtBox: {
      width: '100%' as const,
      height: 92,
      backgroundColor: isDark ? '#1B2D24' : '#EBF3E3',
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      overflow: 'hidden' as const,
    },
    isoArtImage: {
      width: '100%' as const,
      height: '100%' as const,
    },
    plotLabelPlate: {
      paddingVertical: 10,
      paddingHorizontal: 6,
      alignItems: 'center' as const,
      gap: 3,
      backgroundColor: isDark ? colors.surfaceSecondary : '#FFFFFF',
    },
    plotCropTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      textAlign: 'center' as const,
    },
    plotTimeRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: 4,
    },
    plotTimeText: {
      fontSize: 11,
      lineHeight: 15,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: colors.textSecondary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    plotReadyText: {
      fontSize: 11,
      lineHeight: 15,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.success,
    },
    emptyPlotTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      textAlign: 'center' as const,
    },
    lockedPlotText: {
      fontSize: 12,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: colors.textSecondary,
      textAlign: 'center' as const,
    },
    plantPickerList: {
      maxHeight: 330,
    },
    plantPickerContent: {
      gap: AGROCHORD_SPACING.xs + 2,
    },
    plantOptionRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
      backgroundColor: isDark ? colors.surfaceSecondary : '#FFFFFF',
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.sm,
    },
    plantThumbBox: {
      width: 52,
      height: 52,
      borderRadius: AGROCHORD_RADII.md,
      backgroundColor: isDark ? '#1B2D24' : '#EBF3E3',
      overflow: 'hidden' as const,
    },
    plantOptionBody: {
      flex: 1,
      gap: 2,
    },
    plantOptionTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    plantOptionMeta: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      color: colors.textSecondary,
    },
    plantCostButton: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
      paddingVertical: 8,
      paddingHorizontal: 14,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
    },
    plantCostButtonDisabled: {
      backgroundColor: colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    plantCostText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 15,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    plantCostTextDisabled: {
      color: colors.textSecondary,
    },
  };
}

export const YourPlotsSheet = memo(function YourPlotsSheet({
  visible,
  plots,
  activePlotsCount,
  totalPlotsCount,
  coins,
  onClose,
  onOpenPlotDetail,
  onPlantOnPlot,
}: YourPlotsSheetProps) {
  const { colors, isDark } = useAppTheme();
  const styles = useThemedStyles(createYourPlotsSheetStyles);
  const [plantingPlotId, setPlantingPlotId] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) {
      setPlantingPlotId(null);
    }
  }, [visible]);

  const plantingPlot = plantingPlotId
    ? plots.find((plotItem) => plotItem.plotId === plantingPlotId) ?? null
    : null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlayBackdrop}>
        <Pressable style={{ flex: 1 }} onPress={onClose} />

        <View style={styles.sheetPanel}>
          <View style={styles.grabber} />

          <View style={styles.headerRow}>
            <View style={styles.titleRowLeft}>
              {plantingPlot ? (
                <Pressable
                  onPress={() => setPlantingPlotId(null)}
                  style={styles.backIconBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Back to plots"
                >
                  <ArrowLeft color={colors.textPrimary} size={17} />
                </Pressable>
              ) : null}
              <Text style={styles.titleText}>
                {plantingPlot
                  ? `Plant on ${plantingPlot.plotCode}`
                  : 'Your Plots'}
              </Text>
            </View>

            <View style={styles.headerRightGroup}>
              <Text style={styles.usedCountText}>
                {activePlotsCount} / {totalPlotsCount} Plots Used
              </Text>
              <Pressable
                onPress={onClose}
                style={styles.closeButton}
                accessibilityRole="button"
                accessibilityLabel="Close Your Plots"
              >
                <X color={colors.textPrimary} size={16} />
              </Pressable>
            </View>
          </View>

          {plantingPlot ? (
            <ScrollView
              style={styles.plantPickerList}
              contentContainerStyle={styles.plantPickerContent}
              showsVerticalScrollIndicator={false}
            >
              {PLAY_PLANT_OPTIONS.map((option) => {
                const canAfford = coins >= option.seedCostCoins;
                return (
                  <View key={option.id} style={styles.plantOptionRow}>
                    <View style={styles.plantThumbBox}>
                      <Image
                        source={PLAY_IMAGES[option.isoImageKey]}
                        style={styles.isoArtImage}
                        contentFit="cover"
                      />
                    </View>

                    <View style={styles.plantOptionBody}>
                      <Text style={styles.plantOptionTitle}>{option.name}</Text>
                      <Text style={styles.plantOptionMeta}>
                        {formatPlotRemainingTime(option.growDurationSec)} · +
                        {option.harvestCoins} Coins · +{option.harvestXp} XP
                      </Text>
                    </View>

                    <Pressable
                      onPress={() => {
                        const planted = onPlantOnPlot(
                          plantingPlot.plotId,
                          option.id,
                        );
                        if (planted) {
                          setPlantingPlotId(null);
                          onOpenPlotDetail(plantingPlot.plotId);
                        }
                      }}
                      style={[
                        styles.plantCostButton,
                        !canAfford ? styles.plantCostButtonDisabled : null,
                      ]}
                    >
                      <Coins
                        color={
                          canAfford ? colors.textOnPrimary : colors.textSecondary
                        }
                        size={13}
                      />
                      <Text
                        style={[
                          styles.plantCostText,
                          !canAfford ? styles.plantCostTextDisabled : null,
                        ]}
                      >
                        {option.seedCostCoins}
                      </Text>
                    </Pressable>
                  </View>
                );
              })}
            </ScrollView>
          ) : (
            <View style={styles.gridContainer}>
              {plots.map((plotItem) => {
                if (plotItem.status === 'locked') {
                  return (
                    <View
                      key={plotItem.plotId}
                      style={[styles.plotCard, styles.plotCardLocked]}
                    >
                      <PlotDiamondSvg
                        variant="locked"
                        isDark={isDark}
                        size={68}
                      />
                      <Text style={styles.lockedPlotText}>
                        {`Unlock at\nFarm Level ${plotItem.unlockFarmLevel}`}
                      </Text>
                    </View>
                  );
                }

                if (plotItem.status === 'empty' || !plotItem.cropId) {
                  return (
                    <Pressable
                      key={plotItem.plotId}
                      onPress={() => setPlantingPlotId(plotItem.plotId)}
                      style={[styles.plotCard, styles.plotCardEmpty]}
                    >
                      <PlotDiamondSvg
                        variant="empty"
                        isDark={isDark}
                        size={68}
                      />
                      <Text style={styles.emptyPlotTitle}>Plant Crop</Text>
                    </Pressable>
                  );
                }

                const plantDef = PLAY_PLANT_BY_ID[plotItem.cropId];
                const isReady = plotItem.status === 'ready';

                return (
                  <Pressable
                    key={plotItem.plotId}
                    onPress={() => onOpenPlotDetail(plotItem.plotId)}
                    style={styles.plotCard}
                  >
                    <View style={styles.isoTopArtBox}>
                      <Image
                        source={PLAY_IMAGES[plantDef.isoImageKey]}
                        style={styles.isoArtImage}
                        contentFit="cover"
                      />
                    </View>

                    <View style={styles.plotLabelPlate}>
                      <Text numberOfLines={1} style={styles.plotCropTitle}>
                        {plotItem.cropName ?? plantDef.name}
                      </Text>

                      <View style={styles.plotTimeRow}>
                        {isReady ? (
                          <>
                            <Sparkles color={colors.success} size={11} />
                            <Text style={styles.plotReadyText}>Ready!</Text>
                          </>
                        ) : (
                          <>
                            <Clock color={colors.textSecondary} size={11} />
                            <Text numberOfLines={1} style={styles.plotTimeText}>
                              {formatPlotRemainingTime(plotItem.remainingSec)}
                            </Text>
                          </>
                        )}
                      </View>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
});
