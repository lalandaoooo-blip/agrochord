import { memo, useId } from 'react';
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

interface Play3dEmblemProps {
  size?: number;
}

export const Play3dStarIcon = memo(function Play3dStarIcon({
  size = 26,
}: Play3dEmblemProps) {
  const uniqueId = useId();
  const faceId = `starFace-${uniqueId}`;
  const bevelId = `starBevel-${uniqueId}`;

  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Defs>
        <LinearGradient id={bevelId} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#E6950A" />
          <Stop offset="100%" stopColor="#A65E02" />
        </LinearGradient>
        <RadialGradient id={faceId} cx="38%" cy="30%" r="72%">
          <Stop offset="0%" stopColor="#FFF7B2" />
          <Stop offset="45%" stopColor="#FFD24C" />
          <Stop offset="100%" stopColor="#E38F0D" />
        </RadialGradient>
      </Defs>

      <Polygon
        points="32,8 39,23 55,25 43,36 46,52 32,44 18,52 21,36 9,25 25,23"
        fill={`url(#${bevelId})`}
        stroke={`url(#${bevelId})`}
        strokeWidth={4}
        strokeLinejoin="round"
        transform="translate(0, 3.2)"
      />
      <Polygon
        points="32,8 39,23 55,25 43,36 46,52 32,44 18,52 21,36 9,25 25,23"
        fill={`url(#${faceId})`}
        stroke="#F6B221"
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <Path
        d="M25 23 L32 10 L36 20"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={2.4}
        strokeLinecap="round"
        opacity={0.72}
      />
    </Svg>
  );
});

export const Play3dCoinIcon = memo(function Play3dCoinIcon({
  size = 24,
}: Play3dEmblemProps) {
  const uniqueId = useId();
  const faceId = `coinFace-${uniqueId}`;
  const rimId = `coinRim-${uniqueId}`;

  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Defs>
        <LinearGradient id={rimId} x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#D98A09" />
          <Stop offset="100%" stopColor="#8F5102" />
        </LinearGradient>
        <RadialGradient id={faceId} cx="34%" cy="28%" r="74%">
          <Stop offset="0%" stopColor="#FFF4A3" />
          <Stop offset="50%" stopColor="#F8C136" />
          <Stop offset="100%" stopColor="#D9880B" />
        </RadialGradient>
      </Defs>

      <Circle cx={32} cy={35} r={24} fill={`url(#${rimId})`} />
      <Circle
        cx={32}
        cy={30}
        r={24}
        fill={`url(#${faceId})`}
        stroke="#FDE68A"
        strokeWidth={2.2}
      />
      <Circle
        cx={32}
        cy={30}
        r={17.5}
        fill="none"
        stroke="#C47706"
        strokeWidth={2.2}
        opacity={0.55}
      />
      <Polygon
        points="32,18 35.6,25.5 43.8,26.6 37.8,32.4 39.2,40.5 32,36.6 24.8,40.5 26.2,32.4 20.2,26.6 28.4,25.5"
        fill="#FFF7C2"
        opacity={0.9}
      />
      <Ellipse
        cx={23}
        cy={17}
        rx={9}
        ry={3.2}
        transform="rotate(-28 23 17)"
        fill="#FFFFFF"
        opacity={0.58}
      />
    </Svg>
  );
});

export const Play3dEggIcon = memo(function Play3dEggIcon({
  size = 30,
}: Play3dEmblemProps) {
  const uniqueId = useId();
  const shellId = `eggShell-${uniqueId}`;

  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Defs>
        <RadialGradient id={shellId} cx="35%" cy="32%" r="72%">
          <Stop offset="0%" stopColor="#FFF0D4" />
          <Stop offset="42%" stopColor="#E9A860" />
          <Stop offset="85%" stopColor="#C1722E" />
          <Stop offset="100%" stopColor="#9C5318" />
        </RadialGradient>
      </Defs>

      <Ellipse cx={32} cy={55} rx={15} ry={4.2} fill="#8C6239" opacity={0.22} />
      <Path
        d="M32 7 C43 7 51 24 51 37 C51 49 42.5 55 32 55 C21.5 55 13 49 13 37 C13 24 21 7 32 7 Z"
        fill={`url(#${shellId})`}
      />
      <Ellipse
        cx={25}
        cy={21}
        rx={4.8}
        ry={8.6}
        transform="rotate(20 25 21)"
        fill="#FFFFFF"
        opacity={0.45}
      />
    </Svg>
  );
});

