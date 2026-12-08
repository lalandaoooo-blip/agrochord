import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import type {
  PlayCompanionState,
  PlayDailyChallenge,
} from '@agrochord/types';
import {
  ArrowUpRight,
  CircleCheck,
  Coins,
  Flame,
  ShieldCheck,
  Trophy,
  X,
} from 'lucide-react-native';
import { memo } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { PLAY_STREAK_DAYS } from '@/data/mini-farm-catalog';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

interface PlayChallengesSheetProps {
  visible: boolean;
  challenges: readonly PlayDailyChallenge[];
  streakDay: number;
  streakClaimedToday: boolean;
  onClose: () => void;
  onClaimChallenge: (challengeId: string) => void;
  onClaimStreak: () => void;
}

interface PlayCompanionPortfolioSheetProps {
  companion: PlayCompanionState | null;
  onClose: () => void;
  onOpenRealHolding: (holdingId: string) => void;
}

function createChallengeSheetStyles(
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
      backgroundColor: colors.surface,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      borderTopWidth: 1,
      borderColor: colors.border,
      paddingTop: AGROCHORD_SPACING.sm,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingBottom: AGROCHORD_SPACING.xl + 4,
      maxHeight: '82%' as const,
      gap: AGROCHORD_SPACING.sm + 2,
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
    },
    titleText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg,
      lineHeight: 24,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    closeButton: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    subtitleText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 17,
      color: colors.textSecondary,
    },
    scrollList: {
      maxHeight: 420,
    },
    scrollContent: {
      gap: AGROCHORD_SPACING.sm,
      paddingBottom: AGROCHORD_SPACING.xs,
    },
    streakCard: {
      backgroundColor: isDark ? colors.surfaceSecondary : colors.accentSoft,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.accent,
      padding: AGROCHORD_SPACING.sm,
      gap: AGROCHORD_SPACING.xs + 2,
    },
    streakHeaderRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    streakTitleGroup: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 6,
    },
    streakTitleText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    streakPillsRow: {
      flexDirection: 'row' as const,
      flexWrap: 'wrap' as const,
      gap: 6,
    },
    dayChip: {
      paddingHorizontal: 8,
      paddingVertical: 5,
      borderRadius: AGROCHORD_RADII.sm,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    dayChipActive: {
      borderColor: colors.accent,
      backgroundColor: colors.primary,
    },
    dayChipText: {
      fontSize: 11,
      lineHeight: 14,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    dayChipTextActive: {
      color: colors.textOnPrimary,
    },
    challengeCard: {
      backgroundColor: isDark ? colors.surfaceSecondary : colors.background,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.sm,
      gap: AGROCHORD_SPACING.xs,
    },
    challengeTopRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    challengeIconTitle: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 8,
      flex: 1,
    },
    challengeTextBlock: {
      flex: 1,
      gap: 2,
    },
    challengeTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    challengeReward: {
      fontSize: 11,
      lineHeight: 15,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
    },
    progressTrack: {
      width: '100%' as const,
      height: 7,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surface,
      overflow: 'hidden' as const,
    },
    progressFill: {
      height: '100%' as const,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.success,
    },
    actionPill: {
      paddingVertical: 7,
      paddingHorizontal: 14,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
    },
    actionPillDisabled: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    actionPillText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 15,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    actionPillTextDisabled: {
      color: colors.textSecondary,
    },
    noticeBox: {
      flexDirection: 'row' as const,
      alignItems: 'flex-start' as const,
      gap: 8,
      backgroundColor: colors.successSoft,
      borderRadius: AGROCHORD_RADII.md,
      padding: AGROCHORD_SPACING.sm,
    },
    noticeText: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 17,
      color: colors.textPrimary,
    },
    fullPrimaryButton: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: 6,
      paddingVertical: 13,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
    },
    fullPrimaryText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
  };
}

