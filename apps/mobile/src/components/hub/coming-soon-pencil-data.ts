export interface PencilPoint {
  readonly coordX: number;
  readonly coordY: number;
}

interface RawLetterPath {
  readonly id: string;
  readonly pathData: string;
}

interface SampledPolylinePoint {
  readonly coordX: number;
  readonly coordY: number;
  readonly cumulativeLength: number;
}

export interface ComputedLetterStroke {
  readonly id: string;
  readonly pathData: string;
  readonly totalLength: number;
  readonly startProgress: number;
  readonly endProgress: number;
  readonly startPoint: PencilPoint;
  readonly endPoint: PencilPoint;
  readonly samples: readonly SampledPolylinePoint[];
}

export interface HandRigTimeline {
  readonly inputRange: readonly number[];
  readonly rigXOutput: readonly number[];
  readonly rigYOutput: readonly number[];
  readonly rigRotationOutput: readonly number[];
  readonly eraseLeftXOutput: readonly number[];
  readonly eraseFeatherXOutput: readonly number[];
}

export interface PhraseAnimationConfig {
  readonly id: string;
  readonly label: string;
  readonly durationMs: number;
  readonly strokes: readonly ComputedLetterStroke[];
  readonly timeline: HandRigTimeline;
}

const COMING_SOON_RAW_PATHS: readonly RawLetterPath[] = [
  {
    id: 'cs-c',
    pathData:
      'M 193 203 C 181 191 154 194 151 220 C 148 245 175 251 196 237',
  },
  {
    id: 'cs-o1',
    pathData:
      'M 244 202 C 228 190 206 202 208 224 C 210 247 236 250 249 233 C 258 220 253 206 243 202',
  },
  {
    id: 'cs-m',
    pathData:
      'M 270 198 L 269 245 L 269 214 C 275 196 297 193 304 209 L 305 245 L 305 214 C 312 195 335 193 343 209 L 345 245',
  },
  {
    id: 'cs-i-stem',
    pathData: 'M 368 200 C 367 215 367 231 368 245',
  },
  {
    id: 'cs-i-dot',
    pathData: 'M 367 177 C 369 175 372 178 369 180',
  },
  {
    id: 'cs-n1',
    pathData:
      'M 390 198 L 389 245 L 389 214 C 397 195 421 193 428 210 L 429 245',
  },
  {
    id: 'cs-g',
    pathData:
      'M 484 204 C 469 191 447 201 448 223 C 449 244 473 247 485 229 L 486 199 L 485 266 C 484 287 463 294 449 282',
  },
  {
    id: 'cs-s',
    pathData:
      'M 572 203 C 562 192 539 194 538 207 C 537 219 574 221 574 235 C 574 247 548 250 536 239',
  },
  {
    id: 'cs-o2',
    pathData:
      'M 628 202 C 612 190 590 202 592 224 C 594 247 620 250 633 233 C 642 220 637 206 627 202',
  },
  {
    id: 'cs-o3',
    pathData:
      'M 688 202 C 672 190 650 202 652 224 C 654 247 680 250 693 233 C 702 220 697 206 687 202',
  },
  {
    id: 'cs-n2',
    pathData:
      'M 714 198 L 713 245 L 713 214 C 721 195 745 193 752 210 L 753 245',
  },
];

