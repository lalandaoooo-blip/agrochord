import type {
  AmbientMote,
  ChimneyPuff,
  DustPuff,
  FarmStageState,
  Farmhouse,
  LightingMode,
  MaizeStalk,
  SkyBird,
  SkyCloud,
  SparkleParticle,
} from './types';

interface FarmPalette {
  skyStops: readonly [string, string, string, string];
  sunCore: string;
  sunMid: string;
  sunHalo: string;
  cloudTint: string;
  hillFarTop: string;
  hillFarBottom: string;
  hillNearTop: string;
  hillNearBottom: string;
  valleyMist: string;
  pastureTop: string;
  pastureBottom: string;
  roadTop: string;
  roadMid: string;
  roadBottom: string;
  roadEdge: string;
  fenceWood: string;
  stalkGreen: string;
  stalkLitGreen: string;
  cobGold: string;
  moteColor: string;
}

const PALETTES: Record<LightingMode, FarmPalette> = {
  golden: {
    skyStops: ['#071E14', '#103D2B', '#4A6E35', '#D6992C'],
    sunCore: '#FFF8DF',
    sunMid: '#F2B932',
    sunHalo: 'rgba(242, 185, 50, 0.34)',
    cloudTint: 'rgba(255, 232, 182, 0.14)',
    hillFarTop: '#1A4B35',
    hillFarBottom: '#0E3323',
    hillNearTop: '#123A28',
    hillNearBottom: '#092619',
    valleyMist: 'rgba(242, 206, 128, 0.14)',
    pastureTop: '#184A32',
    pastureBottom: '#26613A',
    roadTop: '#6E4A2E',
    roadMid: '#593A22',
    roadBottom: '#352213',
    roadEdge: 'rgba(221, 232, 212, 0.32)',
    fenceWood: '#3A2414',
    stalkGreen: '#1E5D3B',
    stalkLitGreen: '#3C884C',
    cobGold: '#F2B932',
    moteColor: '#FFE59A',
  },
  morning: {
    skyStops: ['#124B3B', '#278052', '#7CB57B', '#F2DF9F'],
    sunCore: '#FFFFFF',
    sunMid: '#FFE694',
    sunHalo: 'rgba(255, 240, 182, 0.42)',
    cloudTint: 'rgba(255, 255, 255, 0.24)',
    hillFarTop: '#2E6F4E',
    hillFarBottom: '#1C5239',
    hillNearTop: '#215A3E',
    hillNearBottom: '#143F2B',
    valleyMist: 'rgba(241, 245, 235, 0.24)',
    pastureTop: '#2B6E47',
    pastureBottom: '#3E8A54',
    roadTop: '#875C3B',
    roadMid: '#6E492D',
    roadBottom: '#432B19',
    roadEdge: 'rgba(241, 245, 235, 0.42)',
    fenceWood: '#4C301B',
    stalkGreen: '#277447',
    stalkLitGreen: '#4EA25B',
    cobGold: '#F2B932',
    moteColor: '#FFF8DA',
  },
};

export interface FarmSceneCollections {
  clouds: SkyCloud[];
  birds: SkyBird[];
  farmhouses: Farmhouse[];
  maizeStalks: MaizeStalk[];
  chimneyPuffs: ChimneyPuff[];
  dustPuffs: DustPuff[];
  ambientMotes: AmbientMote[];
  sparkles: SparkleParticle[];
}

export function renderFarmBackground(
  ctx: CanvasRenderingContext2D,
  state: FarmStageState,
  collections: FarmSceneCollections,
): void {
  const palette = PALETTES[state.lightingMode];

  drawSkyAndSun(ctx, state, palette, collections.clouds, collections.birds);
  drawHills(ctx, state, palette);
  drawPastureAndRoad(ctx, state, palette);
  drawFarmhouses(ctx, state, collections.farmhouses, collections.chimneyPuffs);
  drawWoodenFence(ctx, state, palette);
  drawMaizeFields(ctx, state, palette, collections.maizeStalks);
}

