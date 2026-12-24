interface FarmAnimationElements {
  readonly svgElement: SVGSVGElement;
  readonly stickyViewport: HTMLElement;
  readonly curtainScrim: HTMLElement;
  readonly scrollExploreCue: HTMLElement;
}

interface ParallaxLayer {
  readonly element: SVGGElement;
  readonly factorY: number;
}

interface CloudActor {
  readonly element: SVGGElement;
  readonly baseY: number;
  readonly scaleFactor: number;
  readonly speedPxPerSec: number;
  posX: number;
}

interface BirdFlockActor {
  readonly element: SVGGElement;
  readonly wings: readonly SVGGElement[];
  readonly baseY: number;
  readonly speedPxPerSec: number;
  readonly waveAmplitude: number;
  readonly phaseOffset: number;
  posX: number;
}

interface GrazingBovineActor {
  readonly root: SVGGElement;
  readonly flipGroup: SVGGElement;
  readonly head: SVGGElement;
  readonly ear: SVGGElement;
  readonly tail: SVGGElement;
  readonly legFL: SVGGElement;
  readonly legFR: SVGGElement;
  readonly legBL: SVGGElement;
  readonly legBR: SVGGElement;
  readonly baseX: number;
  readonly baseY: number;
  readonly scaleFactor: number;
  readonly phaseOffset: number;
  readonly grazePeriod: number;
  readonly walkLane: {
    readonly minX: number;
    readonly maxX: number;
    readonly periodSeconds: number;
  } | null;
}

interface SmallLivestockActor {
  readonly root: SVGGElement;
  readonly flipGroup: SVGGElement;
  readonly head: SVGGElement;
  readonly tail: SVGGElement | null;
  readonly legFL: SVGGElement;
  readonly legFR: SVGGElement;
  readonly legBL: SVGGElement;
  readonly legBR: SVGGElement;
  readonly baseX: number;
  readonly baseY: number;
  readonly scaleFactor: number;
  readonly phaseOffset: number;
  readonly grazePeriod: number;
  readonly walkLane: {
    readonly minX: number;
    readonly maxX: number;
    readonly periodSeconds: number;
  } | null;
}

interface HenActor {
  readonly root: SVGGElement;
  readonly body: SVGGElement;
  readonly head: SVGGElement;
  readonly baseX: number;
  readonly baseY: number;
  readonly phaseOffset: number;
}

interface SoilWorkerRig {
  readonly torso: SVGGElement;
  readonly toolArms: SVGGElement;
  readonly clods: readonly SVGCircleElement[];
}

interface PlanterWorkerRig {
  readonly torso: SVGGElement;
  readonly arm: SVGGElement;
}

interface WatererWorkerRig {
  readonly root: SVGGElement;
  readonly flipGroup: SVGGElement;
  readonly torso: SVGGElement;
  readonly waterArm: SVGGElement;
  readonly legLeft: SVGGElement;
  readonly legRight: SVGGElement;
  readonly waterDrops: readonly SVGCircleElement[];
}

interface PoultryWorkerRig {
  readonly torso: SVGGElement;
  readonly throwArm: SVGGElement;
  readonly feedGrains: readonly SVGCircleElement[];
}

interface RoadWalkerRig {
  readonly root: SVGGElement;
  readonly flipGroup: SVGGElement;
  readonly pelvis: SVGGElement;
  readonly torso: SVGGElement;
  readonly frontArm: SVGGElement;
  readonly backArm: SVGGElement;
  readonly frontThigh: SVGGElement;
  readonly frontShin: SVGGElement;
  readonly frontFoot: SVGGElement;
  readonly backThigh: SVGGElement;
  readonly backShin: SVGGElement;
  readonly backFoot: SVGGElement;
  readonly phaseOffset: number;
  readonly lateralOffset: number;
  readonly stepOffsetRad: number;
}

interface HumanLegAngles {
  readonly thighAngle: number;
  readonly kneeAngle: number;
  readonly footAngle: number;
}

interface RoadWaypoint {
  readonly posX: number;
  readonly posY: number;
}

const ROAD_WAYPOINTS: readonly RoadWaypoint[] = [
  { posX: 1044, posY: 244 },
  { posX: 1045, posY: 288 },
  { posX: 1060, posY: 330 },
  { posX: 1117, posY: 364 },
  { posX: 1202, posY: 402 },
  { posX: 1262, posY: 442 },
  { posX: 1222, posY: 482 },
  { posX: 1170, posY: 536 },
  { posX: 1202, posY: 592 },
  { posX: 1304, posY: 642 },
  { posX: 1395, posY: 714 },
  { posX: 1446, posY: 795 },
  { posX: 1478, posY: 872 },
  { posX: 1498, posY: 928 },
];

function computeRoadScale(posY: number): number {
  const depthRatio = clampNumber((posY - 244) / (928 - 244), 0, 1);
  return 0.36 + depthRatio * 0.58;
}

function computeHumanLegAngles(
  phaseRad: number,
  projection: number,
): HumanLegAngles {
  const swingSin = Math.sin(phaseRad);
  const swingCos = Math.cos(phaseRad);
  const thighAngle = -swingSin * 20 * projection;
  const kneeAngle =
    swingCos > 0
      ? Math.pow(swingCos, 1.25) * 36 * projection
      : Math.max(0, -swingSin) * 6 * projection;
  const footAngle = -(thighAngle + kneeAngle) * 0.62;
  return { thighAngle, kneeAngle, footAngle };
}

interface OrchardWorkerRig {
  readonly torso: SVGGElement;
  readonly arms: SVGGElement;
}

function clampNumber(value: number, minValue: number, maxValue: number): number {
  return Math.min(maxValue, Math.max(minValue, value));
}

function easeInOutSine(progress: number): number {
  return -(Math.cos(Math.PI * progress) - 1) / 2;
}

function queryRigGroup(parent: Element, rigName: string): SVGGElement | null {
  return parent.querySelector<SVGGElement>(`[data-rig="${rigName}"]`);
}

export class FarmAnimationController {
  private readonly svgElement: SVGSVGElement;
  private readonly stickyViewport: HTMLElement;
  private readonly curtainScrim: HTMLElement;
  private readonly scrollExploreCue: HTMLElement;
  private readonly reducedMotionQuery: MediaQueryList;

