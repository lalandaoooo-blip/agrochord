import { buildAnimalSvg } from './animal-svgs';
import { FarmAudioEngine } from './farm-audio';
import {
  renderFarmBackground,
  renderFarmForeground,
  type FarmSceneCollections,
} from './farm-canvas-renderer';
import type {
  AmbientMote,
  FarmStageState,
  LightingMode,
  ParadeAnimalActor,
  ParadeAnimalSpec,
} from './types';

const BASE_WALK_SPEED_PX_PER_SEC = 36;

const PARADE_CAST: readonly ParadeAnimalSpec[] = [
  {
    id: 'cattle-1',
    kind: 'cattle',
    offsetPx: 140,
    baseWidth: 180,
    baseHeight: 124,
    speedMultiplier: 0.96,
    laneRatio: 0.44,
    variant: 'primary',
    calloutTitle: 'Insured Cattle',
    calloutSubtitle: '18–24% Est. Return · 6 Months',
  },
  {
    id: 'hen-1',
    kind: 'hen',
    offsetPx: 270,
    baseWidth: 68,
    baseHeight: 62,
    speedMultiplier: 1.07,
    laneRatio: 0.64,
    variant: 'primary',
    calloutTitle: 'Layer Hens',
    calloutSubtitle: 'Recurring Weekly Egg Yields',
  },
  {
    id: 'goat-1',
    kind: 'goat',
    offsetPx: 360,
    baseWidth: 120,
    baseHeight: 96,
    speedMultiplier: 1.02,
    laneRatio: 0.56,
    variant: 'primary',
    calloutTitle: 'Managed Goats',
    calloutSubtitle: '5% Insurance Protection Included',
  },
  {
    id: 'cattle-2',
    kind: 'cattle',
    offsetPx: 500,
    baseWidth: 180,
    baseHeight: 124,
    speedMultiplier: 0.94,
    laneRatio: 0.49,
    variant: 'secondary',
    calloutTitle: 'Cattle Herd Lot',
    calloutSubtitle: 'Tracked With 4-Hour Market Pricing',
  },
  {
    id: 'hen-2',
    kind: 'hen',
    offsetPx: 620,
    baseWidth: 68,
    baseHeight: 62,
    speedMultiplier: 1.08,
    laneRatio: 0.69,
    variant: 'secondary',
    calloutTitle: 'Layer Hens',
    calloutSubtitle: '72-Week Producing Batch',
  },
  {
    id: 'hen-3',
    kind: 'hen',
    offsetPx: 685,
    baseWidth: 68,
    baseHeight: 62,
    speedMultiplier: 1.06,
    laneRatio: 0.62,
    variant: 'tertiary',
    calloutTitle: 'Free-Range Poultry',
    calloutSubtitle: 'Grow Livestock From Your Phone',
  },
  {
    id: 'goat-2',
    kind: 'goat',
    offsetPx: 775,
    baseWidth: 120,
    baseHeight: 96,
    speedMultiplier: 1.01,
    laneRatio: 0.54,
    variant: 'secondary',
    calloutTitle: 'Pasture Goats',
    calloutSubtitle: 'Verified Farm Partners',
  },
  {
    id: 'cattle-3',
    kind: 'cattle',
    offsetPx: 910,
    baseWidth: 180,
    baseHeight: 124,
    speedMultiplier: 0.95,
    laneRatio: 0.45,
    variant: 'primary',
    calloutTitle: 'Premium Dairy Cattle',
    calloutSubtitle: 'Backed by Farm Care & Vet Checks',
  },
  {
    id: 'goat-3',
    kind: 'goat',
    offsetPx: 1065,
    baseWidth: 120,
    baseHeight: 96,
    speedMultiplier: 1.03,
    laneRatio: 0.58,
    variant: 'primary',
    calloutTitle: 'Pasture Goats',
    calloutSubtitle: 'Transparent Ownership Ledger',
  },
  {
    id: 'hen-4',
    kind: 'hen',
    offsetPx: 1150,
    baseWidth: 68,
    baseHeight: 62,
    speedMultiplier: 1.07,
    laneRatio: 0.68,
    variant: 'primary',
    calloutTitle: 'Layer Hens',
    calloutSubtitle: 'Recurring Weekly Egg Yields',
  },
  {
    id: 'cattle-4',
    kind: 'cattle',
    offsetPx: 1245,
    baseWidth: 180,
    baseHeight: 124,
    speedMultiplier: 0.97,
    laneRatio: 0.48,
    variant: 'secondary',
    calloutTitle: 'Insured Cattle',
    calloutSubtitle: 'Full Audit Trail Every 4 Hours',
  },
  {
    id: 'hen-5',
    kind: 'hen',
    offsetPx: 1385,
    baseWidth: 68,
    baseHeight: 62,
    speedMultiplier: 1.08,
    laneRatio: 0.65,
    variant: 'secondary',
    calloutTitle: 'Layer Hens',
    calloutSubtitle: '72-Week Producing Batch',
  },
  {
    id: 'goat-4',
    kind: 'goat',
    offsetPx: 1475,
    baseWidth: 120,
    baseHeight: 96,
    speedMultiplier: 1.0,
    laneRatio: 0.53,
    variant: 'secondary',
    calloutTitle: 'Managed Goats',
    calloutSubtitle: '5% Insurance Protection Included',
  },
  {
    id: 'cattle-5',
    kind: 'cattle',
    offsetPx: 1610,
    baseWidth: 180,
    baseHeight: 124,
    speedMultiplier: 0.95,
    laneRatio: 0.46,
    variant: 'primary',
    calloutTitle: 'Beef & Dairy Herd',
    calloutSubtitle: '5–6 Month Growth Cycles',
  },
  {
    id: 'goat-5',
    kind: 'goat',
    offsetPx: 1755,
    baseWidth: 120,
    baseHeight: 96,
    speedMultiplier: 1.02,
    laneRatio: 0.59,
    variant: 'primary',
    calloutTitle: 'Pasture Goats',
    calloutSubtitle: 'Verified Farm Partners',
  },
  {
    id: 'hen-6',
    kind: 'hen',
    offsetPx: 1840,
    baseWidth: 68,
    baseHeight: 62,
    speedMultiplier: 1.07,
    laneRatio: 0.7,
    variant: 'tertiary',
    calloutTitle: 'Free-Range Poultry',
    calloutSubtitle: 'Start From ₦12,500 Per Hen',
  },
];

