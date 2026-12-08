import type {
  PlayCompanionId,
  PlayCompanionState,
  PlayDailyChallenge,
  PlayPlotCropId,
  PlayPlotState,
} from '@agrochord/types';
import { create } from 'zustand';
import {
  INITIAL_PLAY_CHALLENGES,
  INITIAL_PLAY_COMPANIONS,
  INITIAL_PLAY_PLOTS,
  PLAY_PLANT_BY_ID,
  PLAY_STREAK_DAYS,
  resolvePlayFarmLevel,
} from '@/data/mini-farm-catalog';

export interface PlayActionOutcome {
  readonly ok: boolean;
  readonly leveledUpCompanion?: boolean;
  readonly companionLevel?: number;
  readonly unlockedNewPlot?: boolean;
  readonly coinsGained?: number;
  readonly xpGained?: number;
  readonly message?: string;
}

interface AgrochordPlayStoreState {
  coins: number;
  farmXp: number;
  selectedCompanionId: PlayCompanionId;
  companions: PlayCompanionState[];
  plots: PlayPlotState[];
  challenges: PlayDailyChallenge[];
  streakDay: number;
  streakClaimedToday: boolean;

  selectCompanion: (companionId: PlayCompanionId) => void;
  careForSelectedCompanion: () => PlayActionOutcome;
  plantOnPlot: (plotId: string, cropId: PlayPlotCropId) => PlayActionOutcome;
  waterPlot: (plotId: string) => PlayActionOutcome;
  speedUpPlot: (plotId: string) => PlayActionOutcome;
  harvestPlot: (plotId: string, allowEarly: boolean) => PlayActionOutcome;
  claimChallenge: (challengeId: string) => PlayActionOutcome;
  claimDailyStreak: () => PlayActionOutcome;
  tickPlayTimers: (elapsedSec: number) => void;
}

function advanceChallengeProgress(
  challenges: readonly PlayDailyChallenge[],
  challengeId: string,
  incrementBy: number,
): PlayDailyChallenge[] {
  return challenges.map((challengeItem) => {
    if (challengeItem.id !== challengeId || challengeItem.claimed) {
      return challengeItem;
    }
    return {
      ...challengeItem,
      currentCount: Math.min(
        challengeItem.targetCount,
        challengeItem.currentCount + incrementBy,
      ),
    };
  });
}

function syncUnlockedPlots(
  plots: readonly PlayPlotState[],
  farmXp: number,
): { updatedPlots: PlayPlotState[]; newlyUnlockedCount: number } {
  const currentFarmLevel = resolvePlayFarmLevel(farmXp).currentLevel.level;
  let newlyUnlockedCount = 0;

  const updatedPlots = plots.map((plotItem) => {
    if (
      plotItem.status === 'locked' &&
      currentFarmLevel >= plotItem.unlockFarmLevel
    ) {
      newlyUnlockedCount += 1;
      return {
        ...plotItem,
        status: 'empty' as const,
      };
    }
    return plotItem;
  });

  return { updatedPlots, newlyUnlockedCount };
}

function formatCurrentClockLabel(): string {
  const nowDate = new Date();
  const hours = nowDate.getHours();
  const minutes = nowDate.getMinutes();
  const periodLabel = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  const paddedMinutes = minutes < 10 ? `0${minutes}` : `${minutes}`;
  return `Today, ${displayHour}:${paddedMinutes} ${periodLabel}`;
}