  private readonly parallaxLayers: ParallaxLayer[] = [];
  private readonly clouds: CloudActor[] = [];
  private readonly birdFlocks: BirdFlockActor[] = [];
  private readonly bovines: GrazingBovineActor[] = [];
  private readonly smallLivestock: SmallLivestockActor[] = [];
  private readonly hens: HenActor[] = [];
  private readonly roadWalkers: RoadWalkerRig[] = [];
  private readonly roadCumulativeWorldLengths: number[] = [];
  private roadTotalWorldLength = 1;

  private soilWorker: SoilWorkerRig | null = null;
  private planterWorker: PlanterWorkerRig | null = null;
  private watererWorker: WatererWorkerRig | null = null;
  private poultryWorker: PoultryWorkerRig | null = null;
  private orchardWorker: OrchardWorkerRig | null = null;

  private animationFrameId: number | null = null;
  private lastTimestampMs = 0;
  private elapsedSeconds = 0;
  private isPaused = false;
  private isPortraitMode = false;
  private portraitMinOffsetPx = 0;
  private portraitMaxOffsetPx = 0;

  public constructor(elements: FarmAnimationElements) {
    this.svgElement = elements.svgElement;
    this.stickyViewport = elements.stickyViewport;
    this.curtainScrim = elements.curtainScrim;
    this.scrollExploreCue = elements.scrollExploreCue;
    this.reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.bindActors();
  }

  public start(): void {
    this.updateResponsiveLayout();
    this.applyPortraitPan(0);
    this.handleScroll();

    window.addEventListener('scroll', this.handleScroll, { passive: true });
    window.addEventListener('resize', this.handleResize, { passive: true });
    document.addEventListener('visibilitychange', this.handleVisibilityChange);

    if (this.reducedMotionQuery.matches) {
      this.renderFrame(1.4);
      return;
    }

    this.resumeLoop();
  }

  public destroy(): void {
    this.pauseLoop();
    window.removeEventListener('scroll', this.handleScroll);
    window.removeEventListener('resize', this.handleResize);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
  }

