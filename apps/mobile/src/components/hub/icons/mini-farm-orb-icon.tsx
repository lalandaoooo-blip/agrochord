import { memo } from 'react';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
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

export const MiniFarmOrbIcon = memo(function MiniFarmOrbIcon({
  size,
  mode,
}: HubOrbIconProps) {
  const backdrop = getHubOrbBackdrop(mode);

  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <RadialGradient id="miniFarmOrbBg" cx="50%" cy="38%" r="68%">
          <Stop offset="0%" stopColor={backdrop.centerColor} />
          <Stop offset="100%" stopColor={backdrop.edgeColor} />
        </RadialGradient>

        <RadialGradient id="miniFarmShadow" cx="50%" cy="50%" r="50%">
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

        <LinearGradient id="miniFarmPlotTop" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#6ee7b7" />
          <Stop offset="55%" stopColor="#10b981" />
          <Stop offset="100%" stopColor="#059669" />
        </LinearGradient>

        <LinearGradient id="miniFarmSoilLeft" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#b45309" />
          <Stop offset="100%" stopColor="#78350f" />
        </LinearGradient>

        <LinearGradient id="miniFarmSoilRight" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#78350f" />
          <Stop offset="100%" stopColor="#451a03" />
        </LinearGradient>

        <LinearGradient id="miniFarmBarnGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#ef4444" />
          <Stop offset="100%" stopColor="#b91c1c" />
        </LinearGradient>

        <LinearGradient id="miniFarmSproutGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#fde047" />
          <Stop offset="60%" stopColor="#f59e0b" />
          <Stop offset="100%" stopColor="#d97706" />
        </LinearGradient>
      </Defs>

      <Rect width={200} height={200} fill="url(#miniFarmOrbBg)" />

      <Ellipse cx={100} cy={168} rx={62} ry={11} fill="url(#miniFarmShadow)" />

      <Polygon
        points="28,122 100,156 100,170 28,136"
        fill="url(#miniFarmSoilLeft)"
      />
      <Polygon
        points="100,156 172,122 172,136 100,170"
        fill="url(#miniFarmSoilRight)"
      />
      <Polygon
        points="28,122 100,88 172,122 100,156"
        fill="url(#miniFarmPlotTop)"
      />

      <G>
        <Polygon points="54,104 78,86 102,104 102,126 54,126" fill="url(#miniFarmBarnGrad)" />
        <Polygon points="49,106 78,82 107,106 102,108 78,88 54,108" fill="#fef3c7" />
        <Rect x={70} y={108} width={16} height={18} rx={2} fill="#78350f" />
      </G>

      <Ellipse cx={126} cy={126} rx={18} ry={8} fill="#78350f" />

      <Path
        d="M126 125 L126 84"
        stroke="#065f46"
        strokeWidth={6}
        strokeLinecap="round"
      />
      <Path
        d="M126 102 C108 98 100 84 104 75 C115 74 124 88 126 102 Z"
        fill="url(#miniFarmSproutGrad)"
      />
      <Path
        d="M126 95 C144 91 152 77 148 68 C137 67 128 81 126 95 Z"
        fill="url(#miniFarmSproutGrad)"
      />
      <Circle cx={126} cy={78} r={7} fill="#fef08a" />

      <Polygon
        points="150,48 152.5,55 159.5,57.5 152.5,60 150,67 147.5,60 140.5,57.5 147.5,55"
        fill="#fde047"
      />
      <Circle cx={48} cy={64} r={4} fill="#a7f3d0" opacity={0.85} />
    </Svg>
  );
});
