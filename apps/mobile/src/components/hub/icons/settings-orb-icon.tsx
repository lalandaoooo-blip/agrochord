import { memo } from 'react';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import {
  getHubOrbBackdrop,
  type HubOrbIconProps,
} from '@/components/hub/orb-icon-theme';

function buildGearPath(centerX: number, centerY: number): string {
  const teethCount = 8;
  const outerRadius = 56;
  const rootRadius = 43;
  const segmentSteps = teethCount * 4;
  const points: string[] = [];

  for (let stepIndex = 0; stepIndex < segmentSteps; stepIndex += 1) {
    const angleRad = (stepIndex / segmentSteps) * Math.PI * 2;
    const isCrest = stepIndex % 4 === 1 || stepIndex % 4 === 2;
    const radius = isCrest ? outerRadius : rootRadius;
    const pointX = centerX + Math.cos(angleRad) * radius;
    const pointY = centerY + Math.sin(angleRad) * radius;
    const command = stepIndex === 0 ? 'M' : 'L';
    points.push(`${command} ${pointX.toFixed(1)} ${pointY.toFixed(1)}`);
  }

  return `${points.join(' ')} Z`;
}

const GEAR_DEPTH_PATH = buildGearPath(100, 102);
const GEAR_FACE_PATH = buildGearPath(100, 96);

export const SettingsOrbIcon = memo(function SettingsOrbIcon({
  size,
  mode,
}: HubOrbIconProps) {
  const backdrop = getHubOrbBackdrop(mode);

  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <RadialGradient id="settingsOrbBg" cx="50%" cy="38%" r="68%">
          <Stop offset="0%" stopColor={backdrop.centerColor} />
          <Stop offset="100%" stopColor={backdrop.edgeColor} />
        </RadialGradient>

        <RadialGradient id="settingsShadowGrad" cx="50%" cy="50%" r="50%">
          <Stop
            offset="0%"
            stopColor={backdrop.shadowColor}
            stopOpacity={backdrop.shadowPeakOpacity}
          />
          <Stop
            offset="65%"
            stopColor={backdrop.shadowColor}
            stopOpacity={backdrop.shadowMidOpacity}
          />
          <Stop
            offset="100%"
            stopColor={backdrop.shadowColor}
            stopOpacity={0}
          />
        </RadialGradient>

        <LinearGradient id="settingsGearDepth" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#047857" />
          <Stop offset="100%" stopColor="#064e3b" />
        </LinearGradient>

        <LinearGradient id="settingsGearFace" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#6ee7b7" />
          <Stop offset="55%" stopColor="#10b981" />
          <Stop offset="100%" stopColor="#059669" />
        </LinearGradient>

        <LinearGradient id="settingsGoldRim" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#fef08a" />
          <Stop offset="55%" stopColor="#f59e0b" />
          <Stop offset="100%" stopColor="#d97706" />
        </LinearGradient>

        <LinearGradient
          id="settingsGoldCore"
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >
          <Stop offset="0%" stopColor="#fde047" />
          <Stop offset="100%" stopColor="#d97706" />
        </LinearGradient>
      </Defs>

      <Rect width={200} height={200} fill="url(#settingsOrbBg)" />

      <Ellipse
        cx={100}
        cy={166}
        rx={52}
        ry={10}
        fill="url(#settingsShadowGrad)"
      />

      <Path d={GEAR_DEPTH_PATH} fill="url(#settingsGearDepth)" />
      <Path
        d={GEAR_FACE_PATH}
        fill="url(#settingsGearFace)"
        stroke="#d1fae5"
        strokeWidth={1.6}
      />

      <Path
        d="M 69 70 A 40 40 0 0 1 124 64"
        fill="none"
        stroke="#ffffff"
        strokeWidth={3.4}
        strokeLinecap="round"
        opacity={0.62}
      />

      <Circle cx={100} cy={96} r={24} fill="url(#settingsGoldRim)" />
      <Circle cx={100} cy={96} r={18} fill="#064e3b" />
      <Circle
        cx={100}
        cy={96}
        r={9}
        fill="url(#settingsGoldCore)"
        stroke="#fef9c3"
        strokeWidth={1.4}
      />
    </Svg>
  );
});