  private bindActors(): void {
    const parallaxSpec: readonly { readonly key: string; readonly factorY: number }[] = [
      { key: 'sky', factorY: 32 },
      { key: 'mountains', factorY: 24 },
      { key: 'midground', factorY: 14 },
      { key: 'orchard', factorY: 4 },
      { key: 'foreground', factorY: -12 },
    ];

    parallaxSpec.forEach((entry) => {
      const group = this.svgElement.querySelector<SVGGElement>(
        `[data-parallax="${entry.key}"]`,
      );
      if (group) {
        this.parallaxLayers.push({ element: group, factorY: entry.factorY });
      }
    });

    const cloudConfigs: readonly {
      readonly startX: number;
      readonly baseY: number;
      readonly scaleFactor: number;
      readonly speed: number;
    }[] = [
      { startX: 160, baseY: 62, scaleFactor: 1.05, speed: 9.5 },
      { startX: 610, baseY: 46, scaleFactor: 0.85, speed: 7.2 },
      { startX: 1090, baseY: 74, scaleFactor: 1.15, speed: 11.4 },
      { startX: 1460, baseY: 52, scaleFactor: 0.78, speed: 8.1 },
    ];

    cloudConfigs.forEach((config, cloudIndex) => {
      const element = this.svgElement.querySelector<SVGGElement>(
        `[data-cloud="${cloudIndex}"]`,
      );
      if (element) {
        this.clouds.push({
          element,
          baseY: config.baseY,
          scaleFactor: config.scaleFactor,
          speedPxPerSec: config.speed,
          posX: config.startX,
        });
      }
    });

    const birdConfigs: readonly {
      readonly startX: number;
      readonly baseY: number;
      readonly speed: number;
      readonly amplitude: number;
      readonly phaseOffset: number;
    }[] = [
      { startX: 310, baseY: 108, speed: 28, amplitude: 10, phaseOffset: 0 },
      { startX: 1040, baseY: 134, speed: 22, amplitude: 8, phaseOffset: 2.3 },
    ];

    birdConfigs.forEach((config, flockIndex) => {
      const element = this.svgElement.querySelector<SVGGElement>(
        `[data-bird-flock="${flockIndex}"]`,
      );
      if (element) {
        const wings = Array.from(
          element.querySelectorAll<SVGGElement>('[data-bird-wing]'),
        );
        this.birdFlocks.push({
          element,
          wings,
          baseY: config.baseY,
          speedPxPerSec: config.speed,
          waveAmplitude: config.amplitude,
          phaseOffset: config.phaseOffset,
          posX: config.startX,
        });
      }
    });

    const bovineConfigs: readonly {
      readonly baseX: number;
      readonly baseY: number;
      readonly scaleFactor: number;
      readonly phaseOffset: number;
      readonly grazePeriod: number;
      readonly walkLane: {
        readonly minX: number;
        readonly maxX: number;
        readonly periodSeconds: number;
      } | null;
    }[] = [
      { baseX: 148, baseY: 406, scaleFactor: 0.92, phaseOffset: 0.3, grazePeriod: 7.4, walkLane: null },
      { baseX: 225, baseY: 492, scaleFactor: 1.02, phaseOffset: 2.8, grazePeriod: 8.2, walkLane: null },
      { baseX: 356, baseY: 392, scaleFactor: 0.88, phaseOffset: 5.1, grazePeriod: 6.9, walkLane: null },
      {
        baseX: 190,
        baseY: 434,
        scaleFactor: 0.94,
        phaseOffset: 1.2,
        grazePeriod: 7.8,
        walkLane: { minX: 158, maxX: 288, periodSeconds: 19 },
      },
      {
        baseX: 345,
        baseY: 444,
        scaleFactor: 0.96,
        phaseOffset: 6.4,
        grazePeriod: 8.6,
        walkLane: { minX: 298, maxX: 425, periodSeconds: 22 },
      },
    ];

    bovineConfigs.forEach((config, bovineIndex) => {
      const root = this.svgElement.querySelector<SVGGElement>(
        `[data-bovine="${bovineIndex}"]`,
      );
      if (!root) {
        return;
      }
      const flipGroup = root.querySelector<SVGGElement>('[data-actor-flip]');
      const head = queryRigGroup(root, 'head');
      const ear = queryRigGroup(root, 'ear');
      const tail = queryRigGroup(root, 'tail');
      const legFL = queryRigGroup(root, 'leg-fl');
      const legFR = queryRigGroup(root, 'leg-fr');
      const legBL = queryRigGroup(root, 'leg-bl');
      const legBR = queryRigGroup(root, 'leg-br');
      if (flipGroup && head && ear && tail && legFL && legFR && legBL && legBR) {
        this.bovines.push({
          root,
          flipGroup,
          head,
          ear,
          tail,
          legFL,
          legFR,
          legBL,
          legBR,
          baseX: config.baseX,
          baseY: config.baseY,
          scaleFactor: config.scaleFactor,
          phaseOffset: config.phaseOffset,
          grazePeriod: config.grazePeriod,
          walkLane: config.walkLane,
        });
      }
    });

    const sheepConfigs: readonly {
      readonly selector: string;
      readonly baseX: number;
      readonly baseY: number;
      readonly scaleFactor: number;
      readonly phaseOffset: number;
      readonly grazePeriod: number;
      readonly walkLane: {
        readonly minX: number;
        readonly maxX: number;
        readonly periodSeconds: number;
      } | null;
    }[] = [
      { selector: '[data-sheep="0"]', baseX: 214, baseY: 348, scaleFactor: 0.86, phaseOffset: 0.8, grazePeriod: 5.8, walkLane: null },
      { selector: '[data-sheep="1"]', baseX: 286, baseY: 360, scaleFactor: 0.88, phaseOffset: 3.1, grazePeriod: 6.4, walkLane: null },
      {
        selector: '[data-sheep="2"]',
        baseX: 145,
        baseY: 356,
        scaleFactor: 0.86,
        phaseOffset: 2.0,
        grazePeriod: 6.0,
        walkLane: { minX: 118, maxX: 244, periodSeconds: 17 },
      },
      { selector: '[data-goat="0"]', baseX: 432, baseY: 374, scaleFactor: 0.88, phaseOffset: 1.5, grazePeriod: 4.9, walkLane: null },
      { selector: '[data-goat="1"]', baseX: 508, baseY: 482, scaleFactor: 0.96, phaseOffset: 4.2, grazePeriod: 5.3, walkLane: null },
      {
        selector: '[data-goat="2"]',
        baseX: 410,
        baseY: 522,
        scaleFactor: 0.98,
        phaseOffset: 0.6,
        grazePeriod: 4.8,
        walkLane: { minX: 350, maxX: 465, periodSeconds: 14.5 },
      },
    ];

    sheepConfigs.forEach((config) => {
      const root = this.svgElement.querySelector<SVGGElement>(config.selector);
      if (!root) {
        return;
      }
      const flipGroup = root.querySelector<SVGGElement>('[data-actor-flip]');
      const head = queryRigGroup(root, 'head');
      const tail = queryRigGroup(root, 'tail');
      const legFL = queryRigGroup(root, 'leg-fl');
      const legFR = queryRigGroup(root, 'leg-fr');
      const legBL = queryRigGroup(root, 'leg-bl');
      const legBR = queryRigGroup(root, 'leg-br');
      if (flipGroup && head && legFL && legFR && legBL && legBR) {
        this.smallLivestock.push({
          root,
          flipGroup,
          head,
          tail,
          legFL,
          legFR,
          legBL,
          legBR,
          baseX: config.baseX,
          baseY: config.baseY,
          scaleFactor: config.scaleFactor,
          phaseOffset: config.phaseOffset,
          grazePeriod: config.grazePeriod,
          walkLane: config.walkLane,
        });
      }
    });

    const henConfigs: readonly { readonly baseX: number; readonly baseY: number; readonly phaseOffset: number }[] = [
      { baseX: 888, baseY: 356, phaseOffset: 0.2 },
      { baseX: 910, baseY: 368, phaseOffset: 1.4 },
      { baseX: 934, baseY: 354, phaseOffset: 2.5 },
    ];

    henConfigs.forEach((config, henIndex) => {
      const root = this.svgElement.querySelector<SVGGElement>(
        `[data-hen="${henIndex}"]`,
      );
      if (!root) {
        return;
      }
      const body = queryRigGroup(root, 'body');
      const head = queryRigGroup(root, 'head');
      if (body && head) {
        this.hens.push({
          root,
          body,
          head,
          baseX: config.baseX,
          baseY: config.baseY,
          phaseOffset: config.phaseOffset,
        });
      }
    });

    const soilRoot = this.svgElement.querySelector<SVGGElement>('#worker-soil');
    if (soilRoot) {
      const torso = queryRigGroup(soilRoot, 'torso');
      const toolArms = queryRigGroup(soilRoot, 'tool-arms');
      const clods = Array.from(
        soilRoot.querySelectorAll<SVGCircleElement>('[data-soil-clod]'),
      );
      if (torso && toolArms) {
        this.soilWorker = { torso, toolArms, clods };
      }
    }

    const planterRoot = this.svgElement.querySelector<SVGGElement>('#worker-planter');
    if (planterRoot) {
      const torso = queryRigGroup(planterRoot, 'torso');
      const arm = queryRigGroup(planterRoot, 'arm');
      if (torso && arm) {
        this.planterWorker = { torso, arm };
      }
    }

    const watererRoot = this.svgElement.querySelector<SVGGElement>('#worker-waterer');
    if (watererRoot) {
      const flipGroup = watererRoot.querySelector<SVGGElement>('[data-actor-flip]');
      const torso = queryRigGroup(watererRoot, 'torso');
      const waterArm = queryRigGroup(watererRoot, 'water-arm');
      const legLeft = queryRigGroup(watererRoot, 'leg-left');
      const legRight = queryRigGroup(watererRoot, 'leg-right');
      const waterDrops = Array.from(
        watererRoot.querySelectorAll<SVGCircleElement>('[data-water-drop]'),
      );
      if (flipGroup && torso && waterArm && legLeft && legRight) {
        this.watererWorker = {
          root: watererRoot,
          flipGroup,
          torso,
          waterArm,
          legLeft,
          legRight,
          waterDrops,
        };
      }
    }

    const poultryRoot = this.svgElement.querySelector<SVGGElement>('#worker-poultry');
    if (poultryRoot) {
      const torso = queryRigGroup(poultryRoot, 'torso');
      const throwArm = queryRigGroup(poultryRoot, 'throw-arm');
      const feedGrains = Array.from(
        poultryRoot.querySelectorAll<SVGCircleElement>('[data-feed-grain]'),
      );
      if (torso && throwArm) {
        this.poultryWorker = { torso, throwArm, feedGrains };
      }
    }

    this.roadCumulativeWorldLengths.push(0);
    let accumulatedWorldLength = 0;
    for (let pointIndex = 1; pointIndex < ROAD_WAYPOINTS.length; pointIndex += 1) {
      const previousPoint = ROAD_WAYPOINTS[pointIndex - 1];
      const currentPoint = ROAD_WAYPOINTS[pointIndex];
      if (!previousPoint || !currentPoint) {
        continue;
      }
      const deltaX = currentPoint.posX - previousPoint.posX;
      const deltaY = currentPoint.posY - previousPoint.posY;
      const screenLength = Math.hypot(deltaX, deltaY);
      const midScale =
        0.5 * (computeRoadScale(previousPoint.posY) + computeRoadScale(currentPoint.posY));
      accumulatedWorldLength += screenLength / Math.max(midScale, 0.2);
      this.roadCumulativeWorldLengths.push(accumulatedWorldLength);
    }
    this.roadTotalWorldLength = Math.max(accumulatedWorldLength, 1);

    const roadWalkerSpecs: readonly {
      readonly phaseOffset: number;
      readonly lateralOffset: number;
      readonly stepOffsetRad: number;
    }[] = [
      { phaseOffset: 0.12, lateralOffset: -5, stepOffsetRad: 0 },
      { phaseOffset: 0.2, lateralOffset: 6, stepOffsetRad: 2.1 },
      { phaseOffset: 0.62, lateralOffset: 1, stepOffsetRad: 4.2 },
    ];

    roadWalkerSpecs.forEach((walkerSpec, walkerIndex) => {
      const root = this.svgElement.querySelector<SVGGElement>(
        `[data-road-walker="${walkerIndex}"]`,
      );
      if (!root) {
        return;
      }
      const flipGroup = root.querySelector<SVGGElement>('[data-actor-flip]');
      const pelvis = queryRigGroup(root, 'pelvis');
      const torso = queryRigGroup(root, 'torso');
      const frontArm = queryRigGroup(root, 'front-arm');
      const backArm = queryRigGroup(root, 'back-arm');
      const frontThigh = queryRigGroup(root, 'front-thigh');
      const frontShin = queryRigGroup(root, 'front-shin');
      const frontFoot = queryRigGroup(root, 'front-foot');
      const backThigh = queryRigGroup(root, 'back-thigh');
      const backShin = queryRigGroup(root, 'back-shin');
      const backFoot = queryRigGroup(root, 'back-foot');
      if (
        flipGroup &&
        pelvis &&
        torso &&
        frontArm &&
        backArm &&
        frontThigh &&
        frontShin &&
        frontFoot &&
        backThigh &&
        backShin &&
        backFoot
      ) {
        this.roadWalkers.push({
          root,
          flipGroup,
          pelvis,
          torso,
          frontArm,
          backArm,
          frontThigh,
          frontShin,
          frontFoot,
          backThigh,
          backShin,
          backFoot,
          phaseOffset: walkerSpec.phaseOffset,
          lateralOffset: walkerSpec.lateralOffset,
          stepOffsetRad: walkerSpec.stepOffsetRad,
        });
      }
    });

    const orchardRoot = this.svgElement.querySelector<SVGGElement>('#worker-orchard');
    if (orchardRoot) {
      const torso = queryRigGroup(orchardRoot, 'torso');
      const arms = queryRigGroup(orchardRoot, 'arms');
      if (torso && arms) {
        this.orchardWorker = { torso, arms };
      }
    }
  }

