import type { PlayFloatingXp } from '@agrochord/types';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { resolvePlayFarmLevel } from '@/data/mini-farm-catalog';
import {
  type PlayActionOutcome,
  useAgrochordPlayStore,
} from '@/stores/use-mini-farm-store';

export function useAgrochordPlay() {
  const coins = useAgrochordPlayStore((state) => state.coins);
  const farmXp = useAgrochordPlayStore((state) => state.farmXp);
  const selectedCompanionId = useAgrochordPlayStore(
    (state) => state.selectedCompanionId,
  );
  const companions = useAgrochordPlayStore((state) => state.companions);
  const plots = useAgrochordPlayStore((state) => state.plots);
  const challenges = useAgrochordPlayStore((state) => state.challenges);
  const streakDay = useAgrochordPlayStore((state) => state.streakDay);
  const streakClaimedToday = useAgrochordPlayStore(
    (state) => state.streakClaimedToday,
  );

  const selectCompanion = useAgrochordPlayStore(
    (state) => state.selectCompanion,
  );
  const careForSelectedCompanion = useAgrochordPlayStore(
    (state) => state.careForSelectedCompanion,
  );
  const plantOnPlot = useAgrochordPlayStore((state) => state.plantOnPlot);
  const waterPlot = useAgrochordPlayStore((state) => state.waterPlot);
  const speedUpPlot = useAgrochordPlayStore((state) => state.speedUpPlot);
  const harvestPlot = useAgrochordPlayStore((state) => state.harvestPlot);
  const claimChallenge = useAgrochordPlayStore(
    (state) => state.claimChallenge,
  );
  const claimDailyStreak = useAgrochordPlayStore(
    (state) => state.claimDailyStreak,
  );
  const tickPlayTimers = useAgrochordPlayStore(
    (state) => state.tickPlayTimers,
  );

  const [floatingXpItems, setFloatingXpItems] = useState<
    readonly PlayFloatingXp[]
  >([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const sequenceRef = useRef<number>(0);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const timerHandle = setInterval(() => {
      tickPlayTimers(1);
    }, 1000);

    return () => {
      clearInterval(timerHandle);
    };
  }, [tickPlayTimers]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  }, []);

  const notifyOutcome = useCallback(
    (outcome: PlayActionOutcome) => {
      if (outcome.message) {
        showToast(outcome.message);
      }
      return outcome;
    },
    [showToast],
  );

  const pushFloatingXp = useCallback((label: string) => {
    sequenceRef.current += 1;
    const itemId = `xp-pop-${sequenceRef.current}`;
    const laneOffsets = [-42, -16, 14, 40, -6];
    const offsetX =
      laneOffsets[sequenceRef.current % laneOffsets.length] ?? 0;

    setFloatingXpItems((previous) => [
      ...previous.slice(-6),
      { id: itemId, label, offsetX },
    ]);

    setTimeout(() => {
      setFloatingXpItems((previous) =>
        previous.filter((entry) => entry.id !== itemId),
      );
    }, 850);
  }, []);

  const triggerCompanionCare = useCallback(() => {
    const outcome = careForSelectedCompanion();
    if (outcome.ok) {
      pushFloatingXp(`+${outcome.xpGained ?? 10} XP`);
    }
    return notifyOutcome(outcome);
  }, [careForSelectedCompanion, notifyOutcome, pushFloatingXp]);

  const farmLevelInfo = useMemo(() => resolvePlayFarmLevel(farmXp), [farmXp]);

  const selectedCompanion = useMemo(
    () =>
      companions.find((companion) => companion.id === selectedCompanionId) ??
      companions[0],
    [companions, selectedCompanionId],
  );

  const activePlotsCount = useMemo(
    () =>
      plots.filter(
        (plotItem) =>
          plotItem.status === 'growing' || plotItem.status === 'ready',
      ).length,
    [plots],
  );

  const primaryChallenge = useMemo(
    () =>
      challenges.find((challengeItem) => !challengeItem.claimed) ??
      challenges[0],
    [challenges],
  );

  const claimableChallengesCount = useMemo(
    () =>
      challenges.filter(
        (challengeItem) =>
          !challengeItem.claimed &&
          challengeItem.currentCount >= challengeItem.targetCount,
      ).length,
    [challenges],
  );

  return {
    coins,
    farmXp,
    farmLevelInfo,
    selectedCompanion,
    companions,
    plots,
    activePlotsCount,
    totalPlotsCount: plots.length,
    challenges,
    primaryChallenge,
    claimableChallengesCount,
    streakDay,
    streakClaimedToday,
    floatingXpItems,
    toastMessage,
    selectCompanion,
    triggerCompanionCare,
    plantOnPlot: (plotId: string, cropId: Parameters<typeof plantOnPlot>[1]) =>
      notifyOutcome(plantOnPlot(plotId, cropId)),
    waterPlot: (plotId: string) => notifyOutcome(waterPlot(plotId)),
    speedUpPlot: (plotId: string) => notifyOutcome(speedUpPlot(plotId)),
    harvestPlot: (plotId: string, allowEarly: boolean) =>
      notifyOutcome(harvestPlot(plotId, allowEarly)),
    claimChallenge: (challengeId: string) =>
      notifyOutcome(claimChallenge(challengeId)),
    claimDailyStreak: () => notifyOutcome(claimDailyStreak()),
  };
}
