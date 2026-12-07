export type LightingMode = 'golden' | 'morning';

export type AnimalKind = 'cattle' | 'goat' | 'hen';

export interface ParadeAnimalSpec {
  id: string;
  kind: AnimalKind;
  offsetPx: number;
  baseWidth: number;
  baseHeight: number;
  speedMultiplier: number;
  laneRatio: number;
  variant: 'primary' | 'secondary' | 'tertiary';
  calloutTitle: string;
  calloutSubtitle: string;
}

export interface ParadeAnimalActor {
  spec: ParadeAnimalSpec;
  buttonElement: HTMLButtonElement;
  worldX: number;
  worldY: number;
  renderedScale: number;
  phaseOffset: number;
}

export interface Farmhouse {
  centerX: number;
  baseY: number;
  width: number;
  height: number;
  roofHeight: number;
  hasSilo: boolean;
  lanternCount: number;
  litProgress: number;
  seed: number;
}

export interface MaizeStalk {
  baseX: number;
  baseY: number;
  height: number;
  swayPhase: number;
  cobSide: -1 | 1;
  hasDoubleCob: boolean;
  depthRow: 0 | 1 | 2;
  shimmerProgress: number;
}

export interface SkyCloud {
  centerX: number;
  centerY: number;
  width: number;
  height: number;
  speed: number;
  opacity: number;
}

export interface SkyBird {
  centerX: number;
  centerY: number;
  wingSpan: number;
  speed: number;
  flapPhase: number;
}

export interface AmbientMote {
  coordX: number;
  coordY: number;
  radius: number;
  velX: number;
  velY: number;
  alpha: number;
  phase: number;
}

export interface SparkleParticle {
  coordX: number;
  coordY: number;
  velX: number;
  velY: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  isStar: boolean;
}

export interface DustPuff {
  coordX: number;
  coordY: number;
  velX: number;
  velY: number;
  radius: number;
  life: number;
  maxLife: number;
}

export interface ChimneyPuff {
  coordX: number;
  coordY: number;
  velX: number;
  velY: number;
  radius: number;
  life: number;
  maxLife: number;
}

export interface FarmStageState {
  width: number;
  height: number;
  dpr: number;
  isPlaying: boolean;
  lightingMode: LightingMode;
  audioEnabled: boolean;
  elapsedSeconds: number;
  cycleSeconds: number;
  cycleDurationSeconds: number;
  roadTopY: number;
  roadHeight: number;
  baseScale: number;
  herdLeadX: number;
  parallaxOffset: number;
}