const STAY_TUNED_RAW_PATHS: readonly RawLetterPath[] = [
  {
    id: 'st-s',
    pathData:
      'M 231 203 C 221 192 198 194 197 207 C 196 219 233 221 233 235 C 233 247 207 250 195 239',
  },
  {
    id: 'st-t1-stem',
    pathData: 'M 257 174 L 256 236 C 256 246 267 248 275 243',
  },
  {
    id: 'st-t1-bar',
    pathData: 'M 244 198 L 274 197',
  },
  {
    id: 'st-a',
    pathData:
      'M 327 204 C 312 191 290 201 291 223 C 292 244 316 247 328 229 L 329 199 L 330 245',
  },
  {
    id: 'st-y',
    pathData:
      'M 349 200 L 350 229 C 351 246 374 247 385 229 L 386 199 L 385 266 C 384 287 363 294 349 282',
  },
  {
    id: 'st-t2-stem',
    pathData: 'M 451 174 L 450 236 C 450 246 461 248 469 243',
  },
  {
    id: 'st-t2-bar',
    pathData: 'M 438 198 L 468 197',
  },
  {
    id: 'st-u',
    pathData:
      'M 486 199 L 486 230 C 487 247 511 248 523 231 L 524 199 L 525 245',
  },
  {
    id: 'st-n',
    pathData:
      'M 548 198 L 547 245 L 547 214 C 555 195 579 193 586 210 L 587 245',
  },
  {
    id: 'st-e',
    pathData:
      'M 608 221 L 647 220 C 648 201 631 193 617 200 C 603 208 603 235 618 244 C 630 250 644 245 651 237',
  },
  {
    id: 'st-d',
    pathData:
      'M 705 204 C 690 191 668 201 669 223 C 670 244 694 247 706 229 L 707 172 L 708 245',
  },
];

const PENCIL_LENGTH = 178;
const PENCIL_MID = PENCIL_LENGTH / 2;
const WRITE_ANGLE = -52;
const ERASE_ANGLE = 128;

export const PHASE_APPROACH_END = 0.05;
export const PHASE_WRITE_END = 0.56;
export const PHASE_PAUSE_END = 0.67;
export const PHASE_FLIP_ERASE_END = 0.73;
export const PHASE_ERASE_END = 0.93;
export const STROKE_RESET_PROGRESS = 0.955;
export const ERASE_COVER_RESET_PROGRESS = 0.975;

function interpolateLinear(
  startValue: number,
  endValue: number,
  fraction: number,
): number {
  return startValue + (endValue - startValue) * fraction;
}

function easeInOutCubic(fraction: number): number {
  if (fraction < 0.5) {
    return 4 * fraction * fraction * fraction;
  }
  const mirrored = -2 * fraction + 2;
  return 1 - (mirrored * mirrored * mirrored) / 2;
}

function easeOutCubic(fraction: number): number {
  const inverse = 1 - fraction;
  return 1 - inverse * inverse * inverse;
}

function evaluateCubicBezier(
  startVal: number,
  ctrl1Val: number,
  ctrl2Val: number,
  endVal: number,
  fraction: number,
): number {
  const remaining = 1 - fraction;
  return (
    remaining * remaining * remaining * startVal +
    3 * remaining * remaining * fraction * ctrl1Val +
    3 * remaining * fraction * fraction * ctrl2Val +
    fraction * fraction * fraction * endVal
  );
}

function computeRigOrigin(
  anchorX: number,
  anchorY: number,
  localAnchorX: number,
  angleDeg: number,
  liftOffset: number,
): { rigX: number; rigY: number } {
  const angleRad = (angleDeg * Math.PI) / 180;
  return {
    rigX: anchorX - localAnchorX * Math.cos(angleRad),
    rigY: anchorY - localAnchorX * Math.sin(angleRad) - liftOffset,
  };
}

