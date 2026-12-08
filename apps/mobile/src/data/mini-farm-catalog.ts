import type {
  PlayCompanionState,
  PlayDailyChallenge,
  PlayFarmLevelInfo,
  PlayPlantOption,
  PlayPlotCropId,
  PlayPlotState,
  PlayStreakDay,
} from '@agrochord/types';

export const PLAY_FARM_LEVELS: readonly PlayFarmLevelInfo[] = [
  { level: 1, minXp: 0, nextLevelXp: 80 },
  { level: 2, minXp: 80, nextLevelXp: 160 },
  { level: 3, minXp: 160, nextLevelXp: 240 },
  { level: 4, minXp: 240, nextLevelXp: 640 },
  { level: 5, minXp: 640, nextLevelXp: 1000 },
  { level: 6, minXp: 1000, nextLevelXp: 1450 },
  { level: 7, minXp: 1450, nextLevelXp: null },
];

export interface ResolvedPlayFarmLevel {
  readonly currentLevel: PlayFarmLevelInfo;
  readonly xpIntoLevel: number;
  readonly xpSpan: number;
  readonly progress: number;
}

export function resolvePlayFarmLevel(totalXp: number): ResolvedPlayFarmLevel {
  const fallbackLevel = PLAY_FARM_LEVELS[0] as PlayFarmLevelInfo;
  let currentLevel = fallbackLevel;

  for (const levelItem of PLAY_FARM_LEVELS) {
    if (totalXp >= levelItem.minXp) {
      currentLevel = levelItem;
    }
  }

  if (currentLevel.nextLevelXp === null) {
    return {
      currentLevel,
      xpIntoLevel: totalXp - currentLevel.minXp,
      xpSpan: 1,
      progress: 1,
    };
  }

  const xpSpan = Math.max(1, currentLevel.nextLevelXp - currentLevel.minXp);
  const xpIntoLevel = Math.max(0, totalXp - currentLevel.minXp);

  return {
    currentLevel,
    xpIntoLevel,
    xpSpan,
    progress: Math.min(1, xpIntoLevel / xpSpan),
  };
}

export const INITIAL_PLAY_COMPANIONS: readonly PlayCompanionState[] = [
  {
    id: 'chicken',
    name: 'Chicken',
    careVerb: 'Feed',
    careXp: 10,
    level: 2,
    xp: 120,
    xpToNextLevel: 200,
    rewardTitle: 'Next Level Rewards',
    rewardIcon: 'egg',
    nextTierRewards: [
      '+1 Egg per day · +60 Coins',
      '+2 Eggs per day · +95 Coins',
      'Golden Flock · +150 Coins',
    ],
    linkedHoldingId: 'holding-layer-hens',
    imageKey: 'play-chicken-hero',
  },
  {
    id: 'goat',
    name: 'Goat',
    careVerb: 'Feed',
    careXp: 10,
    level: 1,
    xp: 40,
    xpToNextLevel: 150,
    rewardTitle: 'Next Level Rewards',
    rewardIcon: 'coin',
    nextTierRewards: [
      '+50 Bonus Coins on level up',
      '+85 Bonus Coins on level up',
      'Prize Herd · +130 Coins',
    ],
    linkedHoldingId: null,
    imageKey: 'play-goat-hero',
  },
  {
    id: 'maize',
    name: 'Maize',
    careVerb: 'Water',
    careXp: 10,
    level: 2,
    xp: 80,
    xpToNextLevel: 200,
    rewardTitle: 'Next Level Rewards',
    rewardIcon: 'sprout',
    nextTierRewards: [
      '+15% Maize yield · +65 Coins',
      '+25% Maize yield · +100 Coins',
      'Golden Ears · +160 Coins',
    ],
    linkedHoldingId: 'holding-maize-crop',
    imageKey: 'play-maize-hero',
  },
  {
    id: 'tomato',
    name: 'Tomato',
    careVerb: 'Water',
    careXp: 10,
    level: 1,
    xp: 30,
    xpToNextLevel: 150,
    rewardTitle: 'Next Level Rewards',
    rewardIcon: 'sprout',
    nextTierRewards: [
      '+55 Coins harvest boost',
      '+90 Coins harvest boost',
      'Heirloom Vine · +140 Coins',
    ],
    linkedHoldingId: null,
    imageKey: 'play-tomato-hero',
  },
  {
    id: 'cattle',
    name: 'Cattle',
    careVerb: 'Feed',
    careXp: 12,
    level: 2,
    xp: 90,
    xpToNextLevel: 200,
    rewardTitle: 'Next Level Rewards',
    rewardIcon: 'coin',
    nextTierRewards: [
      '+75 Bonus Coins on level up',
      '+120 Bonus Coins on level up',
      'Prize Pasture · +190 Coins',
    ],
    linkedHoldingId: 'holding-cattle-2',
    imageKey: 'play-cattle-hero',
  },
];

