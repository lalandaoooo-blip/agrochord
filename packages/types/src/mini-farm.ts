export type PlayCompanionId =
  | 'chicken'
  | 'goat'
  | 'maize'
  | 'tomato'
  | 'cattle';

export type PlayPlotCropId = 'maize' | 'vegetables' | 'tomato' | 'cattle';

export type PlayPlotStatus = 'locked' | 'empty' | 'growing' | 'ready';

export type PlayRewardIconKind = 'egg' | 'coin' | 'sprout';

export type PlayImageKey =
  | 'play-chicken-hero'
  | 'play-goat-hero'
  | 'play-maize-hero'
  | 'play-tomato-hero'
  | 'play-cattle-hero'
  | 'play-farm-yard'
  | 'play-iso-maize'
  | 'play-iso-vegetables'
  | 'play-iso-cattle'
  | 'play-cutout-chicken'
  | 'play-cutout-cattle'
  | 'play-cutout-maize';

export interface PlayCompanionState {
  readonly id: PlayCompanionId;
  readonly name: string;
  readonly careVerb: 'Feed' | 'Water';
  readonly careXp: number;
  readonly level: number;
  readonly xp: number;
  readonly xpToNextLevel: number;
  readonly rewardTitle: string;
  readonly rewardIcon: PlayRewardIconKind;
  readonly nextTierRewards: readonly [string, string, string];
  readonly linkedHoldingId: string | null;
  readonly imageKey: PlayImageKey;
}

export interface PlayPlotState {
  readonly plotId: string;
  readonly plotCode: string;
  readonly status: PlayPlotStatus;
  readonly unlockFarmLevel: number;
  readonly cropId: PlayPlotCropId | null;
  readonly cropName: string | null;
  readonly totalDurationSec: number;
  readonly remainingSec: number;
  readonly watered: boolean;
  readonly wateredAtLabel: string | null;
  readonly speedUpCostCoins: number;
  readonly fullHarvestCoins: number;
  readonly fullHarvestXp: number;
}

export interface PlayPlantOption {
  readonly id: PlayPlotCropId;
  readonly name: string;
  readonly growDurationSec: number;
  readonly seedCostCoins: number;
  readonly harvestCoins: number;
  readonly harvestXp: number;
  readonly speedUpCostCoins: number;
  readonly isoImageKey: PlayImageKey;
  readonly heroImageKey: PlayImageKey;
}

export interface PlayDailyChallenge {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly targetCount: number;
  readonly currentCount: number;
  readonly rewardCoins: number;
  readonly rewardXp: number;
  readonly claimed: boolean;
}

export interface PlayStreakDay {
  readonly dayNumber: number;
  readonly label: string;
  readonly rewardCoins: number;
  readonly rewardXp: number;
  readonly summary: string;
}

export interface PlayFloatingXp {
  readonly id: string;
  readonly label: string;
  readonly offsetX: number;
}

export interface PlayFarmLevelInfo {
  readonly level: number;
  readonly minXp: number;
  readonly nextLevelXp: number | null;
}