  private readonly handleResize = (): void => {
    this.updateResponsiveLayout();
    this.applyPortraitPan(this.elapsedSeconds);
    this.handleScroll();
  };

  private readonly handleVisibilityChange = (): void => {
    if (document.hidden) {
      this.pauseLoop();
    } else {
      this.handleScroll();
    }
  };

  private readonly handleScroll = (): void => {
    const viewportHeight = Math.max(window.innerHeight, 1);
    const scrollProgress = clampNumber(window.scrollY / viewportHeight, 0, 1);

    this.parallaxLayers.forEach((layer) => {
      const offsetY = (scrollProgress * layer.factorY).toFixed(2);
      layer.element.setAttribute('transform', `translate(0, ${offsetY})`);
    });

    this.curtainScrim.style.opacity = (scrollProgress * 0.24).toFixed(3);
    this.scrollExploreCue.dataset.hidden = window.scrollY > 40 ? 'true' : 'false';

    const shouldPause = scrollProgress >= 0.99 || document.hidden;
    if (shouldPause) {
      this.pauseLoop();
    } else if (!this.reducedMotionQuery.matches) {
      this.resumeLoop();
    }
  };

  private updateResponsiveLayout(): void {
    const viewportWidth = Math.max(window.innerWidth, 1);
    const viewportHeight = Math.max(window.innerHeight, 1);
    const aspectRatio = viewportWidth / viewportHeight;

    if (aspectRatio >= 1.32) {
      this.isPortraitMode = false;
      this.svgElement.classList.remove('farm-svg-portrait-pan');
      this.svgElement.style.width = '';
      this.svgElement.style.transform = '';
      this.svgElement.setAttribute('viewBox', '0 0 1600 900');
      return;
    }

    if (aspectRatio >= 0.92) {
      this.isPortraitMode = false;
      this.svgElement.classList.remove('farm-svg-portrait-pan');
      this.svgElement.style.width = '';
      this.svgElement.style.transform = '';
      this.svgElement.setAttribute('viewBox', '110 30 1340 870');
      return;
    }

    this.isPortraitMode = true;
    const svgPixelWidth = viewportHeight * (1600 / 900);
    const pixelsPerSvgUnit = viewportHeight / 900;
    const leftMarginPx = 110 * pixelsPerSvgUnit;
    const rightLimitPx = 1480 * pixelsPerSvgUnit;

    this.portraitMinOffsetPx = -leftMarginPx;
    this.portraitMaxOffsetPx = -Math.max(leftMarginPx, rightLimitPx - viewportWidth);

    this.svgElement.setAttribute('viewBox', '0 0 1600 900');
    this.svgElement.classList.add('farm-svg-portrait-pan');
    this.svgElement.style.width = `${svgPixelWidth.toFixed(2)}px`;
  }