function samplePathToPolyline(pathData: string): readonly SampledPolylinePoint[] {
  const tokens = pathData.match(/[MLC]|-?\d*\.?\d+/g) ?? [];
  const points: SampledPolylinePoint[] = [];

  let tokenIndex = 0;
  let currentX = 0;
  let currentY = 0;
  let accumulatedLength = 0;

  const pushPoint = (nextX: number, nextY: number) => {
    const previous = points[points.length - 1];
    if (previous) {
      accumulatedLength += Math.hypot(
        nextX - previous.coordX,
        nextY - previous.coordY,
      );
    }
    points.push({
      coordX: nextX,
      coordY: nextY,
      cumulativeLength: accumulatedLength,
    });
  };

  while (tokenIndex < tokens.length) {
    const command = tokens[tokenIndex];
    tokenIndex += 1;

    if (command === 'M') {
      currentX = Number(tokens[tokenIndex] ?? 0);
      currentY = Number(tokens[tokenIndex + 1] ?? 0);
      tokenIndex += 2;
      pushPoint(currentX, currentY);
    } else if (command === 'L') {
      const targetX = Number(tokens[tokenIndex] ?? 0);
      const targetY = Number(tokens[tokenIndex + 1] ?? 0);
      tokenIndex += 2;

      const lineSteps = 6;
      for (let stepIndex = 1; stepIndex <= lineSteps; stepIndex += 1) {
        const fraction = stepIndex / lineSteps;
        pushPoint(
          interpolateLinear(currentX, targetX, fraction),
          interpolateLinear(currentY, targetY, fraction),
        );
      }
      currentX = targetX;
      currentY = targetY;
    } else if (command === 'C') {
      const ctrl1X = Number(tokens[tokenIndex] ?? 0);
      const ctrl1Y = Number(tokens[tokenIndex + 1] ?? 0);
      const ctrl2X = Number(tokens[tokenIndex + 2] ?? 0);
      const ctrl2Y = Number(tokens[tokenIndex + 3] ?? 0);
      const targetX = Number(tokens[tokenIndex + 4] ?? 0);
      const targetY = Number(tokens[tokenIndex + 5] ?? 0);
      tokenIndex += 6;

      const curveSteps = 20;
      for (let stepIndex = 1; stepIndex <= curveSteps; stepIndex += 1) {
        const fraction = stepIndex / curveSteps;
        pushPoint(
          evaluateCubicBezier(currentX, ctrl1X, ctrl2X, targetX, fraction),
          evaluateCubicBezier(currentY, ctrl1Y, ctrl2Y, targetY, fraction),
        );
      }
      currentX = targetX;
      currentY = targetY;
    }
  }

  return points;
}

function samplePointAlongStroke(
  stroke: ComputedLetterStroke,
  fraction: number,
): PencilPoint {
  const clamped = Math.max(0, Math.min(1, fraction));
  const targetDistance = stroke.totalLength * clamped;
  const samples = stroke.samples;

  if (samples.length === 0) {
    return stroke.startPoint;
  }

  for (let sampleIndex = 1; sampleIndex < samples.length; sampleIndex += 1) {
    const previous = samples[sampleIndex - 1]!;
    const current = samples[sampleIndex]!;
    if (current.cumulativeLength >= targetDistance) {
      const segmentSpan = current.cumulativeLength - previous.cumulativeLength;
      const localRatio =
        segmentSpan > 0
          ? (targetDistance - previous.cumulativeLength) / segmentSpan
          : 0;
      return {
        coordX: interpolateLinear(previous.coordX, current.coordX, localRatio),
        coordY: interpolateLinear(previous.coordY, current.coordY, localRatio),
      };
    }
  }

  return stroke.endPoint;
}