export const Play3dSproutIcon = memo(function Play3dSproutIcon({
  size = 30,
}: Play3dEmblemProps) {
  const uniqueId = useId();
  const soilId = `sproutSoil-${uniqueId}`;
  const leafLeftId = `sproutLeafL-${uniqueId}`;
  const leafRightId = `sproutLeafR-${uniqueId}`;

  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Defs>
        <LinearGradient id={soilId} x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#9A6438" />
          <Stop offset="100%" stopColor="#5D3719" />
        </LinearGradient>
        <LinearGradient id={leafLeftId} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#A3E635" />
          <Stop offset="100%" stopColor="#16A34A" />
        </LinearGradient>
        <LinearGradient id={leafRightId} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#4ADE80" />
          <Stop offset="100%" stopColor="#15803D" />
        </LinearGradient>
      </Defs>

      <Ellipse cx={32} cy={53} rx={21} ry={6.5} fill="#14532D" opacity={0.18} />
      <Path
        d="M13 51 C13 42 21 38 32 38 C43 38 51 42 51 51 C44 54 20 54 13 51 Z"
        fill={`url(#${soilId})`}
      />
      <Path
        d="M32 42 L32 23"
        stroke="#15803D"
        strokeWidth={4.8}
        strokeLinecap="round"
      />
      <Path
        d="M32 29 C19 29 12 20 15 12 C25 11 31 19 32 29 Z"
        fill={`url(#${leafLeftId})`}
      />
      <Path
        d="M32 26 C45 26 52 17 49 9 C39 8 33 16 32 26 Z"
        fill={`url(#${leafRightId})`}
      />
      <Path
        d="M19 15 C23 14 27 17 29 22"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={2}
        strokeLinecap="round"
        opacity={0.55}
      />
    </Svg>
  );
});

export const Play3dTrophyIcon = memo(function Play3dTrophyIcon({
  size = 34,
}: Play3dEmblemProps) {
  const uniqueId = useId();
  const goldId = `trophyGold-${uniqueId}`;
  const baseId = `trophyBase-${uniqueId}`;

  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Defs>
        <LinearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#FFF099" />
          <Stop offset="50%" stopColor="#F2B932" />
          <Stop offset="100%" stopColor="#C47808" />
        </LinearGradient>
        <LinearGradient id={baseId} x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#854D27" />
          <Stop offset="100%" stopColor="#4A2711" />
        </LinearGradient>
      </Defs>

      <G
        fill="none"
        stroke="#E8A21A"
        strokeWidth={4.2}
        strokeLinecap="round"
      >
        <Path d="M18 16 C10 16 9 29 19 31" />
        <Path d="M46 16 C54 16 55 29 45 31" />
      </G>

      <Path
        d="M18 12 H46 V24 C46 34 39.5 40 32 40 C24.5 40 18 34 18 24 Z"
        fill={`url(#${goldId})`}
      />
      <Rect
        x={23}
        y={15}
        width={5}
        height={17}
        rx={2.5}
        fill="#FFFFFF"
        opacity={0.42}
      />
      <Rect x={28.5} y={39} width={7} height={10} rx={2} fill="#D98B0F" />
      <Rect x={19} y={48} width={26} height={8} rx={3} fill={`url(#${baseId})`} />
    </Svg>
  );
});

export const Play3dDropletIcon = memo(function Play3dDropletIcon({
  size = 28,
}: Play3dEmblemProps) {
  const uniqueId = useId();
  const dropId = `dropGrad-${uniqueId}`;

  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Defs>
        <RadialGradient id={dropId} cx="35%" cy="35%" r="72%">
          <Stop offset="0%" stopColor="#E0F2FE" />
          <Stop offset="42%" stopColor="#38BDF8" />
          <Stop offset="100%" stopColor="#0369A1" />
        </RadialGradient>
      </Defs>

      <Path
        d="M32 6 C32 6 51 28 51 41 C51 51.5 42.5 58 32 58 C21.5 58 13 51.5 13 41 C13 28 32 6 32 6 Z"
        fill={`url(#${dropId})`}
      />
      <Path
        d="M23 33 C21 38 22 45 26 49"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={3.8}
        strokeLinecap="round"
        opacity={0.65}
      />
      <Circle cx={26} cy={27} r={2.8} fill="#FFFFFF" opacity={0.7} />
    </Svg>
  );
});