export interface FarmStageCallbacks {
  onStateChange: (snapshot: {
    isPlaying: boolean;
    lightingMode: LightingMode;
    audioEnabled: boolean;
  }) => void;
}

export class FarmStageController {
  private readonly stageElement: HTMLElement;
  private readonly bgCanvas: HTMLCanvasElement;
  private readonly fgCanvas: HTMLCanvasElement;
  private readonly paradeLayer: HTMLElement;
  private readonly calloutElement: HTMLElement;
  private readonly calloutTitleElement: HTMLElement;
  private readonly calloutSubtitleElement: HTMLElement;
  private readonly bgCtx: CanvasRenderingContext2D;
  private readonly fgCtx: CanvasRenderingContext2D;
  private readonly audioEngine = new FarmAudioEngine();
  private readonly callbacks: FarmStageCallbacks;

  private readonly state: FarmStageState;
  private readonly collections: FarmSceneCollections = {
    clouds: [],
    birds: [],
    farmhouses: [],
    maizeStalks: [],
    chimneyPuffs: [],
    dustPuffs: [],
    ambientMotes: [],
    sparkles: [],
  };

  private paradeActors: ParadeAnimalActor[] = [];
  private animationFrameId: number | null = null;
  private lastFrameMs = 0;
  private calloutHideTimerId: number | null = null;

