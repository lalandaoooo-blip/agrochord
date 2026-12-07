import { memo } from 'react';
import Svg, { Path } from 'react-native-svg';

interface BankEmblemProps {
  accentColor: string;
  size?: number;
}

export const BankEmblem = memo(function BankEmblem({
  accentColor,
  size = 28,
}: BankEmblemProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <Path
        d="M14 2L26 14L14 26L2 14L14 2Z"
        fill={accentColor}
      />
      <Path
        d="M14 7L21 14L14 21L7 14L14 7Z"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={2.1}
        strokeLinejoin="round"
      />
      <Path
        d="M14 11L17 14L14 17L11 14L14 11Z"
        fill="#FFFFFF"
      />
    </Svg>
  );
});