export const PLAY_PLANT_OPTIONS: readonly PlayPlantOption[] = [
  {
    id: 'maize',
    name: 'Maize',
    growDurationSec: 120,
    seedCostCoins: 25,
    harvestCoins: 120,
    harvestXp: 45,
    speedUpCostCoins: 50,
    isoImageKey: 'play-iso-maize',
    heroImageKey: 'play-maize-hero',
  },
  {
    id: 'vegetables',
    name: 'Vegetables',
    growDurationSec: 150,
    seedCostCoins: 35,
    harvestCoins: 150,
    harvestXp: 55,
    speedUpCostCoins: 50,
    isoImageKey: 'play-iso-vegetables',
    heroImageKey: 'play-tomato-hero',
  },
  {
    id: 'tomato',
    name: 'Tomato',
    growDurationSec: 90,
    seedCostCoins: 20,
    harvestCoins: 95,
    harvestXp: 35,
    speedUpCostCoins: 40,
    isoImageKey: 'play-iso-vegetables',
    heroImageKey: 'play-tomato-hero',
  },
  {
    id: 'cattle',
    name: 'Cattle',
    growDurationSec: 210,
    seedCostCoins: 60,
    harvestCoins: 240,
    harvestXp: 80,
    speedUpCostCoins: 65,
    isoImageKey: 'play-iso-cattle',
    heroImageKey: 'play-cattle-hero',
  },
];

export const PLAY_PLANT_BY_ID: Record<PlayPlotCropId, PlayPlantOption> = {
  maize: PLAY_PLANT_OPTIONS[0] as PlayPlantOption,
  vegetables: PLAY_PLANT_OPTIONS[1] as PlayPlantOption,
  tomato: PLAY_PLANT_OPTIONS[2] as PlayPlantOption,
  cattle: PLAY_PLANT_OPTIONS[3] as PlayPlantOption,
};

