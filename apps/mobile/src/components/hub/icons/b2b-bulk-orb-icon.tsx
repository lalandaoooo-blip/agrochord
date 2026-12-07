import { memo } from 'react';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  Line,
  LinearGradient,
  Path,
  Polygon,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import {
  getHubOrbBackdrop,
  type HubOrbIconProps,
} from '@/components/hub/orb-icon-theme';

export const B2bBulkOrbIcon = memo(function B2bBulkOrbIcon({
  size,
  mode,
}: HubOrbIconProps) {
  const backdrop = getHubOrbBackdrop(mode);

  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <RadialGradient id="bulkOrbBg" cx="50%" cy="38%" r="68%">
          <Stop offset="0%" stopColor={backdrop.centerColor} />
          <Stop offset="100%" stopColor={backdrop.edgeColor} />
        </RadialGradient>

        <RadialGradient id="bulkShadowGrad" cx="50%" cy="50%" r="50%">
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
          <Stop offset="100%" stopColor={backdrop.shadowColor} stopOpacity={0} />
        </RadialGradient>

        <LinearGradient id="bulkGreenTop" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#6ee7b7" />
          <Stop offset="100%" stopColor="#34d399" />
        </LinearGradient>

        <LinearGradient id="bulkGreenFront" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#10b981" />
          <Stop offset="100%" stopColor="#059669" />
        </LinearGradient>

        <LinearGradient id="bulkGreenSide" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#047857" />
          <Stop offset="100%" stopColor="#064e3b" />
        </LinearGradient>

        <LinearGradient id="bulkGoldTop" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#fde047" />
          <Stop offset="100%" stopColor="#facc15" />
        </LinearGradient>

        <LinearGradient id="bulkGoldFront" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#f59e0b" />
          <Stop offset="100%" stopColor="#d97706" />
        </LinearGradient>

        <LinearGradient id="bulkGoldSide" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#b45309" />
          <Stop offset="100%" stopColor="#78350f" />
        </LinearGradient>
      </Defs>

      <Rect width={200} height={200} fill="url(#bulkOrbBg)" />

      <Ellipse cx={100} cy={168} rx={62} ry={11} fill="url(#bulkShadowGrad)" />

      <Polygon
        points="28,104 64,88 100,104 64,120"
        fill="url(#bulkGreenTop)"
      />
      <Polygon
        points="28,104 64,120 64,158 28,142"
        fill="url(#bulkGreenFront)"
      />
      <Polygon
        points="64,120 100,104 100,142 64,158"
        fill="url(#bulkGreenSide)"
      />
      <Line
        x1={34}
        y1={122}
        x2={58}
        y2={133}
        stroke="#a7f3d0"
        strokeWidth={2.5}
        strokeLinecap="round"
        opacity={0.65}
      />

      <Polygon
        points="100,104 136,88 172,104 136,120"
        fill="url(#bulkGoldTop)"
      />
      <Polygon
        points="100,104 136,120 136,158 100,142"
        fill="url(#bulkGoldFront)"
      />
      <Polygon
        points="136,120 172,104 172,142 136,158"
        fill="url(#bulkGoldSide)"
      />
      <Line
        x1={106}
        y1={122}
        x2={130}
        y2={133}
        stroke="#fef08a"
        strokeWidth={2.5}
        strokeLinecap="round"
        opacity={0.75}
      />

      <Polygon
        points="60,54 100,36 140,54 100,72"
        fill="url(#bulkGreenTop)"
      />
      <Polygon
        points="60,54 100,72 100,114 60,96"
        fill="url(#bulkGreenFront)"
      />
      <Polygon
        points="100,72 140,54 140,96 100,114"
        fill="url(#bulkGreenSide)"
      />
      <Line
        x1={66}
        y1={72}
        x2={94}
        y2={85}
        stroke="#d1fae5"
        strokeWidth={2.8}
        strokeLinecap="round"
        opacity={0.8}
      />
      <Line
        x1={66}
        y1={84}
        x2={94}
        y2={97}
        stroke="#d1fae5"
        strokeWidth={2.8}
        strokeLinecap="round"
        opacity={0.8}
      />

      <Circle
        cx={138}
        cy={56}
        r={18}
        fill="url(#bulkGoldFront)"
        stroke="#fef9c3"
        strokeWidth={2}
      />
      <Path
        d="M 130 56 L 136 62 L 146 50"
        fill="none"
        stroke="#ffffff"
        strokeWidth={3.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
});