  public constructor(
    elements: {
      stage: HTMLElement;
      bgCanvas: HTMLCanvasElement;
      fgCanvas: HTMLCanvasElement;
      paradeLayer: HTMLElement;
      calloutElement: HTMLElement;
      calloutTitleElement: HTMLElement;
      calloutSubtitleElement: HTMLElement;
    },
    callbacks: FarmStageCallbacks,
  ) {
    this.stageElement = elements.stage;
    this.bgCanvas = elements.bgCanvas;
    this.fgCanvas = elements.fgCanvas;
    this.paradeLayer = elements.paradeLayer;
    this.calloutElement = elements.calloutElement;
    this.calloutTitleElement = elements.calloutTitleElement;
    this.calloutSubtitleElement = elements.calloutSubtitleElement;
    this.callbacks = callbacks;

    const bgContext = this.bgCanvas.getContext('2d');
    const fgContext = this.fgCanvas.getContext('2d');
    if (!bgContext || !fgContext) {
      throw new Error('Unable to initialize 2D canvas contexts.');
    }
    this.bgCtx = bgContext;
    this.fgCtx = fgContext;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    this.state = {
      width: window.innerWidth,
      height: window.innerHeight,
      dpr: Math.min(window.devicePixelRatio || 1, 2),
      isPlaying: !prefersReducedMotion,
      lightingMode: 'golden',
      audioEnabled: false,
      elapsedSeconds: 0,
      cycleSeconds: 0,
      cycleDurationSeconds: 45,
      roadTopY: 0,
      roadHeight: 0,
      baseScale: 1,
      herdLeadX: 0,
      parallaxOffset: 0,
    };

    if (!this.state.isPlaying) {
      this.stageElement.classList.add('paused');
    }

    this.mountParadeActors();
    this.handleResize();
    this.notifyCallbacks();
  }

  public start(): void {
    window.addEventListener('resize', this.handleResize);
    this.lastFrameMs = performance.now();
    this.updateSimulation(0);
    this.renderFrame();
    this.animationFrameId = window.requestAnimationFrame(this.frameLoop);
  }

  public destroy(): void {
    window.removeEventListener('resize', this.handleResize);
    if (this.animationFrameId !== null) {
      window.cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    this.audioEngine.stopAmbient();
  }

  public triggerHarvestBurst(): void {
    const originX =
      this.state.herdLeadX > 80 && this.state.herdLeadX < this.state.width - 80
        ? this.state.herdLeadX
        : this.state.width * 0.5;
    const originY = this.state.roadTopY + this.state.roadHeight * 0.35;
    this.spawnSparkleBurst(originX, originY, 44);
    this.audioEngine.playHarvestChime();
  }

  private notifyCallbacks(): void {
    this.callbacks.onStateChange({
      isPlaying: this.state.isPlaying,
      lightingMode: this.state.lightingMode,
      audioEnabled: this.state.audioEnabled,
    });
  }

  private mountParadeActors(): void {
    this.paradeLayer.innerHTML = '';
    this.paradeActors = PARADE_CAST.map((spec, actorIndex) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'parade-actor';
      button.ariaLabel = `${spec.calloutTitle}: ${spec.calloutSubtitle}`;
      button.style.zIndex = String(Math.round(spec.laneRatio * 100));
      button.innerHTML = buildAnimalSvg(spec.kind, spec.variant);

      const actor: ParadeAnimalActor = {
        spec,
        buttonElement: button,
        worldX: -300,
        worldY: 0,
        renderedScale: 1,
        phaseOffset: actorIndex * 0.45,
      };

      button.addEventListener('click', () => {
        const centerX =
          actor.worldX + spec.baseWidth * actor.renderedScale * 0.5;
        const centerY =
          actor.worldY + spec.baseHeight * actor.renderedScale * 0.35;
        this.spawnSparkleBurst(centerX, centerY, 34);
        this.audioEngine.playHarvestChime();
        this.showAnimalCallout(centerX, actor.worldY, spec);
      });

      this.paradeLayer.appendChild(button);
      return actor;
    });
  }

