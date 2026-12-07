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

export const ShopOrbIcon = memo(function ShopOrbIcon({
  size,
  mode,
}: HubOrbIconProps) {
  const backdrop = getHubOrbBackdrop(mode);

  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <RadialGradient id="shopOrbBg" cx="50%" cy="38%" r="68%">
          <Stop offset="0%" stopColor={backdrop.centerColor} />
          <Stop offset="100%" stopColor={backdrop.edgeColor} />
        </RadialGradient>

        <RadialGradient id="shopShadowGrad" cx="50%" cy="50%" r="50%">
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

        <LinearGradient id="shopBasketFront" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#60a5fa" />
          <Stop offset="45%" stopColor="#3b82f6" />
          <Stop offset="100%" stopColor="#1d4ed8" />
        </LinearGradient>

        <LinearGradient id="shopBasketSide" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#2563eb" />
          <Stop offset="100%" stopColor="#1e3a8a" />
        </LinearGradient>

        <LinearGradient id="shopBasketInterior" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#1e40af" />
          <Stop offset="100%" stopColor="#0f172a" />
        </LinearGradient>

        <LinearGradient id="shopRimHighlight" x1="0%" y1="0%" x2="100%" y2="0%">
          <Stop offset="0%" stopColor="#dbeafe" />
          <Stop offset="50%" stopColor="#ffffff" />
          <Stop offset="100%" stopColor="#93c5fd" />
        </LinearGradient>

        <LinearGradient id="shopMetalGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#e2e8f0" />
          <Stop offset="50%" stopColor="#94a3b8" />
          <Stop offset="100%" stopColor="#475569" />
        </LinearGradient>

        <LinearGradient id="shopGripGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#fb7185" />
          <Stop offset="100%" stopColor="#e11d48" />
        </LinearGradient>

        <LinearGradient id="shopBox1Top" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#fde047" />
          <Stop offset="100%" stopColor="#facc15" />
        </LinearGradient>

        <LinearGradient id="shopBox1Front" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#f59e0b" />
          <Stop offset="100%" stopColor="#d97706" />
        </LinearGradient>

        <LinearGradient id="shopBox1Side" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#b45309" />
          <Stop offset="100%" stopColor="#92400e" />
        </LinearGradient>

        <LinearGradient id="shopBox2Top" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#6ee7b7" />
          <Stop offset="100%" stopColor="#34d399" />
        </LinearGradient>

        <LinearGradient id="shopBox2Front" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#10b981" />
          <Stop offset="100%" stopColor="#059669" />
        </LinearGradient>

        <LinearGradient id="shopBox2Side" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#047857" />
          <Stop offset="100%" stopColor="#065f46" />
        </LinearGradient>

        <RadialGradient id="shopTireGrad" cx="35%" cy="35%" r="65%">
          <Stop offset="0%" stopColor="#475569" />
          <Stop offset="60%" stopColor="#1e293b" />
          <Stop offset="100%" stopColor="#0f172a" />
        </RadialGradient>

        <LinearGradient id="shopGlassSheen" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#ffffff" stopOpacity={0.35} />
          <Stop offset="45%" stopColor="#ffffff" stopOpacity={0.05} />
          <Stop offset="100%" stopColor="#ffffff" stopOpacity={0} />
        </LinearGradient>
      </Defs>

      <Rect width={200} height={200} fill="url(#shopOrbBg)" />

      <Ellipse cx={106} cy={169} rx={54} ry={10} fill="url(#shopShadowGrad)" />

      <Path
        d="M 38 52 L 52 52 Q 58 52 60 58 L 72 126 Q 74 134 82 134 L 146 134"
        fill="none"
        stroke="url(#shopMetalGrad)"
        strokeWidth={7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <Line
        x1={82}
        y1={134}
        x2={82}
        y2={148}
        stroke="#64748b"
        strokeWidth={5}
        strokeLinecap="round"
      />
      <Line
        x1={138}
        y1={134}
        x2={138}
        y2={148}
        stroke="#64748b"
        strokeWidth={5}
        strokeLinecap="round"
      />

      <Rect x={22} y={45} width={22} height={13} rx={6.5} fill="url(#shopGripGrad)" />
      <Line
        x1={27}
        y1={48.5}
        x2={39}
        y2={48.5}
        stroke="#fecdd3"
        strokeWidth={2}
        strokeLinecap="round"
        opacity={0.7}
      />

      <Polygon
        points="56,64 158,64 140,110 68,110"
        fill="url(#shopBasketInterior)"
      />
      <Polygon points="158,64 167,74 149,120 140,110" fill="#172554" />

      <Polygon points="75,52 82,60 82,92 75,84" fill="url(#shopBox1Side)" />
      <Polygon points="82,60 110,60 110,92 82,92" fill="url(#shopBox1Front)" />
      <Polygon points="75,52 103,52 110,60 82,60" fill="url(#shopBox1Top)" />
      <Polygon
        points="86,52 92,52 99,60 93,60"
        fill="#fef08a"
        opacity={0.85}
      />
      <Rect x={93} y={60} width={6} height={16} fill="#fde047" opacity={0.55} />

      <Polygon points="113,44 120,52 120,90 113,82" fill="url(#shopBox2Side)" />
      <Polygon points="120,52 148,52 148,90 120,90" fill="url(#shopBox2Front)" />
      <Polygon points="113,44 141,44 148,52 120,52" fill="url(#shopBox2Top)" />
      <Polygon
        points="124,44 130,44 137,52 131,52"
        fill="#a7f3d0"
        opacity={0.85}
      />
      <Rect x={131} y={52} width={6} height={22} fill="#6ee7b7" opacity={0.55} />

      <Polygon points="56,64 65,74 77,120 68,110" fill="url(#shopBasketSide)" />
      <Polygon
        points="65,74 167,74 149,120 77,120"
        fill="url(#shopBasketFront)"
      />
      <Polygon
        points="65,74 167,74 155,104 71,96"
        fill="url(#shopGlassSheen)"
      />

      <G fill="#1e3a8a" opacity={0.45}>
        <Polygon points="82,84 92,84 96,110 86,110" />
        <Polygon points="103,84 113,84 115,110 105,110" />
        <Polygon points="124,84 134,84 133,110 123,110" />
        <Polygon points="145,84 154,84 148,110 139,110" />
      </G>

      <Polyline
        points="56,64 65,74 167,74"
        fill="none"
        stroke="url(#shopRimHighlight)"
        strokeWidth={3.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Line
        x1={56}
        y1={64}
        x2={158}
        y2={64}
        stroke="#93c5fd"
        strokeWidth={2}
        strokeLinecap="round"
        opacity={0.7}
      />
      <Line
        x1={77}
        y1={120}
        x2={149}
        y2={120}
        stroke="#1e3a8a"
        strokeWidth={2.5}
        strokeLinecap="round"
      />

      <G>
        <Circle cx={79} cy={148} r={13.5} fill="#0f172a" />
        <Circle cx={82} cy={148} r={13} fill="url(#shopTireGrad)" />
        <Circle cx={82} cy={148} r={6.5} fill="#cbd5e1" />
        <Line
          x1={82}
          y1={141.5}
          x2={82}
          y2={154.5}
          stroke="#475569"
          strokeWidth={2}
          strokeLinecap="round"
        />
        <Line
          x1={75.5}
          y1={148}
          x2={88.5}
          y2={148}
          stroke="#475569"
          strokeWidth={2}
          strokeLinecap="round"
        />
        <Circle cx={82} cy={148} r={2.5} fill="#1e293b" />
      </G>

      <G>
        <Circle cx={135} cy={148} r={13.5} fill="#0f172a" />
        <Circle cx={138} cy={148} r={13} fill="url(#shopTireGrad)" />
        <Circle cx={138} cy={148} r={6.5} fill="#cbd5e1" />
        <Line
          x1={138}
          y1={141.5}
          x2={138}
          y2={154.5}
          stroke="#475569"
          strokeWidth={2}
          strokeLinecap="round"
        />
        <Line
          x1={131.5}
          y1={148}
          x2={144.5}
          y2={148}
          stroke="#475569"
          strokeWidth={2}
          strokeLinecap="round"
        />
        <Circle cx={138} cy={148} r={2.5} fill="#1e293b" />
      </G>
    </Svg>
  );
});