function buildComputedStrokes(
  rawPaths: readonly RawLetterPath[],
  wordBreakAfterId: string,
): readonly ComputedLetterStroke[] {
  const rawSamples = rawPaths.map((rawStroke) => {
    const samples = samplePathToPolyline(rawStroke.pathData);
    const first = samples[0] ?? { coordX: 0, coordY: 0, cumulativeLength: 0 };
    const last = samples[samples.length - 1] ?? first;
    const totalLength = Math.max(8, last.cumulativeLength);
    return {
      rawStroke,
      samples,
      first,
      last,
      totalLength,
      weightedDuration: Math.max(24, totalLength),
    };
  });

  const hopWeight = 16;
  const wordGapBonus = 16;
  let totalWeight = 0;

  for (let strokeIndex = 0; strokeIndex < rawSamples.length; strokeIndex += 1) {
    totalWeight += rawSamples[strokeIndex]!.weightedDuration;
    if (strokeIndex < rawSamples.length - 1) {
      totalWeight += hopWeight;
      if (rawSamples[strokeIndex]!.rawStroke.id === wordBreakAfterId) {
        totalWeight += wordGapBonus;
      }
    }
  }

  const writeStart = PHASE_APPROACH_END;
  const writeSpan = PHASE_WRITE_END - PHASE_APPROACH_END;
  let cursorWeight = 0;

  return rawSamples.map((entry, strokeIndex) => {
    const startProgress = writeStart + (cursorWeight / totalWeight) * writeSpan;
    cursorWeight += entry.weightedDuration;
    const endProgress = writeStart + (cursorWeight / totalWeight) * writeSpan;

    if (strokeIndex < rawSamples.length - 1) {
      cursorWeight += hopWeight;
      if (entry.rawStroke.id === wordBreakAfterId) {
        cursorWeight += wordGapBonus;
      }
    }

    return {
      id: entry.rawStroke.id,
      pathData: entry.rawStroke.pathData,
      totalLength: entry.totalLength,
      startProgress,
      endProgress,
      startPoint: {
        coordX: entry.first.coordX,
        coordY: entry.first.coordY,
      },
      endPoint: {
        coordX: entry.last.coordX,
        coordY: entry.last.coordY,
      },
      samples: entry.samples,
    };
  });
}