  private showAnimalCallout(
    anchorX: number,
    anchorY: number,
    spec: ParadeAnimalSpec,
  ): void {
    const clampedX = Math.max(115, Math.min(this.state.width - 115, anchorX));
    this.calloutTitleElement.textContent = spec.calloutTitle;
    this.calloutSubtitleElement.textContent = spec.calloutSubtitle;
    this.calloutElement.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${anchorY.toFixed(1)}px, 0) translate(-50%, -115%)`;
    this.calloutElement.hidden = false;

    if (this.calloutHideTimerId !== null) {
      window.clearTimeout(this.calloutHideTimerId);
    }
    this.calloutHideTimerId = window.setTimeout(() => {
      this.calloutElement.hidden = true;
    }, 3200);
  }

  private readonly handleResize = (): void => {
    this.state.width = window.innerWidth;
    this.state.height = window.innerHeight;
    this.state.dpr = Math.min(window.devicePixelRatio || 1, 2);

    [this.bgCanvas, this.fgCanvas].forEach((canvas) => {
      canvas.width = Math.floor(this.state.width * this.state.dpr);
      canvas.height = Math.floor(this.state.height * this.state.dpr);
      canvas.style.width = `${this.state.width}px`;
      canvas.style.height = `${this.state.height}px`;
    });

    this.bgCtx.setTransform(this.state.dpr, 0, 0, this.state.dpr, 0, 0);
    this.fgCtx.setTransform(this.state.dpr, 0, 0, this.state.dpr, 0, 0);

    this.initSceneEntities();
    if (!this.state.isPlaying) {
      this.updateSimulation(0);
      this.renderFrame();
    }
  };

  private initSceneEntities(): void {
    const width = this.state.width;
    const height = this.state.height;

    this.state.roadTopY = height * 0.775;
    this.state.roadHeight = height - this.state.roadTopY;
    this.state.baseScale = Math.max(
      0.56,
      Math.min(1.06, Math.min(width / 1020, height / 640)),
    );

    this.collections.clouds = [
      {
        centerX: width * 0.16,
        centerY: height * 0.17,
        width: 170,
        height: 52,
        speed: 4.5,
        opacity: 0.75,
      },
      {
        centerX: width * 0.54,
        centerY: height * 0.12,
        width: 210,
        height: 58,
        speed: 3.4,
        opacity: 0.65,
      },
      {
        centerX: width * 0.84,
        centerY: height * 0.22,
        width: 155,
        height: 46,
        speed: 5.0,
        opacity: 0.7,
      },
    ];

    const birdCount = width < 640 ? 4 : 7;
    this.collections.birds = Array.from({ length: birdCount }, (_, index) => ({
      centerX: (index / birdCount) * width,
      centerY: height * (0.14 + (index % 3) * 0.06),
      wingSpan: 7 + (index % 3) * 2.5,
      speed: 18 + (index % 4) * 5,
      flapPhase: index * 1.1,
    }));

    const farmhouseAnchors =
      width < 640 ? [0.22, 0.78] : [0.16, 0.5, 0.84];
    this.collections.farmhouses = farmhouseAnchors.map((ratio, index) => {
      const boxWidth = (width < 640 ? 64 : 84) + (index % 2) * 14;
      const boxHeight = boxWidth * 0.62;
      return {
        centerX: width * ratio,
        baseY: this.state.roadTopY - height * 0.048 - (index % 2) * 8,
        width: boxWidth,
        height: boxHeight,
        roofHeight: boxWidth * 0.42,
        hasSilo: index % 2 === 0,
        lanternCount: 7,
        litProgress: 0.92,
        seed: index * 11.7,
      };
    });

    const maizeCount = width < 640 ? 28 : 54;
    this.collections.maizeStalks = Array.from(
      { length: maizeCount },
      (_, index) => {
        const depthRow = (index % 3) as 0 | 1 | 2;
        const fraction = (index + 0.35 + Math.random() * 0.3) / maizeCount;
        const stalkHeight =
          (width < 640 ? 52 : 76) * (0.8 + depthRow * 0.14);
        return {
          baseX: fraction * width,
          baseY: this.state.roadTopY - 24 + depthRow * 10,
          height: stalkHeight,
          swayPhase: index * 0.55,
          cobSide: index % 2 === 0 ? 1 : -1,
          hasDoubleCob: index % 4 === 0,
          depthRow,
          shimmerProgress: 0.75,
        };
      },
    );

    const moteTarget = width < 640 ? 28 : 48;
    this.collections.ambientMotes = Array.from(
      { length: moteTarget },
      (): AmbientMote => ({
        coordX: Math.random() * width,
        coordY: Math.random() * height * 0.92,
        radius: 1.2 + Math.random() * 2.1,
        velX: 6 + Math.random() * 12,
        velY: -3 - Math.random() * 8,
        alpha: 0.25 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
      }),
    );
  }

  private spawnSparkleBurst(
    originX: number,
    originY: number,
    particleCount: number,
  ): void {
    const colors = ['#FFF8DF', '#F2B932', '#DDE8D4', '#FFFFFF', '#FFE08A'];
    for (let idx = 0; idx < particleCount; idx += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 38 + Math.random() * 175;
      const colorIndex = Math.floor(Math.random() * colors.length);
      this.collections.sparkles.push({
        coordX: originX + (Math.random() - 0.5) * 42,
        coordY: originY + (Math.random() - 0.5) * 24,
        velX: Math.cos(angle) * speed,
        velY: Math.sin(angle) * speed - 48,
        size: 2.2 + Math.random() * 4.2,
        life: 0,
        maxLife: 0.8 + Math.random() * 0.95,
        color: colors[colorIndex] ?? '#F2B932',
        isStar: Math.random() > 0.3,
      });
    }
  }

  private readonly frameLoop = (nowMs: number): void => {
    const rawDelta = Math.max(0, (nowMs - this.lastFrameMs) / 1000);
    this.lastFrameMs = nowMs;
    const clampedDelta = Math.min(rawDelta, 0.05);

    if (this.state.isPlaying) {
      this.updateSimulation(clampedDelta);
      this.renderFrame();
    }

    this.animationFrameId = window.requestAnimationFrame(this.frameLoop);
  };

  private updateSimulation(deltaSeconds: number): void {
    this.state.elapsedSeconds += deltaSeconds;
    this.state.parallaxOffset += deltaSeconds * 4.5;

    const loopSpan = Math.max(
      this.state.width + 420,
      1920 * this.state.baseScale,
    );
    const leftEntryX = -220;
    const walkSpeedPx =
      BASE_WALK_SPEED_PX_PER_SEC * Math.max(0.75, this.state.baseScale);

    this.paradeActors.forEach((actor) => {
      const rawTravel =
        actor.spec.offsetPx * this.state.baseScale +
        this.state.elapsedSeconds * walkSpeedPx * actor.spec.speedMultiplier;
      const wrappedOffset = ((rawTravel % loopSpan) + loopSpan) % loopSpan;
      const actorX = leftEntryX + wrappedOffset;

      const scale =
        this.state.baseScale *
        (actor.spec.kind === 'hen'
          ? 0.92
          : actor.spec.kind === 'goat'
            ? 0.94
            : 1);
      const laneY =
        this.state.roadTopY + this.state.roadHeight * actor.spec.laneRatio;
      const actorTopY = laneY - actor.spec.baseHeight * scale;

      actor.worldX = actorX;
      actor.worldY = actorTopY;
      actor.renderedScale = scale;

      actor.buttonElement.style.transform = `translate3d(${actorX.toFixed(2)}px, ${actorTopY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;

      if (
        deltaSeconds > 0 &&
        actorX > -120 &&
        actorX < this.state.width + 60 &&
        actor.spec.kind !== 'hen' &&
        Math.random() < deltaSeconds * 1.9
      ) {
        this.collections.dustPuffs.push({
          coordX: actorX + actor.spec.baseWidth * scale * 0.4,
          coordY: laneY - 6,
          velX: -14 - Math.random() * 10,
          velY: -6 - Math.random() * 8,
          radius: 2.8 + Math.random() * 2.6,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.5,
        });
      }
    });

