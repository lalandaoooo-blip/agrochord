import type { PriceSourceWeight } from '@agrochord/types';
import Svg, { Circle, G } from 'react-native-svg';
import { useAppTheme } from '@/hooks/use-app-theme';

interface PriceCompositionDonutProps {
  items: readonly PriceSourceWeight[];
  size?: number;
  strokeWidth?: number;
}

export function PriceCompositionDonut({
  items,
  size = 64,
  strokeWidth = 10,
}: PriceCompositionDonutProps) {
  const { colors } = useAppTheme();

  const toneColorMap: Record<PriceSourceWeight['tone'], string> = {
    forest: colors.brandForest,
    success: colors.success,
    accent: colors.accent,
    muted: colors.textMuted,
  };

  const center = size / 2;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let accumulatedPercentage = 0;

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <G rotation={-90} origin={`${center}, ${center}`}>
        {items.map((item) => {
          const segmentLength = (item.percentage / 100) * circumference;
          const dashArray = `${segmentLength} ${circumference}`;
          const dashOffset = -((accumulatedPercentage / 100) * circumference);
          accumulatedPercentage += item.percentage;

          return (
            <Circle
              key={item.id}
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={toneColorMap[item.tone]}
              strokeWidth={strokeWidth}
              strokeDasharray={dashArray}
              strokeDashoffset={dashOffset}
              strokeLinecap="butt"
            />
          );
        })}
      </G>
    </Svg>
  );
}