export function renderFarmForeground(
  ctx: CanvasRenderingContext2D,
  state: FarmStageState,
  collections: FarmSceneCollections,
): void {
  const palette = PALETTES[state.lightingMode];

  drawDustPuffs(ctx, collections.dustPuffs);
  drawAmbientMotes(ctx, state, palette, collections.ambientMotes);
  drawSparkles(ctx, collections.sparkles);
  drawForegroundGrass(ctx, state);
}

function drawSkyAndSun(
  ctx: CanvasRenderingContext2D,
  state: FarmStageState,
  palette: FarmPalette,
  clouds: readonly SkyCloud[],
  birds: readonly SkyBird[],
): void {
  const width = state.width;
  const height = state.height;

  const skyGradient = ctx.createLinearGradient(0, 0, 0, state.roadTopY);
  skyGradient.addColorStop(0, palette.skyStops[0]);
  skyGradient.addColorStop(0.38, palette.skyStops[1]);
  skyGradient.addColorStop(0.75, palette.skyStops[2]);
  skyGradient.addColorStop(1, palette.skyStops[3]);
  ctx.fillStyle = skyGradient;
  ctx.fillRect(0, 0, width, height);

  const sunCenterX =
    state.lightingMode === 'golden' ? width * 0.8 : width * 0.22;
  const sunCenterY =
    state.lightingMode === 'golden'
      ? state.roadTopY * 0.56
      : state.roadTopY * 0.44;
  const sunRadius = Math.min(width, height) * 0.055;

  const sunHalo = ctx.createRadialGradient(
    sunCenterX,
    sunCenterY,
    sunRadius * 0.4,
    sunCenterX,
    sunCenterY,
    sunRadius * 5.8,
  );
  sunHalo.addColorStop(0, palette.sunHalo);
  sunHalo.addColorStop(0.45, 'rgba(242, 185, 50, 0.12)');
  sunHalo.addColorStop(1, 'rgba(242, 185, 50, 0)');
  ctx.fillStyle = sunHalo;
  ctx.beginPath();
  ctx.arc(sunCenterX, sunCenterY, sunRadius * 5.8, 0, Math.PI * 2);
  ctx.fill();

  const sunDisc = ctx.createRadialGradient(
    sunCenterX,
    sunCenterY,
    sunRadius * 0.1,
    sunCenterX,
    sunCenterY,
    sunRadius,
  );
  sunDisc.addColorStop(0, palette.sunCore);
  sunDisc.addColorStop(0.75, palette.sunMid);
  sunDisc.addColorStop(1, 'rgba(242, 185, 50, 0)');
  ctx.fillStyle = sunDisc;
  ctx.beginPath();
  ctx.arc(sunCenterX, sunCenterY, sunRadius, 0, Math.PI * 2);
  ctx.fill();

  clouds.forEach((cloud) => {
    ctx.fillStyle = palette.cloudTint;
    ctx.globalAlpha = cloud.opacity;
    ctx.beginPath();
    ctx.ellipse(
      cloud.centerX,
      cloud.centerY,
      cloud.width * 0.5,
      cloud.height * 0.36,
      0,
      0,
      Math.PI * 2,
    );
    ctx.ellipse(
      cloud.centerX - cloud.width * 0.22,
      cloud.centerY + 4,
      cloud.width * 0.32,
      cloud.height * 0.28,
      0,
      0,
      Math.PI * 2,
    );
    ctx.ellipse(
      cloud.centerX + cloud.width * 0.24,
      cloud.centerY + 5,
      cloud.width * 0.3,
      cloud.height * 0.25,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  ctx.strokeStyle = 'rgba(255, 244, 214, 0.52)';
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  birds.forEach((bird) => {
    const flapLift =
      Math.sin(state.elapsedSeconds * 5.4 + bird.flapPhase) * 4.5;
    ctx.beginPath();
    ctx.moveTo(bird.centerX - bird.wingSpan, bird.centerY + flapLift);
    ctx.quadraticCurveTo(
      bird.centerX - bird.wingSpan * 0.45,
      bird.centerY - 4,
      bird.centerX,
      bird.centerY,
    );
    ctx.quadraticCurveTo(
      bird.centerX + bird.wingSpan * 0.45,
      bird.centerY - 4,
      bird.centerX + bird.wingSpan,
      bird.centerY + flapLift,
    );
    ctx.stroke();
  });
}

function drawHills(
  ctx: CanvasRenderingContext2D,
  state: FarmStageState,
  palette: FarmPalette,
): void {
  const width = state.width;
  const horizonY = state.roadTopY - state.height * 0.08;

  const farGrad = ctx.createLinearGradient(0, horizonY - 170, 0, horizonY + 20);
  farGrad.addColorStop(0, palette.hillFarTop);
  farGrad.addColorStop(1, palette.hillFarBottom);
  ctx.fillStyle = farGrad;
  ctx.beginPath();
  ctx.moveTo(0, horizonY + 30);
  for (let sampleX = -30; sampleX <= width + 30; sampleX += 28) {
    const shiftedX = sampleX + state.parallaxOffset * 0.14;
    const ridgeOffset =
      Math.sin(shiftedX * 0.0045) * 42 + Math.cos(shiftedX * 0.009 + 1) * 18;
    ctx.lineTo(sampleX, horizonY - 82 - ridgeOffset);
  }
  ctx.lineTo(width, horizonY + 30);
  ctx.closePath();
  ctx.fill();

  const nearGrad = ctx.createLinearGradient(0, horizonY - 95, 0, horizonY + 30);
  nearGrad.addColorStop(0, palette.hillNearTop);
  nearGrad.addColorStop(1, palette.hillNearBottom);
  ctx.fillStyle = nearGrad;
  ctx.beginPath();
  ctx.moveTo(0, horizonY + 35);
  for (let sampleX = -30; sampleX <= width + 30; sampleX += 24) {
    const shiftedX = sampleX + state.parallaxOffset * 0.25;
    const hillOffset =
      Math.sin(shiftedX * 0.0068 + 2.1) * 26 +
      Math.cos(shiftedX * 0.014) * 12;
    ctx.lineTo(sampleX, horizonY - 34 - hillOffset);
  }
  ctx.lineTo(width, horizonY + 35);
  ctx.closePath();
  ctx.fill();

  const mistGrad = ctx.createLinearGradient(0, horizonY - 45, 0, horizonY + 35);
  mistGrad.addColorStop(0, 'rgba(242, 206, 128, 0)');
  mistGrad.addColorStop(0.55, palette.valleyMist);
  mistGrad.addColorStop(1, 'rgba(242, 206, 128, 0)');
  ctx.fillStyle = mistGrad;
  ctx.fillRect(0, horizonY - 45, width, 80);
}

function drawPastureAndRoad(
  ctx: CanvasRenderingContext2D,
  state: FarmStageState,
  palette: FarmPalette,
): void {
  const width = state.width;
  const height = state.height;
  const roadTopY = state.roadTopY;

  const pastureGrad = ctx.createLinearGradient(
    0,
    roadTopY - 84,
    0,
    roadTopY + 10,
  );
  pastureGrad.addColorStop(0, palette.pastureTop);
  pastureGrad.addColorStop(1, palette.pastureBottom);
  ctx.fillStyle = pastureGrad;
  ctx.beginPath();
  ctx.moveTo(0, roadTopY + 12);
  for (let sampleX = 0; sampleX <= width; sampleX += 28) {
    const rollOffset =
      Math.sin(sampleX * 0.007 + 0.4) * 10 + Math.cos(sampleX * 0.015) * 5;
    ctx.lineTo(sampleX, roadTopY - 58 + rollOffset);
  }
  ctx.lineTo(width, roadTopY + 12);
  ctx.closePath();
  ctx.fill();

  const roadGrad = ctx.createLinearGradient(0, roadTopY - 6, 0, height);
  roadGrad.addColorStop(0, palette.roadTop);
  roadGrad.addColorStop(0.45, palette.roadMid);
  roadGrad.addColorStop(1, palette.roadBottom);
  ctx.fillStyle = roadGrad;
  ctx.fillRect(0, roadTopY - 4, width, state.roadHeight + 8);

  const edgeGrad = ctx.createLinearGradient(0, roadTopY - 8, 0, roadTopY + 6);
  edgeGrad.addColorStop(0, palette.roadEdge);
  edgeGrad.addColorStop(1, 'rgba(221, 232, 212, 0)');
  ctx.fillStyle = edgeGrad;
  ctx.fillRect(0, roadTopY - 8, width, 14);

  ctx.strokeStyle = 'rgba(40, 22, 10, 0.24)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, roadTopY + state.roadHeight * 0.34);
  ctx.quadraticCurveTo(
    width * 0.5,
    roadTopY + state.roadHeight * 0.3,
    width,
    roadTopY + state.roadHeight * 0.36,
  );
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, roadTopY + state.roadHeight * 0.58);
  ctx.quadraticCurveTo(
    width * 0.5,
    roadTopY + state.roadHeight * 0.54,
    width,
    roadTopY + state.roadHeight * 0.6,
  );
  ctx.stroke();
}

function drawFarmhouses(
  ctx: CanvasRenderingContext2D,
  state: FarmStageState,
  farmhouses: readonly Farmhouse[],
  chimneyPuffs: readonly ChimneyPuff[],
): void {
  chimneyPuffs.forEach((puff) => {
    const progress = puff.life / puff.maxLife;
    const alpha = (1 - progress) * 0.25;
    ctx.fillStyle = `rgba(241, 245, 235, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(puff.coordX, puff.coordY, puff.radius, 0, Math.PI * 2);
    ctx.fill();
  });

  farmhouses.forEach((house) => {
    const left = house.centerX - house.width / 2;
    const top = house.baseY - house.height;
    const lit = house.litProgress;

    if (lit > 0.02) {
      const aura = ctx.createRadialGradient(
        house.centerX,
        house.baseY - house.height * 0.4,
        10,
        house.centerX,
        house.baseY - house.height * 0.4,
        house.width * 1.45,
      );
      aura.addColorStop(
        0,
        `rgba(242, 185, 50, ${(0.28 * lit).toFixed(3)})`,
      );
      aura.addColorStop(
        0.65,
        `rgba(242, 185, 50, ${(0.08 * lit).toFixed(3)})`,
      );
      aura.addColorStop(1, 'rgba(242, 185, 50, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(
        house.centerX,
        house.baseY - house.height * 0.4,
        house.width * 1.45,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }

    if (house.hasSilo) {
      const siloX = left + house.width + 6;
      const siloWidth = house.width * 0.24;
      const siloHeight = house.height * 1.15;
      ctx.fillStyle = '#133122';
      ctx.fillRect(
        siloX,
        house.baseY - siloHeight,
        siloWidth,
        siloHeight,
      );
      ctx.beginPath();
      ctx.arc(
        siloX + siloWidth / 2,
        house.baseY - siloHeight,
        siloWidth / 2,
        Math.PI,
        0,
      );
      ctx.fillStyle = '#0D261A';
      ctx.fill();
    }

    const chimneyX = house.centerX + house.width * 0.24;
    ctx.fillStyle = '#0B2116';
    ctx.fillRect(chimneyX - 4, top - house.roofHeight * 0.65, 8, house.roofHeight * 0.65);

    ctx.fillStyle = '#102C1E';
    ctx.fillRect(left, top, house.width, house.height);

    ctx.fillStyle = '#092015';
    ctx.beginPath();
    ctx.moveTo(left - 7, top + 2);
    ctx.lineTo(house.centerX, top - house.roofHeight);
    ctx.lineTo(left + house.width + 7, top + 2);
    ctx.closePath();
    ctx.fill();

    const winWidth = house.width * 0.19;
    const winHeight = house.height * 0.28;
    const winY = top + house.height * 0.3;
    const windowOffsets = [
      house.centerX - house.width * 0.28,
      house.centerX + house.width * 0.09,
    ];

    windowOffsets.forEach((winX) => {
      ctx.fillStyle = '#1C4130';
      ctx.fillRect(winX, winY, winWidth, winHeight);

      if (lit > 0.02) {
        ctx.save();
        ctx.fillStyle = `rgba(255, 212, 108, ${(0.92 * lit).toFixed(3)})`;
        ctx.shadowColor = 'rgba(242, 185, 50, 0.9)';
        ctx.shadowBlur = 12 * lit;
        ctx.fillRect(winX, winY, winWidth, winHeight);
        ctx.restore();
      }

      ctx.strokeStyle = '#0E2419';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(winX + winWidth / 2, winY);
      ctx.lineTo(winX + winWidth / 2, winY + winHeight);
      ctx.moveTo(winX, winY + winHeight / 2);
      ctx.lineTo(winX + winWidth, winY + winHeight / 2);
      ctx.stroke();
    });

    for (let bulbIndex = 0; bulbIndex <= house.lanternCount; bulbIndex += 1) {
      const bulbX =
        left - 3 + ((house.width + 6) * bulbIndex) / house.lanternCount;
      const bulbY = top + 3 + Math.sin(bulbIndex * 0.9) * 1.4;
      if (lit > 0.06) {
        const twinkle =
          0.76 +
          0.24 * Math.sin(state.elapsedSeconds * 4.2 + bulbIndex + house.seed);
        ctx.fillStyle = `rgba(242, 185, 50, ${(0.34 * lit * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(bulbX, bulbY, 4.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FFF2C2';
        ctx.globalAlpha = lit * twinkle;
        ctx.beginPath();
        ctx.arc(bulbX, bulbY, 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      } else {
        ctx.fillStyle = 'rgba(221, 232, 212, 0.28)';
        ctx.beginPath();
        ctx.arc(bulbX, bulbY, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
}

function drawWoodenFence(
  ctx: CanvasRenderingContext2D,
  state: FarmStageState,
  palette: FarmPalette,
): void {
  const width = state.width;
  const fenceBaseY = state.roadTopY - 4;
  const postHeight = Math.max(20, state.height * 0.036);
  const postSpacing = 74;

  ctx.fillStyle = palette.fenceWood;
  ctx.fillRect(0, fenceBaseY - postHeight * 0.72, width, 3.2);
  ctx.fillRect(0, fenceBaseY - postHeight * 0.36, width, 3);

  for (let postX = 24; postX <= width; postX += postSpacing) {
    ctx.fillRect(postX - 2.5, fenceBaseY - postHeight, 5, postHeight);
  }
}

function drawMaizeFields(
  ctx: CanvasRenderingContext2D,
  state: FarmStageState,
  palette: FarmPalette,
  stalks: readonly MaizeStalk[],
): void {
  stalks.forEach((stalk) => {
    const breeze =
      Math.sin(state.elapsedSeconds * 1.6 + stalk.swayPhase) *
      (3.8 + stalk.depthRow * 1.1);
    const tipX = stalk.baseX + breeze;
    const tipY = stalk.baseY - stalk.height;
    const midX = stalk.baseX + breeze * 0.45;
    const midY = stalk.baseY - stalk.height * 0.52;

    const stemColor =
      stalk.shimmerProgress > 0.3 ? palette.stalkLitGreen : palette.stalkGreen;

    ctx.strokeStyle = stemColor;
    ctx.lineWidth = stalk.depthRow === 2 ? 3.2 : 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(stalk.baseX, stalk.baseY);
    ctx.quadraticCurveTo(midX, midY, tipX, tipY);
    ctx.stroke();

    const leafSpan = stalk.height * 0.34;
    ctx.strokeStyle = stemColor;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(midX, midY + 8);
    ctx.quadraticCurveTo(
      midX - leafSpan * 0.55,
      midY - 6,
      midX - leafSpan,
      midY + 6,
    );
    ctx.moveTo(midX, midY - 6);
    ctx.quadraticCurveTo(
      midX + leafSpan * 0.55,
      midY - 18,
      midX + leafSpan,
      midY - 6,
    );
    ctx.stroke();

    const drawCob = (cobYFraction: number, direction: number) => {
      const cobX = stalk.baseX + breeze * cobYFraction + direction * 4.5;
      const cobY = stalk.baseY - stalk.height * cobYFraction;
      ctx.save();
      ctx.translate(cobX, cobY);
      ctx.rotate(direction * 0.35);
      ctx.fillStyle = palette.cobGold;
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.2, 8.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    drawCob(0.56, stalk.cobSide);
    if (stalk.hasDoubleCob) {
      drawCob(0.42, -stalk.cobSide);
    }

    ctx.strokeStyle =
      stalk.shimmerProgress > 0.25 ? '#FFE59A' : 'rgba(242, 185, 50, 0.72)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(tipX - 5, tipY - 9);
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(tipX + 1, tipY - 11);
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(tipX + 6, tipY - 8);
    ctx.stroke();
  });
}

function drawDustPuffs(
  ctx: CanvasRenderingContext2D,
  dustPuffs: readonly DustPuff[],
): void {
  dustPuffs.forEach((puff) => {
    const progress = puff.life / puff.maxLife;
    const alpha = (1 - progress) * 0.24;
    ctx.fillStyle = `rgba(242, 206, 152, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(puff.coordX, puff.coordY, puff.radius, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawAmbientMotes(
  ctx: CanvasRenderingContext2D,
  state: FarmStageState,
  palette: FarmPalette,
  motes: readonly AmbientMote[],
): void {
  motes.forEach((mote) => {
    const pulse =
      0.55 + 0.45 * Math.sin(state.elapsedSeconds * 2.1 + mote.phase);
    ctx.fillStyle = palette.moteColor;
    ctx.globalAlpha = mote.alpha * pulse;
    ctx.beginPath();
    ctx.arc(mote.coordX, mote.coordY, mote.radius, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

function drawStarShape(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  size: number,
): void {
  ctx.beginPath();
  for (let vertex = 0; vertex < 4; vertex += 1) {
    const angle = (vertex * Math.PI) / 2;
    const outerX = centerX + Math.cos(angle) * size;
    const outerY = centerY + Math.sin(angle) * size;
    const innerAngle = angle + Math.PI / 4;
    const innerX = centerX + Math.cos(innerAngle) * (size * 0.28);
    const innerY = centerY + Math.sin(innerAngle) * (size * 0.28);
    if (vertex === 0) {
      ctx.moveTo(outerX, outerY);
    } else {
      ctx.lineTo(outerX, outerY);
    }
    ctx.lineTo(innerX, innerY);
  }
  ctx.closePath();
  ctx.fill();
}

function drawSparkles(
  ctx: CanvasRenderingContext2D,
  sparkles: readonly SparkleParticle[],
): void {
  sparkles.forEach((sparkle) => {
    const progress = sparkle.life / sparkle.maxLife;
    const alpha = Math.max(0, 1 - progress);
    ctx.fillStyle = sparkle.color;
    ctx.globalAlpha = alpha;
    if (sparkle.isStar) {
      drawStarShape(
        ctx,
        sparkle.coordX,
        sparkle.coordY,
        sparkle.size * (1.25 - progress * 0.4),
      );
    } else {
      ctx.beginPath();
      ctx.arc(
        sparkle.coordX,
        sparkle.coordY,
        sparkle.size * 0.55,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  });
  ctx.globalAlpha = 1;
}

function drawForegroundGrass(
  ctx: CanvasRenderingContext2D,
  state: FarmStageState,
): void {
  const width = state.width;
  const height = state.height;
  const bladeStep = 14;

  ctx.fillStyle = '#071E14';
  ctx.beginPath();
  ctx.moveTo(0, height);
  for (let sampleX = 0; sampleX <= width; sampleX += bladeStep) {
    const sway = Math.sin(state.elapsedSeconds * 1.9 + sampleX * 0.08) * 3.5;
    const bladeHeight = 14 + (sampleX % 23);
    ctx.lineTo(sampleX + sway, height - bladeHeight);
    ctx.lineTo(sampleX + bladeStep * 0.5, height - 4);
  }
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();
}
