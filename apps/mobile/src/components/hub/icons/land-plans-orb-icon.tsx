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
  Polyline,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import {
  getHubOrbBackdrop,
  type HubOrbIconProps,
} from '@/components/hub/orb-icon-theme';

export const LandPlansOrbIcon = memo(function LandPlansOrbIcon({
  size,
  mode,
}: HubOrbIconProps) {
  const backdrop = getHubOrbBackdrop(mode);

  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <RadialGradient id="landOrbBg" cx="50%" cy="38%" r="68%">
          <Stop offset="0%" stopColor={backdrop.centerColor} />
          <Stop offset="100%" stopColor={backdrop.edgeColor} />
        </RadialGradient>

        <RadialGradient id="landShadowGrad" cx="50%" cy="50%" r="50%">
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

        <LinearGradient id="landTopGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#6ee7b7" />
          <Stop offset="55%" stopColor="#10b981" />
          <Stop offset="100%" stopColor="#059669" />
        </LinearGradient>

        <LinearGradient id="landEarthLeft" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#b45309" />
          <Stop offset="100%" stopColor="#78350f" />
        </LinearGradient>

        <LinearGradient id="landEarthRight" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#78350f" />
          <Stop offset="100%" stopColor="#451a03" />
        </LinearGradient>

        <LinearGradient id="landPinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#fef08a" />
          <Stop offset="50%" stopColor="#f59e0b" />
          <Stop offset="100%" stopColor="#d97706" />
        </LinearGradient>

        <LinearGradient id="landPinSide" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#d97706" />
          <Stop offset="100%" stopColor="#92400e" />
        </LinearGradient>
      </Defs>

      <Rect width={200} height={200} fill="url(#landOrbBg)" />

      <Ellipse cx={100} cy={168} rx={62} ry={11} fill="url(#landShadowGrad)" />

      <Polygon
        points="28,120 100,154 100,168 28,134"
        fill="url(#landEarthLeft)"
      />
      <Polygon
        points="100,154 172,120 172,134 100,168"
        fill="url(#landEarthRight)"
      />
      <Polygon
        points="28,120 100,86 172,120 100,154"
        fill="url(#landTopGrad)"
      />

      <G stroke="#a7f3d0" strokeWidth={3} strokeLinecap="round" opacity={0.65}>
        <Line x1={52} y1={122} x2={98} y2={100} />
        <Line x1={68} y1={130} x2={114} y2={108} />
        <Line x1={84} y1={138} x2={130} y2={116} />
        <Line x1={100} y1={146} x2={146} y2={124} />
      </G>

      <Polyline
        points="28,120 100,86 172,120 100,154 28,120"
        fill="none"
        stroke="#d1fae5"
        strokeWidth={2}
        strokeLinejoin="round"
      />

      <Ellipse
        cx={100}
        cy={116}
        rx={22}
        ry={9}
        fill="none"
        stroke="#fef08a"
        strokeWidth={2.5}
        opacity={0.75}
      />

      <Path
        d="M 104 34 C 122 34 134 48 134 65 C 134 86 102 114 102 114 C 102 114 128 84 128 65 C 128 50 118 38 104 34 Z"
        fill="url(#landPinSide)"
      />
      <Path
        d="M 100 32 C 81 32 66 47 66 66 C 66 89 100 116 100 116 C 100 116 134 89 134 66 C 134 47 119 32 100 32 Z"
        fill="url(#landPinGrad)"
        stroke="#fef9c3"
        strokeWidth={1.8}
      />
      <Path
        d="M 78 55 C 82 44 91 39 100 39"
        fill="none"
        stroke="#ffffff"
        strokeWidth={3.5}
        strokeLinecap="round"
        opacity={0.75}
      />
      <Circle
        cx={100}
        cy={65}
        r={13}
        fill="#0B2D1F"
        stroke="#fde047"
        strokeWidth={2}
      />
    </Svg>
  );
});
