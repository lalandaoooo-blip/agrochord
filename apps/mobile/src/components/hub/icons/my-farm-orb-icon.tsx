import { memo } from 'react';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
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

export const MyFarmOrbIcon = memo(function MyFarmOrbIcon({
  size,
  mode,
}: HubOrbIconProps) {
  const backdrop = getHubOrbBackdrop(mode);

  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <RadialGradient id="farmOrbBg" cx="50%" cy="38%" r="68%">
          <Stop offset="0%" stopColor={backdrop.centerColor} />
          <Stop offset="100%" stopColor={backdrop.edgeColor} />
        </RadialGradient>

        <RadialGradient id="farmShadowGrad" cx="50%" cy="50%" r="50%">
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

        <LinearGradient id="farmFrontWall" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#34d399" />
          <Stop offset="55%" stopColor="#10b981" />
          <Stop offset="100%" stopColor="#059669" />
        </LinearGradient>

        <LinearGradient id="farmSideWall" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#047857" />
          <Stop offset="100%" stopColor="#064e3b" />
        </LinearGradient>

        <LinearGradient id="farmRoofTop" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#ffffff" />
          <Stop offset="60%" stopColor="#f1f5eb" />
          <Stop offset="100%" stopColor="#d1fae5" />
        </LinearGradient>

        <LinearGradient id="farmRoofSide" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#cbd5e1" />
          <Stop offset="100%" stopColor="#94a3b8" />
        </LinearGradient>

        <LinearGradient id="farmDoorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#065f46" />
          <Stop offset="100%" stopColor="#022c22" />
        </LinearGradient>

        <LinearGradient id="farmSproutGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#fde047" />
          <Stop offset="55%" stopColor="#f59e0b" />
          <Stop offset="100%" stopColor="#d97706" />
        </LinearGradient>

        <LinearGradient id="farmGlassSheen" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#ffffff" stopOpacity={0.35} />
          <Stop offset="50%" stopColor="#ffffff" stopOpacity={0.05} />
          <Stop offset="100%" stopColor="#ffffff" stopOpacity={0} />
        </LinearGradient>
      </Defs>

      <Rect width={200} height={200} fill="url(#farmOrbBg)" />

      <Ellipse cx={102} cy={166} rx={56} ry={10} fill="url(#farmShadowGrad)" />

      <Polygon
        points="126,88 158,76 158,136 126,152"
        fill="url(#farmSideWall)"
      />
      <Polygon
        points="42,90 84,54 126,88 126,152 42,152"
        fill="url(#farmFrontWall)"
      />
      <Polygon
        points="42,90 84,54 114,78 42,126"
        fill="url(#farmGlassSheen)"
      />

      <Polygon
        points="84,42 118,32 166,70 132,82"
        fill="url(#farmRoofSide)"
      />
      <Path
        d="M 32 92 L 84 44 L 136 86 L 128 96 L 84 60 L 40 100 Z"
        fill="url(#farmRoofTop)"
        stroke="#ffffff"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />

      <Circle
        cx={84}
        cy={80}
        r={10}
        fill="#064e3b"
        stroke="#fde047"
        strokeWidth={3}
      />

      <Rect
        x={58}
        y={108}
        width={52}
        height={44}
        rx={5}
        fill="url(#farmDoorGrad)"
        stroke="#f8fafc"
        strokeWidth={3}
      />
      <Line x1={84} y1={108} x2={84} y2={152} stroke="#f8fafc" strokeWidth={2.5} />
      <G stroke="#34d399" strokeWidth={2} opacity={0.55}>
        <Line x1={62} y1={113} x2={80} y2={147} />
        <Line x1={80} y1={113} x2={62} y2={147} />
        <Line x1={88} y1={113} x2={106} y2={147} />
        <Line x1={106} y1={113} x2={88} y2={147} />
      </G>

      <Path
        d="M 142 148 Q 142 114 148 92"
        fill="none"
        stroke="url(#farmSproutGrad)"
        strokeWidth={7}
        strokeLinecap="round"
      />
      <Path
        d="M 143 118 C 122 114, 114 96, 128 90 C 138 86, 146 104, 143 118 Z"
        fill="url(#farmSproutGrad)"
        stroke="#fef08a"
        strokeWidth={1.5}
      />
      <Path
        d="M 146 102 C 150 82, 168 72, 172 86 C 175 98, 158 108, 146 102 Z"
        fill="url(#farmSproutGrad)"
        stroke="#fef08a"
        strokeWidth={1.5}
      />
      <Line
        x1={141}
        y1={114}
        x2={129}
        y2={98}
        stroke="#fef08a"
        strokeWidth={2}
        strokeLinecap="round"
        opacity={0.75}
      />
      <Line
        x1={148}
        y1={99}
        x2={164}
        y2={86}
        stroke="#fef08a"
        strokeWidth={2}
        strokeLinecap="round"
        opacity={0.75}
      />
    </Svg>
  );
});
