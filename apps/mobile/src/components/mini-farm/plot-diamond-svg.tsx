import { memo } from 'react';
import Svg, { Line, Polygon } from 'react-native-svg';

interface PlotDiamondSvgProps {
  variant: 'empty' | 'locked';
  isDark: boolean;
  size?: number;
}

export const PlotDiamondSvg = memo(function PlotDiamondSvg({
  variant,
  isDark,
  size = 68,
}: PlotDiamondSvgProps) {
  const isEmpty = variant === 'empty';
  const topFill = isEmpty
    ? isDark
      ? '#7C5430'
      : '#936238'
    : isDark
      ? '#2C3732'
      : '#A7B5A5';
  const edgeFill = isEmpty
    ? isDark
      ? '#5B3D21'
      : '#744B28'
    : isDark
      ? '#222B27'
      : '#95A593';
  const plusStroke = isEmpty
    ? '#FFFFFF'
    : isDark
      ? '#DCE7DF'
      : '#FFFFFF';

  return (
    <Svg width={size} height={size * 0.72} viewBox="0 0 96 68">
      <Polygon points="8,32 48,54 88,32 88,38 48,60 8,38" fill={edgeFill} />
      <Polygon points="8,32 48,10 88,32 48,54" fill={topFill} />
      <Line
        x1={48}
        y1={23}
        x2={48}
        y2={41}
        stroke={plusStroke}
        strokeWidth={3.6}
        strokeLinecap="round"
      />
      <Line
        x1={38}
        y1={32}
        x2={58}
        y2={32}
        stroke={plusStroke}
        strokeWidth={3.6}
        strokeLinecap="round"
      />
    </Svg>
  );
});