function buildHandRigTimeline(
  strokes: readonly ComputedLetterStroke[],
  eraseStartX: number,
  eraseEndX: number,
): HandRigTimeline {
  const firstStroke = strokes[0]!;
  const lastStroke = strokes[strokes.length - 1]!;
  const firstStart = firstStroke.startPoint;
  const lastEnd = lastStroke.endPoint;

  const totalSteps = 420;
  const inputRange: number[] = [];
  const rigXOutput: number[] = [];
  const rigYOutput: number[] = [];
  const rigRotationOutput: number[] = [];
  const eraseLeftXOutput: number[] = [];
  const eraseFeatherXOutput: number[] = [];

  for (let stepIndex = 0; stepIndex <= totalSteps; stepIndex += 1) {
    const progress = stepIndex / totalSteps;
    inputRange.push(progress);

    if (progress <= PHASE_APPROACH_END) {
      const localFraction = easeInOutCubic(progress / PHASE_APPROACH_END);
      const anchorX = interpolateLinear(
        firstStart.coordX - 45,
        firstStart.coordX,
        localFraction,
      );
      const anchorY = interpolateLinear(
        firstStart.coordY - 35,
        firstStart.coordY,
        localFraction,
      );
      const liftOffset = interpolateLinear(24, 0, localFraction);
      const pose = computeRigOrigin(
        anchorX,
        anchorY,
        0,
        WRITE_ANGLE,
        liftOffset,
      );
      rigXOutput.push(pose.rigX);
      rigYOutput.push(pose.rigY);
      rigRotationOutput.push(WRITE_ANGLE);
      eraseLeftXOutput.push(900);
      eraseFeatherXOutput.push(900);
      continue;
    }

    if (progress <= PHASE_WRITE_END) {
      let anchorPoint: PencilPoint = lastEnd;
      let angleDeg = WRITE_ANGLE;
      let liftOffset = 0;

      for (let strokeIndex = 0; strokeIndex < strokes.length; strokeIndex += 1) {
        const stroke = strokes[strokeIndex]!;
        if (
          progress >= stroke.startProgress &&
          progress <= stroke.endProgress
        ) {
          const span = stroke.endProgress - stroke.startProgress;
          const localFraction =
            span > 0 ? (progress - stroke.startProgress) / span : 1;
          anchorPoint = samplePointAlongStroke(stroke, localFraction);
          const aheadPoint = samplePointAlongStroke(
            stroke,
            Math.min(1, localFraction + 0.04),
          );
          const deltaX = aheadPoint.coordX - anchorPoint.coordX;
          angleDeg = WRITE_ANGLE + Math.max(-5, Math.min(5, deltaX * 0.65));
          liftOffset = 0;
          break;
        }

        const nextStroke = strokes[strokeIndex + 1];
        if (
          nextStroke &&
          progress > stroke.endProgress &&
          progress < nextStroke.startProgress
        ) {
          const hopSpan = nextStroke.startProgress - stroke.endProgress;
          const hopFraction =
            hopSpan > 0 ? (progress - stroke.endProgress) / hopSpan : 1;
          const easedHop = easeInOutCubic(hopFraction);
          liftOffset = Math.sin(hopFraction * Math.PI) * 14;
          anchorPoint = {
            coordX: interpolateLinear(
              stroke.endPoint.coordX,
              nextStroke.startPoint.coordX,
              easedHop,
            ),
            coordY: interpolateLinear(
              stroke.endPoint.coordY,
              nextStroke.startPoint.coordY,
              easedHop,
            ),
          };
          angleDeg = WRITE_ANGLE - liftOffset * 0.15;
          break;
        }
      }

      const pose = computeRigOrigin(
        anchorPoint.coordX,
        anchorPoint.coordY,
        0,
        angleDeg,
        liftOffset,
      );
      rigXOutput.push(pose.rigX);
      rigYOutput.push(pose.rigY);
      rigRotationOutput.push(angleDeg);
      eraseLeftXOutput.push(900);
      eraseFeatherXOutput.push(900);
      continue;
    }

    if (progress <= PHASE_PAUSE_END) {
      const pauseFraction =
        (progress - PHASE_WRITE_END) / (PHASE_PAUSE_END - PHASE_WRITE_END);
      const pullFraction = easeOutCubic(Math.min(1, pauseFraction / 0.35));
      const anchorX = interpolateLinear(
        lastEnd.coordX,
        lastEnd.coordX + 56,
        pullFraction,
      );
      const anchorY =
        interpolateLinear(lastEnd.coordY, lastEnd.coordY + 18, pullFraction) +
        Math.sin(pauseFraction * Math.PI * 2) * 1.8;
      const liftOffset = interpolateLinear(0, 22, pullFraction);
      const angleDeg = WRITE_ANGLE + 4 * pullFraction;
      const pose = computeRigOrigin(
        anchorX,
        anchorY,
        0,
        angleDeg,
        liftOffset,
      );
      rigXOutput.push(pose.rigX);
      rigYOutput.push(pose.rigY);
      rigRotationOutput.push(angleDeg);
      eraseLeftXOutput.push(900);
      eraseFeatherXOutput.push(900);
      continue;
    }

    if (progress <= PHASE_FLIP_ERASE_END) {
      const flipFraction =
        (progress - PHASE_PAUSE_END) /
        (PHASE_FLIP_ERASE_END - PHASE_PAUSE_END);
      const easedFlip = easeInOutCubic(flipFraction);

      const startRad = ((WRITE_ANGLE + 4) * Math.PI) / 180;
      const startMidX = lastEnd.coordX + 56 + PENCIL_MID * Math.cos(startRad);
      const startMidY = lastEnd.coordY + 18 + PENCIL_MID * Math.sin(startRad);

      const endRad = (ERASE_ANGLE * Math.PI) / 180;
      const endMidX = eraseStartX - PENCIL_MID * Math.cos(endRad);
      const endMidY = 225 - PENCIL_MID * Math.sin(endRad);

      const midX = interpolateLinear(startMidX, endMidX, easedFlip);
      const midY = interpolateLinear(startMidY, endMidY, easedFlip);
      const angleDeg = interpolateLinear(
        WRITE_ANGLE + 4,
        ERASE_ANGLE,
        easedFlip,
      );
      const liftOffset = Math.max(
        0,
        22 + Math.sin(flipFraction * Math.PI) * 26 - easedFlip * 22,
      );
      const pose = computeRigOrigin(
        midX,
        midY,
        PENCIL_MID,
        angleDeg,
        liftOffset,
      );
      rigXOutput.push(pose.rigX);
      rigYOutput.push(pose.rigY);
      rigRotationOutput.push(angleDeg);
      eraseLeftXOutput.push(900);
      eraseFeatherXOutput.push(900);
      continue;
    }

    if (progress <= PHASE_ERASE_END) {
      const eraseFraction =
        (progress - PHASE_FLIP_ERASE_END) /
        (PHASE_ERASE_END - PHASE_FLIP_ERASE_END);
      const sweepX = interpolateLinear(eraseStartX, eraseEndX, eraseFraction);
      const scrubPhase = eraseFraction * Math.PI * 2 * 12;
      const scrubX = sweepX + Math.cos(scrubPhase) * 9;
      const scrubY = 226 + Math.sin(scrubPhase) * 26;
      const scrubAngle = ERASE_ANGLE + Math.sin(scrubPhase) * 4.5;

      const pose = computeRigOrigin(
        scrubX,
        scrubY,
        PENCIL_LENGTH,
        scrubAngle,
        0,
      );
      const clampedWipeX = Math.max(eraseEndX - 24, Math.min(900, sweepX + 6));
      rigXOutput.push(pose.rigX);
      rigYOutput.push(pose.rigY);
      rigRotationOutput.push(scrubAngle);
      eraseLeftXOutput.push(clampedWipeX);
      eraseFeatherXOutput.push(clampedWipeX - 20);
      continue;
    }

    const resetFraction =
      (progress - PHASE_ERASE_END) / (1 - PHASE_ERASE_END);
    const easedReset = easeInOutCubic(resetFraction);

    const startRad = (ERASE_ANGLE * Math.PI) / 180;
    const startMidX = eraseEndX - PENCIL_MID * Math.cos(startRad);
    const startMidY = 226 - PENCIL_MID * Math.sin(startRad);

    const endRad = (WRITE_ANGLE * Math.PI) / 180;
    const endMidX = firstStart.coordX - 45 + PENCIL_MID * Math.cos(endRad);
    const endMidY = firstStart.coordY - 35 + PENCIL_MID * Math.sin(endRad);

    const midX = interpolateLinear(startMidX, endMidX, easedReset);
    const midY = interpolateLinear(startMidY, endMidY, easedReset);
    const angleDeg = interpolateLinear(ERASE_ANGLE, WRITE_ANGLE, easedReset);
    const liftOffset =
      Math.sin(resetFraction * Math.PI) * 28 + easedReset * 24;

    const pose = computeRigOrigin(
      midX,
      midY,
      PENCIL_MID,
      angleDeg,
      liftOffset,
    );
    const resetWipeX =
      progress >= ERASE_COVER_RESET_PROGRESS ? 900 : eraseEndX - 24;
    rigXOutput.push(pose.rigX);
    rigYOutput.push(pose.rigY);
    rigRotationOutput.push(angleDeg);
    eraseLeftXOutput.push(resetWipeX);
    eraseFeatherXOutput.push(resetWipeX >= 900 ? 900 : resetWipeX - 20);
  }

  return {
    inputRange,
    rigXOutput,
    rigYOutput,
    rigRotationOutput,
    eraseLeftXOutput,
    eraseFeatherXOutput,
  };
}

function buildPhraseAnimation(
  id: string,
  label: string,
  rawPaths: readonly RawLetterPath[],
  wordBreakAfterId: string,
  eraseStartX: number,
  eraseEndX: number,
  durationMs: number,
): PhraseAnimationConfig {
  const strokes = buildComputedStrokes(rawPaths, wordBreakAfterId);
  const timeline = buildHandRigTimeline(strokes, eraseStartX, eraseEndX);
  return {
    id,
    label,
    durationMs,
    strokes,
    timeline,
  };
}

export const COMING_SOON_PHRASES: readonly PhraseAnimationConfig[] = [
  buildPhraseAnimation(
    'phrase-coming-soon',
    'coming soon',
    COMING_SOON_RAW_PATHS,
    'cs-g',
    772,
    136,
    14000,
  ),
  buildPhraseAnimation(
    'phrase-stay-tuned',
    'stay tuned',
    STAY_TUNED_RAW_PATHS,
    'st-y',
    728,
    176,
    13400,
  ),
];