export const useAgrochordPlayStore = create<AgrochordPlayStoreState>(
  (set, get) => ({
    coins: 1250,
    farmXp: 560,
    selectedCompanionId: 'chicken',
    companions: [...INITIAL_PLAY_COMPANIONS],
    plots: [...INITIAL_PLAY_PLOTS],
    challenges: [...INITIAL_PLAY_CHALLENGES],
    streakDay: 3,
    streakClaimedToday: false,

    selectCompanion: (companionId) => set({ selectedCompanionId: companionId }),

    careForSelectedCompanion: () => {
      const state = get();
      const targetCompanion =
        state.companions.find(
          (companion) => companion.id === state.selectedCompanionId,
        ) ?? state.companions[0];

      if (!targetCompanion) {
        return { ok: false, message: 'No companion selected.' };
      }

      const rawCompanionXp = targetCompanion.xp + targetCompanion.careXp;
      const leveledUpCompanion = rawCompanionXp >= targetCompanion.xpToNextLevel;
      const nextCompanionLevel = leveledUpCompanion
        ? targetCompanion.level + 1
        : targetCompanion.level;
      const nextCompanionXp = leveledUpCompanion
        ? rawCompanionXp - targetCompanion.xpToNextLevel
        : rawCompanionXp;
      const nextCompanionThreshold = leveledUpCompanion
        ? targetCompanion.xpToNextLevel + 50
        : targetCompanion.xpToNextLevel;

      const bonusCoins = leveledUpCompanion ? 60 + nextCompanionLevel * 15 : 5;
      const nextFarmXp = state.farmXp + targetCompanion.careXp;
      const { updatedPlots, newlyUnlockedCount } = syncUnlockedPlots(
        state.plots,
        nextFarmXp,
      );

      const updatedCompanions = state.companions.map((companion) => {
        if (companion.id !== targetCompanion.id) {
          return companion;
        }
        return {
          ...companion,
          level: nextCompanionLevel,
          xp: nextCompanionXp,
          xpToNextLevel: nextCompanionThreshold,
        };
      });

      const isAnimal =
        targetCompanion.id === 'chicken' ||
        targetCompanion.id === 'goat' ||
        targetCompanion.id === 'cattle';

      const updatedChallenges = isAnimal
        ? advanceChallengeProgress(state.challenges, 'feed-animals', 1)
        : state.challenges;

      set({
        coins: state.coins + bonusCoins,
        farmXp: nextFarmXp,
        companions: updatedCompanions,
        plots: updatedPlots,
        challenges: updatedChallenges,
      });

      const levelBanner = leveledUpCompanion
        ? `${targetCompanion.name} reached Lv.${nextCompanionLevel}! +${bonusCoins} Coins`
        : newlyUnlockedCount > 0
          ? 'Farm Level Up! New plot unlocked in Your Plots.'
          : undefined;

      return {
        ok: true,
        leveledUpCompanion,
        companionLevel: nextCompanionLevel,
        unlockedNewPlot: newlyUnlockedCount > 0,
        coinsGained: bonusCoins,
        xpGained: targetCompanion.careXp,
        message: levelBanner,
      };
    },

    plantOnPlot: (plotId, cropId) => {
      const state = get();
      const targetPlot = state.plots.find(
        (plotItem) => plotItem.plotId === plotId,
      );
      if (!targetPlot || targetPlot.status !== 'empty') {
        return { ok: false, message: 'Select an empty plot first.' };
      }

      const plantOption = PLAY_PLANT_BY_ID[cropId];
      if (state.coins < plantOption.seedCostCoins) {
        return {
          ok: false,
          message: `Need ${plantOption.seedCostCoins} Coins to start ${plantOption.name}.`,
        };
      }

      const updatedPlots = state.plots.map((plotItem) => {
        if (plotItem.plotId !== plotId) {
          return plotItem;
        }
        return {
          ...plotItem,
          status: 'growing' as const,
          cropId: plantOption.id,
          cropName: plantOption.name,
          totalDurationSec: plantOption.growDurationSec,
          remainingSec: plantOption.growDurationSec,
          watered: false,
          wateredAtLabel: null,
          speedUpCostCoins: plantOption.speedUpCostCoins,
          fullHarvestCoins: plantOption.harvestCoins,
          fullHarvestXp: plantOption.harvestXp,
        };
      });

      set({
        coins: state.coins - plantOption.seedCostCoins,
        plots: updatedPlots,
      });

      return {
        ok: true,
        message: `Started ${plantOption.name} on ${targetPlot.plotCode}!`,
      };
    },

    waterPlot: (plotId) => {
      const state = get();
      const targetPlot = state.plots.find(
        (plotItem) => plotItem.plotId === plotId,
      );
      if (!targetPlot || targetPlot.status !== 'growing') {
        return { ok: false, message: 'Plot is not growing right now.' };
      }
      if (targetPlot.watered) {
        return { ok: false, message: 'Already watered for this growth cycle.' };
      }

      const shavedSeconds = Math.max(20, Math.round(targetPlot.totalDurationSec * 0.25));
      const nextRemaining = Math.max(0, targetPlot.remainingSec - shavedSeconds);
      const nowReady = nextRemaining <= 0;
      const xpGained = 15;
      const nextFarmXp = state.farmXp + xpGained;
      const wateredStamp = formatCurrentClockLabel();

      const updatedPlotsRaw = state.plots.map((plotItem) => {
        if (plotItem.plotId !== plotId) {
          return plotItem;
        }
        return {
          ...plotItem,
          watered: true,
          wateredAtLabel: wateredStamp,
          remainingSec: nextRemaining,
          status: nowReady ? ('ready' as const) : ('growing' as const),
        };
      });

      const { updatedPlots } = syncUnlockedPlots(updatedPlotsRaw, nextFarmXp);
      const updatedChallenges = advanceChallengeProgress(
        state.challenges,
        'water-plot',
        1,
      );

      set({
        farmXp: nextFarmXp,
        plots: updatedPlots,
        challenges: updatedChallenges,
      });

      return {
        ok: true,
        xpGained,
        message: nowReady
          ? `${targetPlot.cropName} is ready to harvest!`
          : `Watered ${targetPlot.plotCode}! +15 XP`,
      };
    },

    speedUpPlot: (plotId) => {
      const state = get();
      const targetPlot = state.plots.find(
        (plotItem) => plotItem.plotId === plotId,
      );
      if (!targetPlot || targetPlot.status !== 'growing') {
        return { ok: false, message: 'This plot is already ready.' };
      }

      if (state.coins < targetPlot.speedUpCostCoins) {
        return {
          ok: false,
          message: `Need ${targetPlot.speedUpCostCoins} Coins to Speed Up.`,
        };
      }

      const updatedPlots = state.plots.map((plotItem) => {
        if (plotItem.plotId !== plotId) {
          return plotItem;
        }
        return {
          ...plotItem,
          remainingSec: 0,
          status: 'ready' as const,
        };
      });

      const updatedChallenges = advanceChallengeProgress(
        state.challenges,
        'water-plot',
        1,
      );

      set({
        coins: state.coins - targetPlot.speedUpCostCoins,
        plots: updatedPlots,
        challenges: updatedChallenges,
      });

      return {
        ok: true,
        message: `${targetPlot.cropName ?? 'Plot'} finished instantly! Tap Harvest Now.`,
      };
    },

    harvestPlot: (plotId, allowEarly) => {
      const state = get();
      const targetPlot = state.plots.find(
        (plotItem) => plotItem.plotId === plotId,
      );
      if (
        !targetPlot ||
        (targetPlot.status !== 'ready' &&
          !(allowEarly && targetPlot.status === 'growing'))
      ) {
        return { ok: false, message: 'Nothing to harvest here yet.' };
      }

      const completionRatio =
        targetPlot.totalDurationSec > 0
          ? Math.max(
              0.25,
              1 - targetPlot.remainingSec / targetPlot.totalDurationSec,
            )
          : 1;

      const isFullHarvest = targetPlot.status === 'ready';
      const coinsEarned = isFullHarvest
        ? targetPlot.fullHarvestCoins
        : Math.max(25, Math.round(targetPlot.fullHarvestCoins * completionRatio * 0.75));
      const xpEarned = isFullHarvest
        ? targetPlot.fullHarvestXp
        : Math.max(12, Math.round(targetPlot.fullHarvestXp * completionRatio * 0.75));

      const nextFarmXp = state.farmXp + xpEarned;

      const updatedPlotsRaw = state.plots.map((plotItem) => {
        if (plotItem.plotId !== plotId) {
          return plotItem;
        }
        return {
          ...plotItem,
          status: 'empty' as const,
          cropId: null,
          cropName: null,
          totalDurationSec: 0,
          remainingSec: 0,
          watered: false,
          wateredAtLabel: null,
          speedUpCostCoins: 0,
          fullHarvestCoins: 0,
          fullHarvestXp: 0,
        };
      });

      const { updatedPlots } = syncUnlockedPlots(updatedPlotsRaw, nextFarmXp);
      const updatedChallenges = advanceChallengeProgress(
        state.challenges,
        'harvest-plot',
        1,
      );

      set({
        coins: state.coins + coinsEarned,
        farmXp: nextFarmXp,
        plots: updatedPlots,
        challenges: updatedChallenges,
      });

      return {
        ok: true,
        coinsGained: coinsEarned,
        xpGained: xpEarned,
        message: `Harvested ${targetPlot.cropName ?? 'Plot'}! +${coinsEarned} Coins & +${xpEarned} XP`,
      };
    },

    claimChallenge: (challengeId) => {
      const state = get();
      const targetChallenge = state.challenges.find(
        (challengeItem) => challengeItem.id === challengeId,
      );
      if (
        !targetChallenge ||
        targetChallenge.claimed ||
        targetChallenge.currentCount < targetChallenge.targetCount
      ) {
        return { ok: false, message: 'Finish the challenge goal first.' };
      }

      const nextFarmXp = state.farmXp + targetChallenge.rewardXp;
      const { updatedPlots } = syncUnlockedPlots(state.plots, nextFarmXp);
      const updatedChallenges = state.challenges.map((challengeItem) => {
        if (challengeItem.id !== challengeId) {
          return challengeItem;
        }
        return { ...challengeItem, claimed: true };
      });

      set({
        coins: state.coins + targetChallenge.rewardCoins,
        farmXp: nextFarmXp,
        plots: updatedPlots,
        challenges: updatedChallenges,
      });

      return {
        ok: true,
        coinsGained: targetChallenge.rewardCoins,
        xpGained: targetChallenge.rewardXp,
        message: `Claimed +${targetChallenge.rewardCoins} Coins & +${targetChallenge.rewardXp} XP!`,
      };
    },

    claimDailyStreak: () => {
      const state = get();
      if (state.streakClaimedToday) {
        return { ok: false, message: "Today's check-in bonus is already claimed." };
      }

      const dayReward =
        PLAY_STREAK_DAYS.find(
          (dayItem) => dayItem.dayNumber === state.streakDay,
        ) ?? PLAY_STREAK_DAYS[0];

      if (!dayReward) {
        return { ok: false, message: 'No streak bonus available.' };
      }

      const nextFarmXp = state.farmXp + dayReward.rewardXp;
      const { updatedPlots } = syncUnlockedPlots(state.plots, nextFarmXp);

      set({
        coins: state.coins + dayReward.rewardCoins,
        farmXp: nextFarmXp,
        plots: updatedPlots,
        streakClaimedToday: true,
      });

      return {
        ok: true,
        coinsGained: dayReward.rewardCoins,
        xpGained: dayReward.rewardXp,
        message: `Day ${state.streakDay} bonus claimed! +${dayReward.rewardCoins} Coins`,
      };
    },

    tickPlayTimers: (elapsedSec) => {
      const state = get();
      let changed = false;

      const updatedPlots = state.plots.map((plotItem) => {
        if (plotItem.status !== 'growing') {
          return plotItem;
        }
        changed = true;
        const nextRemaining = Math.max(0, plotItem.remainingSec - elapsedSec);
        return {
          ...plotItem,
          remainingSec: nextRemaining,
          status: nextRemaining <= 0 ? ('ready' as const) : ('growing' as const),
        };
      });

      if (changed) {
        set({ plots: updatedPlots });
      }
    },
  }),
);
