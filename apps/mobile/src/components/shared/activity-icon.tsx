import type { ActivityIconKind } from '@agrochord/types';
import { memo } from 'react';
import { AgrochordIcon } from '@/components/shared/icons';

interface ActivityIconProps {
  kind: ActivityIconKind;
  size?: number;
}

export const ActivityIcon = memo(function ActivityIcon({
  kind,
  size = 24,
}: ActivityIconProps) {
  return <AgrochordIcon kind={kind} size={size} />;
});