export const PlayChallengesSheet = memo(function PlayChallengesSheet({
  visible,
  challenges,
  streakDay,
  streakClaimedToday,
  onClose,
  onClaimChallenge,
  onClaimStreak,
}: PlayChallengesSheetProps) {
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createChallengeSheetStyles);

  const activeDayReward =
    PLAY_STREAK_DAYS.find((dayItem) => dayItem.dayNumber === streakDay) ??
    PLAY_STREAK_DAYS[0];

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
            <Text style={styles.titleText}>Earn In-Game Coins & XP</Text>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <X color={colors.textPrimary} size={16} />
            </Pressable>
          </View>

          <Text style={styles.subtitleText}>
            Complete daily activities and check-ins to collect virtual farm
            coins and XP rewards.
          </Text>

          <ScrollView
            style={styles.scrollList}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.streakCard}>
              <View style={styles.streakHeaderRow}>
                <View style={styles.streakTitleGroup}>
                  <Flame color={colors.accent} size={18} />
                  <Text style={styles.streakTitleText}>
                    Day {streakDay} Check-In Bonus
                  </Text>
                </View>

                <Pressable
                  onPress={onClaimStreak}
                  disabled={streakClaimedToday}
                  style={[
                    styles.actionPill,
                    streakClaimedToday ? styles.actionPillDisabled : null,
                  ]}
                >
                  <Text
                    style={[
                      styles.actionPillText,
                      streakClaimedToday ? styles.actionPillTextDisabled : null,
                    ]}
                  >
                    {streakClaimedToday
                      ? 'Claimed'
                      : activeDayReward?.summary ?? 'Claim'}
                  </Text>
                </Pressable>
              </View>

              <View style={styles.streakPillsRow}>
                {PLAY_STREAK_DAYS.map((dayItem) => {
                  const isCurrent = dayItem.dayNumber === streakDay;
                  return (
                    <View
                      key={dayItem.dayNumber}
                      style={[
                        styles.dayChip,
                        isCurrent ? styles.dayChipActive : null,
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayChipText,
                          isCurrent ? styles.dayChipTextActive : null,
                        ]}
                      >
                        D{dayItem.dayNumber} · {dayItem.rewardCoins}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>

            {challenges.map((challengeItem) => {
              const isReady =
                challengeItem.currentCount >= challengeItem.targetCount;
              const canClaim = isReady && !challengeItem.claimed;
              const ratio = Math.min(
                1,
                challengeItem.currentCount / Math.max(1, challengeItem.targetCount),
              );

              return (
                <View key={challengeItem.id} style={styles.challengeCard}>
                  <View style={styles.challengeTopRow}>
                    <View style={styles.challengeIconTitle}>
                      <Trophy color={colors.accent} size={20} />
                      <View style={styles.challengeTextBlock}>
                        <Text style={styles.challengeTitle}>
                          {challengeItem.description}
                        </Text>
                        <Text style={styles.challengeReward}>
                          +{challengeItem.rewardCoins} Coins · +
                          {challengeItem.rewardXp} XP
                        </Text>
                      </View>
                    </View>

                    <Pressable
                      onPress={() => onClaimChallenge(challengeItem.id)}
                      disabled={!canClaim}
                      style={[
                        styles.actionPill,
                        !canClaim ? styles.actionPillDisabled : null,
                      ]}
                    >
                      {challengeItem.claimed ? (
                        <CircleCheck color={colors.success} size={15} />
                      ) : (
                        <Text
                          style={[
                            styles.actionPillText,
                            !canClaim ? styles.actionPillTextDisabled : null,
                          ]}
                        >
                          {canClaim
                            ? 'Claim'
                            : `${challengeItem.currentCount} / ${challengeItem.targetCount}`}
                        </Text>
                      )}
                    </Pressable>
                  </View>

                  <View style={styles.progressTrack}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${Math.round(ratio * 100)}%` },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
});

export const PlayCompanionPortfolioSheet = memo(
  function PlayCompanionPortfolioSheet({
    companion,
    onClose,
    onOpenRealHolding,
  }: PlayCompanionPortfolioSheetProps) {
    const { colors } = useAppTheme();
    const styles = useThemedStyles(createChallengeSheetStyles);

    return (
      <Modal
        visible={companion !== null}
        transparent
        animationType="slide"
        onRequestClose={onClose}
      >
        <View style={styles.overlayBackdrop}>
          <Pressable style={{ flex: 1 }} onPress={onClose} />
          {companion ? (
            <View style={styles.sheetPanel}>
              <View style={styles.grabber} />
              <View style={styles.headerRow}>
                <Text style={styles.titleText}>
                  {companion.name} · Linked Holding
                </Text>
                <Pressable onPress={onClose} style={styles.closeButton}>
                  <X color={colors.textPrimary} size={16} />
                </Pressable>
              </View>

              <View style={styles.noticeBox}>
                <ShieldCheck color={colors.success} size={18} />
                <Text style={styles.noticeText}>
                  This companion mirrors your active Agrochord{' '}
                  {companion.name.toLowerCase()} holding in virtual play mode.
                  Certified Agrochord specialists manage your real farm assets
                  24/7.
                </Text>
              </View>

              {companion.linkedHoldingId ? (
                <Pressable
                  onPress={() =>
                    onOpenRealHolding(companion.linkedHoldingId as string)
                  }
                  style={styles.fullPrimaryButton}
                >
                  <Coins color={colors.textOnPrimary} size={16} />
                  <Text style={styles.fullPrimaryText}>
                    View Real Portfolio Holding
                  </Text>
                  <ArrowUpRight color={colors.textOnPrimary} size={16} />
                </Pressable>
              ) : null}
            </View>
          ) : null}
        </View>
      </Modal>
    );
  },
);
