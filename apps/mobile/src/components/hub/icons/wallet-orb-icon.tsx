import { memo } from 'react';
import Svg, {
  Circle,
  Defs,
  Ellipse,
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

export const WalletOrbIcon = memo(function WalletOrbIcon({
  size,
  mode,
}: HubOrbIconProps) {
  const backdrop = getHubOrbBackdrop(mode);

  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <RadialGradient id="walletOrbBg" cx="50%" cy="38%" r="68%">
          <Stop offset="0%" stopColor={backdrop.centerColor} />
          <Stop offset="100%" stopColor={backdrop.edgeColor} />
        </RadialGradient>

        <RadialGradient id="walletShadowGrad" cx="50%" cy="50%" r="50%">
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

        <LinearGradient id="walletPocketGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#065f46" />
          <Stop offset="100%" stopColor="#022c22" />
        </LinearGradient>

        <LinearGradient id="walletFrontGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#34d399" />
          <Stop offset="50%" stopColor="#10b981" />
          <Stop offset="100%" stopColor="#047857" />
        </LinearGradient>

        <LinearGradient id="walletSideGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#059669" />
          <Stop offset="100%" stopColor="#064e3b" />
        </LinearGradient>

        <LinearGradient id="walletClaspGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#ffffff" />
          <Stop offset="100%" stopColor="#e2e8f0" />
        </LinearGradient>

        <LinearGradient id="walletCoinRim" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#fef08a" />
          <Stop offset="55%" stopColor="#f59e0b" />
          <Stop offset="100%" stopColor="#b45309" />
        </LinearGradient>

        <LinearGradient id="walletCoinFace" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#fde047" />
          <Stop offset="100%" stopColor="#f59e0b" />
        </LinearGradient>

        <LinearGradient id="walletGlassSheen" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#ffffff" stopOpacity={0.35} />
          <Stop offset="48%" stopColor="#ffffff" stopOpacity={0.05} />
          <Stop offset="100%" stopColor="#ffffff" stopOpacity={0} />
        </LinearGradient>
      </Defs>

      <Rect width={200} height={200} fill="url(#walletOrbBg)" />

      <Ellipse cx={102} cy={166} rx={52} ry={10} fill="url(#walletShadowGrad)" />

      <Polygon
        points="56,64 146,54 156,74 46,74"
        fill="url(#walletPocketGrad)"
      />

      <Circle cx={84} cy={66} r={22} fill="url(#walletCoinRim)" />
      <Circle
        cx={84}
        cy={66}
        r={17}
        fill="url(#walletCoinFace)"
        stroke="#fef9c3"
        strokeWidth={1.5}
      />

      <Circle cx={116} cy={58} r={24} fill="url(#walletCoinRim)" />
      <Circle
        cx={116}
        cy={58}
        r={18.5}
        fill="url(#walletCoinFace)"
        stroke="#fef9c3"
        strokeWidth={1.6}
      />
      <Path
        d="M 110 52 V 64 M 110 52 L 122 64 V 52"
        fill="none"
        stroke="#92400e"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.75}
      />

      <Rect
        x={142}
        y={72}
        width={14}
        height={76}
        rx={7}
        fill="url(#walletSideGrad)"
      />

      <Rect
        x={42}
        y={72}
        width={110}
        height={78}
        rx={16}
        fill="url(#walletFrontGrad)"
        stroke="#6ee7b7"
        strokeWidth={1.5}
      />

      <Polygon
        points="44,74 148,74 128,118 44,104"
        fill="url(#walletGlassSheen)"
      />

      <Rect
        x={48}
        y={78}
        width={98}
        height={66}
        rx={12}
        fill="none"
        stroke="#a7f3d0"
        strokeWidth={1.4}
        strokeDasharray="6 5"
        opacity={0.5}
      />

      <Rect
        x={116}
        y={97}
        width={44}
        height={28}
        rx={14}
        fill="url(#walletClaspGrad)"
        stroke="#cbd5e1"
        strokeWidth={1}
      />
      <Circle cx={130} cy={111} r={7} fill="url(#walletCoinFace)" />
      <Circle cx={128} cy={109} r={2.2} fill="#fef9c3" />
    </Svg>
  );
});
