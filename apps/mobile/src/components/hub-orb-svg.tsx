import { AGROCHORD_PALETTE } from '@agrochord/design-tokens';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';

export type HubSvgIconKey = 'land-plans' | 'b2b-bulk';

interface HubOrbSvgProps {
  kind: HubSvgIconKey;
  size: number;
}

export function HubOrbSvg({ kind, size }: HubOrbSvgProps) {
  if (kind === 'land-plans') {
    return (
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Defs>
          <LinearGradient id="plotBase" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#35A26B" />
            <Stop offset="100%" stopColor={AGROCHORD_PALETTE.success} />
          </LinearGradient>
          <LinearGradient id="goldPin" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#FFD35C" />
            <Stop offset="100%" stopColor={AGROCHORD_PALETTE.warmGold} />
          </LinearGradient>
        </Defs>
        <Rect
          width={64}
          height={64}
          rx={32}
          fill={AGROCHORD_PALETTE.forestGreen}
        />
        <Ellipse cx={32} cy={46} rx={17} ry={4} fill="#061D14" opacity={0.45} />
        <Path
          d="M12 37 L32 27 L52 37 L32 47 Z"
          fill="#155739"
          stroke={AGROCHORD_PALETTE.sageBackground}
          strokeWidth={1.6}
          strokeLinejoin="round"
        />
        <Path
          d="M12 34 L32 24 L52 34 L32 44 Z"
          fill="url(#plotBase)"
          stroke={AGROCHORD_PALETTE.sageBackground}
          strokeWidth={1.6}
          strokeLinejoin="round"
        />
        <Path
          d="M21 34 L35 27 M26 37 L40 30 M31 40 L45 33"
          stroke="#A7E3C0"
          strokeWidth={1.5}
          strokeLinecap="round"
        />
        <Path
          d="M32 13 C26.5 13 22 17.4 22 22.8 C22 29.2 32 37 32 37 C32 37 42 29.2 42 22.8 C42 17.4 37.5 13 32 13 Z"
          fill="url(#goldPin)"
          stroke={AGROCHORD_PALETTE.sageBackground}
          strokeWidth={1.4}
        />
        <Circle cx={32} cy={22.5} r={3.6} fill={AGROCHORD_PALETTE.forestGreen} />
      </Svg>
    );
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Defs>
        <LinearGradient id="crateFront" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#35A26B" />
          <Stop offset="100%" stopColor={AGROCHORD_PALETTE.success} />
        </LinearGradient>
        <LinearGradient id="crateGold" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor="#FFD35C" />
          <Stop offset="100%" stopColor={AGROCHORD_PALETTE.warmGold} />
        </LinearGradient>
      </Defs>
      <Rect
        width={64}
        height={64}
        rx={32}
        fill={AGROCHORD_PALETTE.forestGreen}
      />
      <Ellipse cx={32} cy={49} rx={18} ry={3.8} fill="#061D14" opacity={0.45} />
      <Rect
        x={14}
        y={28}
        width={22}
        height={17}
        rx={4}
        fill="url(#crateFront)"
        stroke={AGROCHORD_PALETTE.sageBackground}
        strokeWidth={1.5}
      />
      <Rect
        x={28}
        y={30}
        width={22}
        height={15}
        rx={4}
        fill="#1E6B45"
        stroke={AGROCHORD_PALETTE.sageBackground}
        strokeWidth={1.5}
      />
      <Rect
        x={20}
        y={16}
        width={24}
        height={16}
        rx={4}
        fill="url(#crateFront)"
        stroke={AGROCHORD_PALETTE.sageBackground}
        strokeWidth={1.5}
      />
      <Path
        d="M23 21 H41 M23 26 H41 M17 34 H33 M31 37 H47"
        stroke={AGROCHORD_PALETTE.sageBackground}
        strokeWidth={1.4}
        strokeLinecap="round"
        opacity={0.75}
      />
      <Circle
        cx={43}
        cy={21}
        r={6.5}
        fill="url(#crateGold)"
        stroke={AGROCHORD_PALETTE.sageBackground}
        strokeWidth={1.4}
      />
      <Circle cx={43} cy={21} r={2} fill={AGROCHORD_PALETTE.forestGreen} />
    </Svg>
  );
}
