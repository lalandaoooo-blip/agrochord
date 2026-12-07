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

export const PriceAlertsOrbIcon = memo(function PriceAlertsOrbIcon({
  size,
  mode,
}: HubOrbIconProps) {
  const backdrop = getHubOrbBackdrop(mode);
  const waveColor = mode === 'dark' ? '#fef08a' : '#d97706';

  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <RadialGradient id="alertOrbBg" cx="50%" cy="38%" r="68%">
          <Stop offset="0%" stopColor={backdrop.centerColor} />
          <Stop offset="100%" stopColor={backdrop.edgeColor} />
        </RadialGradient>

        <RadialGradient id="alertShadowGrad" cx="50%" cy="50%" r="50%">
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

        <LinearGradient id="alertBellBody" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#fef08a" />
          <Stop offset="50%" stopColor="#f59e0b" />
          <Stop offset="100%" stopColor="#b45309" />
        </LinearGradient>

        <LinearGradient id="alertBellRim" x1="0%" y1="0%" x2="100%" y2="0%">
          <Stop offset="0%" stopColor="#d97706" />
          <Stop offset="50%" stopColor="#fef08a" />
          <Stop offset="100%" stopColor="#92400e" />
        </LinearGradient>

        <LinearGradient id="alertBadgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#fb7185" />
          <Stop offset="100%" stopColor="#e11d48" />
        </LinearGradient>
      </Defs>

      <Rect width={200} height={200} fill="url(#alertOrbBg)" />

      <Ellipse cx={100} cy={168} rx={46} ry={9} fill="url(#alertShadowGrad)" />

      <Path
        d="M 42 74 C 32 88 32 108 42 122"
        fill="none"
        stroke={waveColor}
        strokeWidth={4}
        strokeLinecap="round"
        opacity={0.7}
      />
      <Path
        d="M 158 74 C 168 88 168 108 158 122"
        fill="none"
        stroke={waveColor}
        strokeWidth={4}
        strokeLinecap="round"
        opacity={0.7}
      />

      <Circle
        cx={100}
        cy={42}
        r={10}
        fill="none"
        stroke="#f59e0b"
        strokeWidth={5}
      />

      <Circle
        cx={100}
        cy={142}
        r={13}
        fill="#b45309"
        stroke="#fde047"
        strokeWidth={2}
      />

      <Path
        d="M 62 118 C 62 84 68 50 100 50 C 132 50 138 84 138 118 L 152 134 C 154 137 151 141 146 141 L 54 141 C 49 141 46 137 48 134 Z"
        fill="url(#alertBellBody)"
        stroke="#fef9c3"
        strokeWidth={1.8}
        strokeLinejoin="round"
      />

      <Rect
        x={50}
        y={132}
        width={100}
        height={9}
        rx={4.5}
        fill="url(#alertBellRim)"
      />

      <Path
        d="M 78 66 C 72 82 70 102 68 118"
        fill="none"
        stroke="#ffffff"
        strokeWidth={5}
        strokeLinecap="round"
        opacity={0.65}
      />

      <Circle
        cx={134}
        cy={60}
        r={16}
        fill="url(#alertBadgeGrad)"
        stroke="#fecdd3"
        strokeWidth={2}
      />
      <Circle cx={134} cy={60} r={5} fill="#ffffff" />
    </Svg>
  );
});
