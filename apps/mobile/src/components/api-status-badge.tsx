import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  AGROCHORD_LIGHT_COLORS,
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
} from '@agrochord/design-tokens';
import { useApiHealth } from '@/hooks/use-api-health';

export function ApiStatusBadge() {
  const { data, isPending, isError, refetch } = useApiHealth();

  let label = 'Checking API';
  let backgroundColor = AGROCHORD_LIGHT_COLORS.surfaceElevated;
  let textColor = AGROCHORD_LIGHT_COLORS.textSecondary;
  let dotColor = AGROCHORD_LIGHT_COLORS.textMuted;

  if (!isPending && isError) {
    label = 'API Offline';
    backgroundColor = AGROCHORD_LIGHT_COLORS.lossSoft;
    textColor = AGROCHORD_LIGHT_COLORS.loss;
    dotColor = AGROCHORD_LIGHT_COLORS.loss;
  } else if (!isPending && data) {
    const isHealthy = data.status === 'ok';
    label = isHealthy ? 'API Online' : 'API Degraded (No DB)';
    backgroundColor = isHealthy
      ? AGROCHORD_LIGHT_COLORS.gainSoft
      : AGROCHORD_LIGHT_COLORS.warningSoft;
    textColor = isHealthy
      ? AGROCHORD_LIGHT_COLORS.gain
      : AGROCHORD_LIGHT_COLORS.warning;
    dotColor = textColor;
  }

  return (
    <Pressable
      onPress={() => {
        void refetch();
      }}
      style={[badgeStyles.container, { backgroundColor }]}
    >
      <View style={[badgeStyles.dot, { backgroundColor: dotColor }]} />
      <Text selectable style={[badgeStyles.text, { color: textColor }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const badgeStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: AGROCHORD_SPACING.xxs + 2,
    paddingHorizontal: AGROCHORD_SPACING.sm,
    paddingVertical: AGROCHORD_SPACING.xxs + 2,
    borderRadius: AGROCHORD_RADII.pill,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: AGROCHORD_RADII.pill,
  },
  text: {
    fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
    lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs,
    fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
  },
});

