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

export const LiveFeedOrbIcon = memo(function LiveFeedOrbIcon({
  size,
  mode,
}: HubOrbIconProps) {
  const backdrop = getHubOrbBackdrop(mode);

  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <RadialGradient id="feedOrbBg" cx="50%" cy="38%" r="68%">
          <Stop offset="0%" stopColor={backdrop.centerColor} />
          <Stop offset="100%" stopColor={backdrop.edgeColor} />
        </RadialGradient>

        <RadialGradient id="feedShadowGrad" cx="50%" cy="50%" r="50%">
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

        <LinearGradient id="feedBackBubble" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#fde047" />
          <Stop offset="55%" stopColor="#f59e0b" />
          <Stop offset="100%" stopColor="#d97706" />
        </LinearGradient>

        <LinearGradient id="feedBackDepth" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#b45309" />
          <Stop offset="100%" stopColor="#78350f" />
        </LinearGradient>

        <LinearGradient id="feedFrontBubble" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#6ee7b7" />
          <Stop offset="45%" stopColor="#10b981" />
          <Stop offset="100%" stopColor="#059669" />
        </LinearGradient>

        <LinearGradient id="feedFrontDepth" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#047857" />
          <Stop offset="100%" stopColor="#064e3b" />
        </LinearGradient>

        <LinearGradient id="feedGlassSheen" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#ffffff" stopOpacity={0.38} />
          <Stop offset="48%" stopColor="#ffffff" stopOpacity={0.05} />
          <Stop offset="100%" stopColor="#ffffff" stopOpacity={0} />
        </LinearGradient>
      </Defs>

      <Rect width={200} height={200} fill="url(#feedOrbBg)" />

      <Ellipse cx={96} cy={166} rx={52} ry={10} fill="url(#feedShadowGrad)" />

      <Path
        d="M 90 53 C 90 43 100 37 114 37 L 152 37 C 170 37 178 49 178 67 C 178 83 170 95 160 99 L 164 115 L 144 101 L 114 101 C 100 101 90 91 90 77 Z"
        fill="url(#feedBackDepth)"
      />
      <Path
        d="M 86 48 C 86 38 96 32 110 32 L 148 32 C 166 32 174 44 174 62 C 174 78 166 90 156 94 L 160 110 L 140 96 L 110 96 C 96 96 86 86 86 72 Z"
        fill="url(#feedBackBubble)"
        stroke="#fef08a"
        strokeWidth={1.6}
      />

      <Path
        d="M 37 82 C 37 66 51 58 71 58 L 117 58 C 137 58 149 70 149 94 C 149 118 137 130 117 130 L 71 130 L 49 150 L 53 128 C 43 122 37 110 37 94 Z"
        fill="url(#feedFrontDepth)"
      />
      <Path
        d="M 32 76 C 32 60 46 52 66 52 L 112 52 C 132 52 144 64 144 88 C 144 112 132 124 112 124 L 66 124 L 44 144 L 48 122 C 38 116 32 104 32 88 Z"
        fill="url(#feedFrontBubble)"
        stroke="#a7f3d0"
        strokeWidth={1.6}
      />
      <Path
        d="M 38 66 C 46 56 60 54 74 54 L 118 54 C 130 54 138 60 140 72 L 38 98 Z"
        fill="url(#feedGlassSheen)"
      />

      <Circle cx={64} cy={90} r={7} fill="#ffffff" />
      <Circle cx={88} cy={90} r={7} fill="#ffffff" />
      <Circle cx={112} cy={90} r={7} fill="#ffffff" />
    </Svg>
  );
});