    const leadActor = this.paradeActors[0];
    this.state.herdLeadX = leadActor
      ? leadActor.worldX + leadActor.spec.baseWidth * leadActor.renderedScale * 0.5
      : this.state.width * 0.5;

    this.collections.farmhouses.forEach((house) => {
      const hasNearbyAnimal = this.paradeActors.some((actor) => {
        const actorCenter =
          actor.worldX + actor.spec.baseWidth * actor.renderedScale * 0.5;
        return Math.abs(actorCenter - house.centerX) < 260;
      });
      const targetGlow = hasNearbyAnimal ? 1 : 0.65;
      house.litProgress += (targetGlow - house.litProgress) * Math.min(1, deltaSeconds * 1.8);

      if (deltaSeconds > 0 && Math.random() < deltaSeconds * 1.8) {
        this.collections.chimneyPuffs.push({
          coordX: house.centerX + house.width * 0.24,
          coordY: house.baseY - house.height - house.roofHeight * 0.65,
          velX: -5 - Math.random() * 7,
          velY: -10 - Math.random() * 7,
          radius: 2.8 + Math.random() * 2.4,
          life: 0,
          maxLife: 2.2 + Math.random() * 1,
        });
      }
    });

    this.collections.maizeStalks.forEach((stalk) => {
      const hasNearbyAnimal = this.paradeActors.some((actor) => {
        const actorCenter =
          actor.worldX + actor.spec.baseWidth * actor.renderedScale * 0.5;
        return Math.abs(actorCenter - stalk.baseX) < 160;
      });
      const targetShimmer = hasNearbyAnimal ? 1 : 0.45;
      stalk.shimmerProgress +=
        (targetShimmer - stalk.shimmerProgress) *
        Math.min(1, deltaSeconds * 2.4);
    });