export const INITIAL_PLAY_PLOTS: readonly PlayPlotState[] = [
  {
    plotId: 'plot-a1',
    plotCode: 'Plot A1',
    status: 'growing',
    unlockFarmLevel: 1,
    cropId: 'maize',
    cropName: 'Maize',
    totalDurationSec: 200,
    remainingSec: 60,
    watered: true,
    wateredAtLabel: 'Today, 9:15 AM',
    speedUpCostCoins: 50,
    fullHarvestCoins: 120,
    fullHarvestXp: 45,
  },
  {
    plotId: 'plot-a2',
    plotCode: 'Plot A2',
    status: 'growing',
    unlockFarmLevel: 1,
    cropId: 'vegetables',
    cropName: 'Vegetables',
    totalDurationSec: 240,
    remainingSec: 132,
    watered: false,
    wateredAtLabel: null,
    speedUpCostCoins: 50,
    fullHarvestCoins: 150,
    fullHarvestXp: 55,
  },
  {
    plotId: 'plot-a3',
    plotCode: 'Plot A3',
    status: 'empty',
    unlockFarmLevel: 1,
    cropId: null,
    cropName: null,
    totalDurationSec: 0,
    remainingSec: 0,
    watered: false,
    wateredAtLabel: null,
    speedUpCostCoins: 0,
    fullHarvestCoins: 0,
    fullHarvestXp: 0,
  },
  {
    plotId: 'plot-a4',
    plotCode: 'Plot A4',
    status: 'growing',
    unlockFarmLevel: 1,
    cropId: 'cattle',
    cropName: 'Cattle',
    totalDurationSec: 300,
    remainingSec: 210,
    watered: false,
    wateredAtLabel: null,
    speedUpCostCoins: 65,
    fullHarvestCoins: 240,
    fullHarvestXp: 80,
  },
  {
    plotId: 'plot-a5',
    plotCode: 'Plot A5',
    status: 'locked',
    unlockFarmLevel: 5,
    cropId: null,
    cropName: null,
    totalDurationSec: 0,
    remainingSec: 0,
    watered: false,
    wateredAtLabel: null,
    speedUpCostCoins: 0,
    fullHarvestCoins: 0,
    fullHarvestXp: 0,
  },
  {
    plotId: 'plot-a6',
    plotCode: 'Plot A6',
    status: 'locked',
    unlockFarmLevel: 6,
    cropId: null,
    cropName: null,
    totalDurationSec: 0,
    remainingSec: 0,
    watered: false,
    wateredAtLabel: null,
    speedUpCostCoins: 0,
    fullHarvestCoins: 0,
    fullHarvestXp: 0,
  },
];

export const INITIAL_PLAY_CHALLENGES: readonly PlayDailyChallenge[] = [
  {
    id: 'feed-animals',
    title: 'Daily Challenge',
    description: 'Feed any animal 3 times',
    targetCount: 3,
    currentCount: 1,
    rewardCoins: 80,
    rewardXp: 35,
    claimed: false,
  },
  {
    id: 'water-plot',
    title: 'Plot Caretaker',
    description: 'Water or speed up 1 farm plot',
    targetCount: 1,
    currentCount: 0,
    rewardCoins: 65,
    rewardXp: 25,
    claimed: false,
  },
  {
    id: 'harvest-plot',
    title: 'Harvest Collector',
    description: 'Harvest 1 crop or livestock plot',
    targetCount: 1,
    currentCount: 0,
    rewardCoins: 110,
    rewardXp: 45,
    claimed: false,
  },
];

export const PLAY_STREAK_DAYS: readonly PlayStreakDay[] = [
  {
    dayNumber: 1,
    label: 'Day 1',
    rewardCoins: 40,
    rewardXp: 20,
    summary: '+40 Coins',
  },
  {
    dayNumber: 2,
    label: 'Day 2',
    rewardCoins: 60,
    rewardXp: 25,
    summary: '+60 Coins',
  },
  {
    dayNumber: 3,
    label: 'Day 3',
    rewardCoins: 90,
    rewardXp: 35,
    summary: '+90 Coins',
  },
  {
    dayNumber: 4,
    label: 'Day 4',
    rewardCoins: 110,
    rewardXp: 40,
    summary: '+110 Coins',
  },
  {
    dayNumber: 5,
    label: 'Day 5',
    rewardCoins: 150,
    rewardXp: 55,
    summary: '+150 Coins',
  },
  {
    dayNumber: 6,
    label: 'Day 6',
    rewardCoins: 200,
    rewardXp: 70,
    summary: '+200 Coins',
  },
  {
    dayNumber: 7,
    label: 'Day 7',
    rewardCoins: 300,
    rewardXp: 100,
    summary: '+300 Coins',
  },
];

export function formatPlotRemainingTime(remainingSec: number): string {
  if (remainingSec <= 0) {
    return 'Ready!';
  }

  const hours = Math.floor(remainingSec / 3600);
  const minutes = Math.floor((remainingSec % 3600) / 60);
  const seconds = remainingSec % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }
  return `${seconds}s`;
}
