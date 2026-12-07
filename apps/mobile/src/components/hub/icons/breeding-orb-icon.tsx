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

export const BreedingOrbIcon = memo(function BreedingOrbIcon({
  size,
  mode,
}: HubOrbIconProps) {
  const backdrop = getHubOrbBackdrop(mode);

  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <RadialGradient id="breedOrbBg" cx="50%" cy="38%" r="68%">
          <Stop offset="0%" stopColor={backdrop.centerColor} />
          <Stop offset="100%" stopColor={backdrop.edgeColor} />
        </RadialGradient>

        <RadialGradient id="breedShadowGrad" cx="50%" cy="50%" r="50%">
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

        <LinearGradient id="breedTileDepth" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#cbd5e1" />
          <Stop offset="100%" stopColor="#94a3b8" />
        </LinearGradient>

        <LinearGradient id="breedTileFace" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#ffffff" />
          <Stop offset="65%" stopColor="#f1f5eb" />
          <Stop offset="100%" stopColor="#dce6d4" />
        </LinearGradient>

        <LinearGradient id="breedHornGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#fef08a" />
          <Stop offset="55%" stopColor="#f59e0b" />
          <Stop offset="100%" stopColor="#d97706" />
        </LinearGradient>

        <LinearGradient id="breedSnoutGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#fef3c7" />
          <Stop offset="100%" stopColor="#fde68a" />
        </LinearGradient>

        <LinearGradient id="breedTagGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#34d399" />
          <Stop offset="100%" stopColor="#059669" />
        </LinearGradient>

        <LinearGradient id="breedHeartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#fb7185" />
          <Stop offset="100%" stopColor="#e11d48" />
        </LinearGradient>
      </Defs>

      <Rect width={200} height={200} fill="url(#breedOrbBg)" />

      <Ellipse cx={100} cy={168} rx={52} ry={10} fill="url(#breedShadowGrad)" />

      <Rect
        x={46}
        y={48}
        width={116}
        height={112}
        rx={30}
        fill="url(#breedTileDepth)"
      />
      <Rect
        x={40}
        y={44}
        width={116}
        height={112}
        rx={30}
        fill="url(#breedTileFace)"
        stroke="#ffffff"
        strokeWidth={2}
      />

      <Path
        d="M 70 68 C 56 60 54 44 62 36 C 68 44 74 52 82 58 Z"
        fill="url(#breedHornGrad)"
        stroke="#fef9c3"
        strokeWidth={1.2}
      />
      <Path
        d="M 126 68 C 140 60 142 44 134 36 C 128 44 122 52 114 58 Z"
        fill="url(#breedHornGrad)"
        stroke="#fef9c3"
        strokeWidth={1.2}
      />

      <Path
        d="M 62 72 C 44 70 34 80 42 88 C 50 94 64 88 68 82 Z"
        fill="#e2e8f0"
      />
      <Path
        d="M 134 72 C 152 70 162 80 154 88 C 146 94 132 88 128 82 Z"
        fill="#e2e8f0"
      />

      <Path
        d="M 142 86 L 154 86 L 158 106 C 158 110 154 113 148 113 C 142 113 138 110 138 106 Z"
        fill="url(#breedTagGrad)"
        stroke="#a7f3d0"
        strokeWidth={1.5}
      />
      <Circle cx={148} cy={90} r={2.2} fill="#fef08a" />

      <Circle cx={98} cy={98} r={34} fill="#ffffff" />

      <Ellipse cx={84} cy={94} rx={5.5} ry={7} fill="#0f172a" />
      <Circle cx={82} cy={91} r={2.2} fill="#ffffff" />
      <Ellipse cx={112} cy={94} rx={5.5} ry={7} fill="#0f172a" />
      <Circle cx={110} cy={91} r={2.2} fill="#ffffff" />

      <Rect
        x={68}
        y={108}
        width={60}
        height={34}
        rx={17}
        fill="url(#breedSnoutGrad)"
        stroke="#fcd34d"
        strokeWidth={1.5}
      />
      <Ellipse cx={86} cy={123} rx={4.5} ry={3.2} fill="#b45309" />
      <Ellipse cx={110} cy={123} rx={4.5} ry={3.2} fill="#b45309" />

      <Path
        d="M 44 54 C 44 54 32 45 32 37 C 32 32 36 29 40 29 C 42.5 29 44 31 44 31 C 44 31 45.5 29 48 29 C 52 29 56 32 56 37 C 56 45 44 54 44 54 Z"
        fill="url(#breedHeartGrad)"
        stroke="#fecdd3"
        strokeWidth={1.4}
      />
    </Svg>
  );
});