    this.collections.clouds.forEach((cloud) => {
      cloud.centerX += cloud.speed * deltaSeconds;
      if (cloud.centerX - cloud.width > this.state.width + 60) {
        cloud.centerX = -cloud.width;
      }
    });

    this.collections.birds.forEach((bird) => {
      bird.centerX += bird.speed * deltaSeconds;
      if (bird.centerX > this.state.width + 40) {
        bird.centerX = -40;
      }
    });

    this.collections.ambientMotes.forEach((mote) => {
      mote.coordX += mote.velX * deltaSeconds;
      mote.coordY +=
        (mote.velY + Math.sin(this.state.elapsedSeconds + mote.phase) * 5) *
        deltaSeconds;
      if (mote.coordY < -10) {
        mote.coordY = this.state.height * 0.9;
      }
      if (mote.coordX > this.state.width + 12) {
        mote.coordX = -12;
      }
    });

    for (let idx = this.collections.sparkles.length - 1; idx >= 0; idx -= 1) {
      const sparkle = this.collections.sparkles[idx];
      if (!sparkle) {
        continue;
      }
      sparkle.life += deltaSeconds;
      if (sparkle.life >= sparkle.maxLife) {
        this.collections.sparkles.splice(idx, 1);
        continue;
      }
      sparkle.coordX += sparkle.velX * deltaSeconds;
      sparkle.coordY += sparkle.velY * deltaSeconds;
      sparkle.velY += 58 * deltaSeconds;
      sparkle.velX *= 0.985;
    }

    for (let idx = this.collections.dustPuffs.length - 1; idx >= 0; idx -= 1) {
      const puff = this.collections.dustPuffs[idx];
      if (!puff) {
        continue;
      }
      puff.life += deltaSeconds;
      if (puff.life >= puff.maxLife) {
        this.collections.dustPuffs.splice(idx, 1);
        continue;
      }
      puff.coordX += puff.velX * deltaSeconds;
      puff.coordY += puff.velY * deltaSeconds;
      puff.radius += 6 * deltaSeconds;
    }

    for (
      let idx = this.collections.chimneyPuffs.length - 1;
      idx >= 0;
      idx -= 1
    ) {
      const puff = this.collections.chimneyPuffs[idx];
      if (!puff) {
        continue;
      }
      puff.life += deltaSeconds;
      if (puff.life >= puff.maxLife) {
        this.collections.chimneyPuffs.splice(idx, 1);
        continue;
      }
      puff.coordX += puff.velX * deltaSeconds;
      puff.coordY += puff.velY * deltaSeconds;
      puff.radius += 3.8 * deltaSeconds;
    }
  }

  private renderFrame(): void {
    this.bgCtx.clearRect(0, 0, this.state.width, this.state.height);
    renderFarmBackground(this.bgCtx, this.state, this.collections);

    this.fgCtx.clearRect(0, 0, this.state.width, this.state.height);
    renderFarmForeground(this.fgCtx, this.state, this.collections);
  }
}