  private applyPortraitPan(elapsedSeconds: number): void {
    if (!this.isPortraitMode) {
      return;
    }
    const panProgress = this.reducedMotionQuery.matches
      ? 0.28
      : 0.5 - 0.5 * Math.cos((elapsedSeconds / 24) * Math.PI * 2);
    const offsetPx =
      this.portraitMinOffsetPx +
      (this.portraitMaxOffsetPx - this.portraitMinOffsetPx) * panProgress;
    this.svgElement.style.transform = `translate3d(${offsetPx.toFixed(3)}px, 0, 0)`;
  }

  private pauseLoop(): void {
    if (this.animationFrameId !== null) {
      window.cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    this.isPaused = true;
    this.stickyViewport.classList.add('farm-stage-paused');
  }

  private resumeLoop(): void {
    if (this.animationFrameId !== null) {
      return;
    }
    this.isPaused = false;
    this.stickyViewport.classList.remove('farm-stage-paused');
    this.lastTimestampMs = performance.now();
    this.animationFrameId = window.requestAnimationFrame(this.tickFrame);
  }

  private readonly tickFrame = (timestampMs: number): void => {
    if (this.isPaused) {
      this.animationFrameId = null;
      return;
    }
    const deltaSeconds = Math.min((timestampMs - this.lastTimestampMs) / 1000, 0.05);
    this.lastTimestampMs = timestampMs;
    this.elapsedSeconds += deltaSeconds;

    this.renderFrame(this.elapsedSeconds, deltaSeconds);
    this.animationFrameId = window.requestAnimationFrame(this.tickFrame);
  };

  private renderFrame(elapsedSeconds: number, deltaSeconds = 0): void {
    this.animateClouds(deltaSeconds);
    this.animateBirds(elapsedSeconds, deltaSeconds);
    this.animateWorkers(elapsedSeconds);
    this.animateRoadWalkers(elapsedSeconds);
    this.animateBovines(elapsedSeconds);
    this.animateSmallLivestock(elapsedSeconds);
    this.animateHens(elapsedSeconds);

    if (this.isPortraitMode) {
      this.applyPortraitPan(elapsedSeconds);
    }
  }

  private animateClouds(deltaSeconds: number): void {
    this.clouds.forEach((cloud) => {
      cloud.posX += cloud.speedPxPerSec * deltaSeconds;
      if (cloud.posX > 1720) {
        cloud.posX = -210;
      }
      cloud.element.setAttribute(
        'transform',
        `translate(${cloud.posX.toFixed(1)}, ${cloud.baseY}) scale(${cloud.scaleFactor})`,
      );
    });
  }

  private animateBirds(elapsedSeconds: number, deltaSeconds: number): void {
    this.birdFlocks.forEach((flock) => {
      flock.posX += flock.speedPxPerSec * deltaSeconds;
      if (flock.posX > 1720) {
        flock.posX = -160;
      }
      const posY =
        flock.baseY +
        Math.sin(elapsedSeconds * 1.1 + flock.phaseOffset) * flock.waveAmplitude;
      flock.element.setAttribute(
        'transform',
        `translate(${flock.posX.toFixed(1)}, ${posY.toFixed(1)})`,
      );

      flock.wings.forEach((wing, wingIndex) => {
        const flapScaleY =
          0.75 +
          Math.sin(elapsedSeconds * 6.5 + flock.phaseOffset + wingIndex * 0.9) * 0.42;
        wing.setAttribute('transform', `scale(1, ${flapScaleY.toFixed(2)})`);
      });
    });
  }

  private animateWorkers(elapsedSeconds: number): void {
    if (this.soilWorker) {
      const cycle = (elapsedSeconds % 4.6) / 4.6;
      let torsoAngle = -5;
      let toolAngle = 16;
      let clodLift = 0;

      if (cycle < 0.3) {
        const phase = easeInOutSine(cycle / 0.3);
        torsoAngle = -5 - phase * 18;
        toolAngle = 16 - phase * 16;
      } else if (cycle < 0.48) {
        const phase = easeInOutSine((cycle - 0.3) / 0.18);
        torsoAngle = -23 - phase * 2;
        toolAngle = 0 - phase * 2;
      } else if (cycle < 0.76) {
        const phase = easeInOutSine((cycle - 0.48) / 0.28);
        torsoAngle = -25 + phase * 21;
        toolAngle = -2 + phase * 20;
        clodLift = Math.sin(phase * Math.PI);
      } else {
        const phase = easeInOutSine((cycle - 0.76) / 0.24);
        torsoAngle = -4 - phase * 1;
        toolAngle = 18 - phase * 2;
      }

      this.soilWorker.torso.setAttribute('transform', `rotate(${torsoAngle.toFixed(2)})`);
      this.soilWorker.toolArms.setAttribute('transform', `rotate(${toolAngle.toFixed(2)})`);
      this.soilWorker.clods.forEach((clod, clodIndex) => {
        const liftY = -(clodLift * (9 + clodIndex * 3.5));
        const shiftX = clodLift * ((clodIndex - 1) * 5);
        clod.setAttribute('transform', `translate(${shiftX.toFixed(1)}, ${liftY.toFixed(1)})`);
      });
    }

    if (this.planterWorker) {
      const cycle = (elapsedSeconds % 3.8) / 3.8;
      let torsoAngle = 4;
      let armAngle = -12;

      if (cycle < 0.35) {
        const phase = easeInOutSine(cycle / 0.35);
        torsoAngle = 4 - phase * 20;
        armAngle = -12 + phase * 28;
      } else if (cycle < 0.68) {
        const patWave = Math.sin(((cycle - 0.35) / 0.33) * Math.PI * 4);
        torsoAngle = -16 + patWave * 2.5;
        armAngle = 16 + patWave * 8;
      } else {
        const phase = easeInOutSine((cycle - 0.68) / 0.32);
        torsoAngle = -16 + phase * 20;
        armAngle = 16 - phase * 28;
      }

      this.planterWorker.torso.setAttribute('transform', `rotate(${torsoAngle.toFixed(2)})`);
      this.planterWorker.arm.setAttribute('transform', `rotate(${armAngle.toFixed(2)})`);
    }

    if (this.watererWorker) {
      const totalCycle = 9.6;
      const cyclePos = (elapsedSeconds % totalCycle) / totalCycle;
      let posX = 644;
      let posY = 656;
      let facingSign = -1;
      let torsoAngle = 0;
      let armAngle = 0;
      let isWalking = false;
      let isWatering = false;

      if (cyclePos < 0.35) {
        posX = 644;
        posY = 656;
        facingSign = -1;
        const pourWave = Math.sin((cyclePos / 0.35) * Math.PI);
        torsoAngle = 9 * pourWave;
        armAngle = 22 * pourWave;
        isWatering = pourWave > 0.35;
      } else if (cyclePos < 0.5) {
        const walkProgress = easeInOutSine((cyclePos - 0.35) / 0.15);
        posX = 644 + walkProgress * (658 - 644);
        posY = 656 + walkProgress * (654 - 656);
        facingSign = 1;
        isWalking = true;
      } else if (cyclePos < 0.85) {
        posX = 658;
        posY = 654;
        facingSign = 1;
        const pourWave = Math.sin(((cyclePos - 0.5) / 0.35) * Math.PI);
        torsoAngle = 9 * pourWave;
        armAngle = 22 * pourWave;
        isWatering = pourWave > 0.35;
      } else {
        const walkProgress = easeInOutSine((cyclePos - 0.85) / 0.15);
        posX = 658 + walkProgress * (644 - 658);
        posY = 654 + walkProgress * (656 - 654);
        facingSign = -1;
        isWalking = true;
      }

      const stridePhase = elapsedSeconds * 6.8;
      const legSwing = isWalking ? Math.sin(stridePhase) * 18 : 0;
      const verticalBounce = isWalking ? Math.abs(Math.sin(stridePhase)) * -2.2 : 0;

      this.watererWorker.root.setAttribute(
        'transform',
        `translate(${posX.toFixed(1)}, ${(posY + verticalBounce).toFixed(1)})`,
      );
      this.watererWorker.flipGroup.setAttribute('transform', `scale(${facingSign}, 1)`);
      this.watererWorker.legLeft.setAttribute('transform', `rotate(${legSwing.toFixed(1)})`);
      this.watererWorker.legRight.setAttribute('transform', `rotate(${(-legSwing).toFixed(1)})`);
      this.watererWorker.torso.setAttribute('transform', `rotate(${torsoAngle.toFixed(2)})`);
      this.watererWorker.waterArm.setAttribute('transform', `rotate(${armAngle.toFixed(2)})`);

      const dropSpreads: readonly number[] = [-3, -1, 1.5, 3.8];
      this.watererWorker.waterDrops.forEach((dropCircle, dropIndex) => {
        if (!isWatering) {
          dropCircle.setAttribute('opacity', '0');
          return;
        }
        const dropProgress = (elapsedSeconds * 2.6 + dropIndex * 0.25) % 1;
        const spreadX = (dropSpreads[dropIndex] ?? 0) + dropProgress * 4.5;
        const fallY = dropProgress * 22;
        const dropOpacity = Math.sin(dropProgress * Math.PI) * 0.92;
        dropCircle.setAttribute(
          'transform',
          `translate(${spreadX.toFixed(1)}, ${fallY.toFixed(1)})`,
        );
        dropCircle.setAttribute('opacity', dropOpacity.toFixed(2));
      });
    }

    if (this.poultryWorker) {
      const cyclePos = (elapsedSeconds % 3.2) / 3.2;
      let torsoAngle = 0;
      let throwArmAngle = 22;

      if (cyclePos < 0.28) {
        const scoopPhase = easeInOutSine(cyclePos / 0.28);
        torsoAngle = -3 * scoopPhase;
        throwArmAngle = 22 + scoopPhase * 8;
      } else if (cyclePos < 0.54) {
        const tossPhase = easeInOutSine((cyclePos - 0.28) / 0.26);
        torsoAngle = -3 + tossPhase * 10;
        throwArmAngle = 30 - tossPhase * 62;
      } else {
        const returnPhase = easeInOutSine((cyclePos - 0.54) / 0.46);
        torsoAngle = 7 - returnPhase * 7;
        throwArmAngle = -32 + returnPhase * 54;
      }

      this.poultryWorker.torso.setAttribute('transform', `rotate(${torsoAngle.toFixed(2)})`);
      this.poultryWorker.throwArm.setAttribute('transform', `rotate(${throwArmAngle.toFixed(2)})`);

      this.poultryWorker.feedGrains.forEach((grainCircle, grainIndex) => {
        const launchStart = 0.36 + grainIndex * 0.04;
        const flightDuration = 0.48;
        const grainProgress = (cyclePos - launchStart) / flightDuration;
        if (grainProgress <= 0 || grainProgress >= 1) {
          grainCircle.setAttribute('opacity', '0');
          return;
        }
        const grainX = 16 + grainProgress * (44 + grainIndex * 13);
        const grainY =
          -20 + grainProgress * 36 - Math.sin(grainProgress * Math.PI) * (15 + grainIndex * 2);
        const grainOpacity = Math.sin(grainProgress * Math.PI);
        grainCircle.setAttribute(
          'transform',
          `translate(${grainX.toFixed(1)}, ${grainY.toFixed(1)})`,
        );
        grainCircle.setAttribute('opacity', grainOpacity.toFixed(2));
      });
    }

    if (this.orchardWorker) {
      const cycle = (elapsedSeconds % 4.4) / 4.4;
      let torsoAngle = 0;
      let armsAngle = 0;

      if (cycle < 0.36) {
        const phase = easeInOutSine(cycle / 0.36);
        torsoAngle = -4 * phase;
        armsAngle = -36 * phase;
      } else if (cycle < 0.52) {
        torsoAngle = -4;
        armsAngle = -36 + Math.sin(((cycle - 0.36) / 0.16) * Math.PI * 2) * 4;
      } else if (cycle < 0.84) {
        const phase = easeInOutSine((cycle - 0.52) / 0.32);
        torsoAngle = -4 + phase * 18;
        armsAngle = -36 + phase * 64;
      } else {
        const phase = easeInOutSine((cycle - 0.84) / 0.16);
        torsoAngle = 14 - phase * 14;
        armsAngle = 28 - phase * 28;
      }

      this.orchardWorker.torso.setAttribute('transform', `rotate(${torsoAngle.toFixed(2)})`);
      this.orchardWorker.arms.setAttribute('transform', `rotate(${armsAngle.toFixed(2)})`);
    }
  }

  private sampleRoadPosition(worldDistance: number): {
    readonly posX: number;
    readonly posY: number;
    readonly deltaX: number;
    readonly deltaY: number;
  } {
    const targetLength = clampNumber(worldDistance, 0, this.roadTotalWorldLength);
    for (
      let segmentIndex = 1;
      segmentIndex < this.roadCumulativeWorldLengths.length;
      segmentIndex += 1
    ) {
      const segmentEnd = this.roadCumulativeWorldLengths[segmentIndex];
      const segmentStart = this.roadCumulativeWorldLengths[segmentIndex - 1];
      const startPoint = ROAD_WAYPOINTS[segmentIndex - 1];
      const endPoint = ROAD_WAYPOINTS[segmentIndex];
      if (
        segmentEnd === undefined ||
        segmentStart === undefined ||
        !startPoint ||
        !endPoint
      ) {
        continue;
      }
      if (
        targetLength <= segmentEnd ||
        segmentIndex === this.roadCumulativeWorldLengths.length - 1
      ) {
        const segmentSpan = Math.max(segmentEnd - segmentStart, 0.001);
        const localRatio = clampNumber((targetLength - segmentStart) / segmentSpan, 0, 1);
        return {
          posX: startPoint.posX + (endPoint.posX - startPoint.posX) * localRatio,
          posY: startPoint.posY + (endPoint.posY - startPoint.posY) * localRatio,
          deltaX: endPoint.posX - startPoint.posX,
          deltaY: endPoint.posY - startPoint.posY,
        };
      }
    }
    const lastPoint = ROAD_WAYPOINTS[ROAD_WAYPOINTS.length - 1] ?? { posX: 1498, posY: 928 };
    return { posX: lastPoint.posX, posY: lastPoint.posY, deltaX: 1, deltaY: 1 };
  }

  private animateRoadWalkers(elapsedSeconds: number): void {
    const roadCycleSeconds = 34;
    const stepWorldUnits = 16;

    this.roadWalkers.forEach((walker) => {
      const rawProgress = (elapsedSeconds / roadCycleSeconds + walker.phaseOffset) % 1;
      const worldDistance = rawProgress * this.roadTotalWorldLength;
      const sampled = this.sampleRoadPosition(worldDistance);
      const scaleFactor = computeRoadScale(sampled.posY);
      const facingSign = sampled.deltaX >= -3 ? 1 : -1;
      const segmentLength = Math.max(Math.hypot(sampled.deltaX, sampled.deltaY), 1);
      const horizontalProjection = clampNumber(
        0.56 + 0.44 * (Math.abs(sampled.deltaX) / segmentLength),
        0.56,
        0.96,
      );

      const gaitPhase = (worldDistance / stepWorldUnits) * Math.PI + walker.stepOffsetRad;
      const frontLeg = computeHumanLegAngles(gaitPhase, horizontalProjection);
      const backLeg = computeHumanLegAngles(gaitPhase + Math.PI, horizontalProjection);
      const pelvisBobY = -Math.pow(Math.cos(gaitPhase), 2) * 1.1;
      const frontArmAngle = Math.sin(gaitPhase) * 17 * horizontalProjection + 4;
      const backArmAngle = -Math.sin(gaitPhase) * 15 * horizontalProjection + 4;

      const walkerX = sampled.posX + walker.lateralOffset * scaleFactor;
      const walkerY = sampled.posY;

      let walkerOpacity = 1;
      if (rawProgress < 0.05) {
        walkerOpacity = rawProgress / 0.05;
      } else if (rawProgress > 0.95) {
        walkerOpacity = (1 - rawProgress) / 0.05;
      }

      walker.root.setAttribute(
        'transform',
        `translate(${walkerX.toFixed(1)}, ${walkerY.toFixed(1)}) scale(${scaleFactor.toFixed(3)})`,
      );
      walker.root.setAttribute('opacity', clampNumber(walkerOpacity, 0, 1).toFixed(2));
      walker.flipGroup.setAttribute('transform', `scale(${facingSign}, 1)`);
      walker.pelvis.setAttribute('transform', `translate(0, ${pelvisBobY.toFixed(2)})`);
      walker.torso.setAttribute('transform', 'rotate(-2.2)');
      walker.frontArm.setAttribute('transform', `rotate(${frontArmAngle.toFixed(1)})`);
      walker.backArm.setAttribute('transform', `rotate(${backArmAngle.toFixed(1)})`);

      walker.frontThigh.setAttribute('transform', `rotate(${frontLeg.thighAngle.toFixed(1)})`);
      walker.frontShin.setAttribute('transform', `rotate(${frontLeg.kneeAngle.toFixed(1)})`);
      walker.frontFoot.setAttribute('transform', `rotate(${frontLeg.footAngle.toFixed(1)})`);

      walker.backThigh.setAttribute('transform', `rotate(${backLeg.thighAngle.toFixed(1)})`);
      walker.backShin.setAttribute('transform', `rotate(${backLeg.kneeAngle.toFixed(1)})`);
      walker.backFoot.setAttribute('transform', `rotate(${backLeg.footAngle.toFixed(1)})`);
    });
  }

  private computeGrazeAngle(elapsedSeconds: number, phaseOffset: number, period: number, maxAngle: number): number {
    const cycle = ((elapsedSeconds + phaseOffset) % period) / period;
    if (cycle < 0.2) {
      return easeInOutSine(cycle / 0.2) * maxAngle;
    }
    if (cycle < 0.58) {
      const chewBob = Math.sin(elapsedSeconds * 5.2 + phaseOffset) * 3.2;
      return maxAngle + chewBob;
    }
    if (cycle < 0.74) {
      return maxAngle * (1 - easeInOutSine((cycle - 0.58) / 0.16));
    }
    return -5 * Math.sin(((cycle - 0.74) / 0.26) * Math.PI);
  }

  private animateBovines(elapsedSeconds: number): void {
    this.bovines.forEach((bovine) => {
      let headAngle = this.computeGrazeAngle(
        elapsedSeconds,
        bovine.phaseOffset,
        bovine.grazePeriod,
        29,
      );
      let legSwing = 0;

      if (bovine.walkLane) {
        const lane = bovine.walkLane;
        const cycle = ((elapsedSeconds + bovine.phaseOffset) % lane.periodSeconds) / lane.periodSeconds;
        let laneProgress = 0;
        let facingSign = 1;
        let isWalking = false;

        if (cycle < 0.36) {
          laneProgress = easeInOutSine(cycle / 0.36);
          facingSign = 1;
          isWalking = true;
        } else if (cycle < 0.5) {
          laneProgress = 1;
          facingSign = 1;
        } else if (cycle < 0.86) {
          laneProgress = 1 - easeInOutSine((cycle - 0.5) / 0.36);
          facingSign = -1;
          isWalking = true;
        } else {
          laneProgress = 0;
          facingSign = -1;
        }

        const currentX = lane.minX + laneProgress * (lane.maxX - lane.minX);
        const currentY = bovine.baseY + Math.sin(laneProgress * Math.PI) * 7;
        bovine.root.setAttribute(
          'transform',
          `translate(${currentX.toFixed(1)}, ${currentY.toFixed(1)}) scale(${bovine.scaleFactor})`,
        );
        bovine.flipGroup.setAttribute('transform', `scale(${facingSign}, 1)`);

        if (isWalking) {
          legSwing = Math.sin(elapsedSeconds * 4.4 + bovine.phaseOffset) * 14;
          headAngle = Math.sin(elapsedSeconds * 4.4 + bovine.phaseOffset) * 4;
        }
      }

      const tailSwing = Math.sin(elapsedSeconds * 2.6 + bovine.phaseOffset * 1.7) * 17;
      const earPulse =
        Math.pow(Math.max(0, Math.sin(elapsedSeconds * 1.3 + bovine.phaseOffset)), 10) * 16;

      bovine.head.setAttribute('transform', `rotate(${headAngle.toFixed(2)})`);
      bovine.tail.setAttribute('transform', `rotate(${tailSwing.toFixed(2)})`);
      bovine.ear.setAttribute('transform', `rotate(${earPulse.toFixed(2)})`);
      bovine.legFL.setAttribute('transform', `rotate(${legSwing.toFixed(1)})`);
      bovine.legBR.setAttribute('transform', `rotate(${legSwing.toFixed(1)})`);
      bovine.legFR.setAttribute('transform', `rotate(${(-legSwing).toFixed(1)})`);
      bovine.legBL.setAttribute('transform', `rotate(${(-legSwing).toFixed(1)})`);
    });
  }

  private animateSmallLivestock(elapsedSeconds: number): void {
    this.smallLivestock.forEach((animal) => {
      let headAngle = this.computeGrazeAngle(
        elapsedSeconds,
        animal.phaseOffset,
        animal.grazePeriod,
        28,
      );
      let legSwing = 0;

      if (animal.walkLane) {
        const lane = animal.walkLane;
        const cycle = ((elapsedSeconds + animal.phaseOffset) % lane.periodSeconds) / lane.periodSeconds;
        let laneProgress = 0;
        let facingSign = 1;
        let isWalking = false;

        if (cycle < 0.34) {
          laneProgress = easeInOutSine(cycle / 0.34);
          facingSign = 1;
          isWalking = true;
        } else if (cycle < 0.5) {
          laneProgress = 1;
          facingSign = 1;
        } else if (cycle < 0.84) {
          laneProgress = 1 - easeInOutSine((cycle - 0.5) / 0.34);
          facingSign = -1;
          isWalking = true;
        } else {
          laneProgress = 0;
          facingSign = -1;
        }

        const currentX = lane.minX + laneProgress * (lane.maxX - lane.minX);
        const currentY = animal.baseY + Math.sin(laneProgress * Math.PI) * 5;
        animal.root.setAttribute(
          'transform',
          `translate(${currentX.toFixed(1)}, ${currentY.toFixed(1)}) scale(${animal.scaleFactor})`,
        );
        animal.flipGroup.setAttribute('transform', `scale(${facingSign}, 1)`);

        if (isWalking) {
          legSwing = Math.sin(elapsedSeconds * 6.2 + animal.phaseOffset) * 16;
          headAngle = Math.sin(elapsedSeconds * 6.2 + animal.phaseOffset) * 5;
        }
      }

      animal.head.setAttribute('transform', `rotate(${headAngle.toFixed(2)})`);
      if (animal.tail) {
        const tailFlick = Math.sin(elapsedSeconds * 5.8 + animal.phaseOffset) * 18;
        animal.tail.setAttribute('transform', `rotate(${tailFlick.toFixed(1)})`);
      }
      animal.legFL.setAttribute('transform', `rotate(${legSwing.toFixed(1)})`);
      animal.legBR.setAttribute('transform', `rotate(${legSwing.toFixed(1)})`);
      animal.legFR.setAttribute('transform', `rotate(${(-legSwing).toFixed(1)})`);
      animal.legBL.setAttribute('transform', `rotate(${(-legSwing).toFixed(1)})`);
    });
  }

  private animateHens(elapsedSeconds: number): void {
    this.hens.forEach((hen) => {
      const cycle = ((elapsedSeconds + hen.phaseOffset) % 3.8) / 3.8;
      let bodyAngle = 0;
      let headAngle = 0;
      let driftX = 0;

      if (cycle < 0.14) {
        const dipPhase = easeInOutSine(cycle / 0.14);
        bodyAngle = dipPhase * 22;
        headAngle = dipPhase * 18;
      } else if (cycle < 0.52) {
        const peckPulse = Math.abs(Math.sin(((cycle - 0.14) / 0.38) * Math.PI * 3));
        bodyAngle = 18 + peckPulse * 6;
        headAngle = 14 + peckPulse * 12;
      } else if (cycle < 0.68) {
        const liftPhase = easeInOutSine((cycle - 0.52) / 0.16);
        bodyAngle = 22 * (1 - liftPhase);
        headAngle = 18 * (1 - liftPhase) - 4 * liftPhase;
      } else {
        const stepPhase = (cycle - 0.68) / 0.32;
        driftX = Math.sin(stepPhase * Math.PI) * 3.5;
        headAngle = -4 + Math.sin(stepPhase * Math.PI * 2) * 5;
      }

      hen.root.setAttribute(
        'transform',
        `translate(${(hen.baseX + driftX).toFixed(1)}, ${hen.baseY})`,
      );
      hen.body.setAttribute('transform', `rotate(${bodyAngle.toFixed(1)})`);
      hen.head.setAttribute('transform', `rotate(${headAngle.toFixed(1)})`);
    });
  }
}
