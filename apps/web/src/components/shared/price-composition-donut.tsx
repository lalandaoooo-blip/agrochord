import type { AssetPriceCompositionItem } from '@agrochord/types';

interface PriceCompositionDonutProps {
  items: readonly AssetPriceCompositionItem[];
  size?: number;
  strokeWidth?: number;
}

const TONE_COLORS: Readonly<Record<AssetPriceCompositionItem['tone'], string>> =
  {
    forest: '#103D2B',
    success: '#278052',
    accent: '#F2B932',
    muted: '#677669',
  };

export function PriceCompositionDonut({
  items,
  size = 84,
  strokeWidth = 12,
}: PriceCompositionDonutProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;
  const totalPercentage =
    items.reduce((sum, item) => sum + item.percentage, 0) || 100;

  let cumulativeOffset = 0;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      aria-label="Price composition chart"
    >
      <circle
        cx={center}
        cy={center}
        r={radius}
        fill="none"
        stroke="var(--agro-surface-secondary)"
        strokeWidth={strokeWidth}
      />
      {items.map((item) => {
        const segmentRatio = item.percentage / totalPercentage;
        const segmentLength = segmentRatio * circumference;
        const dashOffset = -cumulativeOffset;
        cumulativeOffset += segmentLength;
        return (
          <circle
            key={item.id}
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={TONE_COLORS[item.tone]}
            strokeWidth={strokeWidth}
            strokeDasharray={`${segmentLength} ${circumference}`}
            strokeDashoffset={dashOffset}
            transform={`rotate(-90 ${center} ${center})`}
          />
        );
      })}
    </svg>
  );
}
