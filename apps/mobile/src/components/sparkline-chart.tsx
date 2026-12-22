import { useId } from 'react';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Stop,
} from 'react-native-svg';

interface SparklineChartProps {
  points: readonly number[];
  width: number;
  height: number;
  strokeColor: string;
  strokeWidth?: number;
  showAreaFill?: boolean;
  showEndDot?: boolean;
}

function buildPolylinePath(
  points: readonly number[],
  width: number,
  height: number,
  padding: number,
): {
  linePath: string;
  areaPath: string;
  endPoint: { coordinateX: number; coordinateY: number } | null;
} {
  if (points.length < 2) {
    return { linePath: '', areaPath: '', endPoint: null };
  }

  const minValue = Math.min(...points);
  const maxValue = Math.max(...points);
  if (maxValue === minValue) {
    return { linePath: '', areaPath: '', endPoint: null };
  }

  const range = maxValue - minValue;
  const drawableWidth = Math.max(width - padding * 2, 1);
  const drawableHeight = Math.max(height - padding * 2, 1);
  const stepWidth =
    points.length > 1 ? drawableWidth / (points.length - 1) : 0;

  const coordinates = points.map((pointValue, index) => {
    const coordinateX = padding + stepWidth * index;
    const normalizedY = (pointValue - minValue) / range;
    const coordinateY = padding + drawableHeight * (1 - normalizedY);
    return { coordinateX, coordinateY };
  });

  const linePath = coordinates
    .map((point, index) =>
      index === 0
        ? `M ${point.coordinateX.toFixed(1)} ${point.coordinateY.toFixed(1)}`
        : `L ${point.coordinateX.toFixed(1)} ${point.coordinateY.toFixed(1)}`,
    )
    .join(' ');

  const firstPoint = coordinates[0];
  const lastPoint = coordinates[coordinates.length - 1];

  if (!firstPoint || !lastPoint) {
    return { linePath: '', areaPath: '', endPoint: null };
  }

  const baselineY = height - padding;
  const areaPath = `${linePath} L ${lastPoint.coordinateX.toFixed(1)} ${baselineY.toFixed(1)} L ${firstPoint.coordinateX.toFixed(1)} ${baselineY.toFixed(1)} Z`;

  return { linePath, areaPath, endPoint: lastPoint };
}

export function SparklineChart({
  points,
  width,
  height,
  strokeColor,
  strokeWidth = 2.5,
  showAreaFill = false,
  showEndDot = false,
}: SparklineChartProps) {
  const gradientId = useId();
  const padding = 4;
  const { linePath, areaPath, endPoint } = buildPolylinePath(
    points,
    width,
    height,
    padding,
  );

  if (!linePath) {
    return null;
  }

  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <Defs>
        <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor={strokeColor} stopOpacity={0.32} />
          <Stop offset="100%" stopColor={strokeColor} stopOpacity={0} />
        </LinearGradient>
      </Defs>

      {showAreaFill ? (
        <Path d={areaPath} fill={`url(#${gradientId})`} />
      ) : null}

      <Path
        d={linePath}
        fill="none"
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {showEndDot && endPoint ? (
        <>
          <Circle
            cx={endPoint.coordinateX}
            cy={endPoint.coordinateY}
            r={5}
            fill={strokeColor}
            fillOpacity={0.28}
          />
          <Circle
            cx={endPoint.coordinateX}
            cy={endPoint.coordinateY}
            r={3}
            fill={strokeColor}
          />
        </>
      ) : null}
    </Svg>
  );
}
