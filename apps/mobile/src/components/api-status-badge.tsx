import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { Pressable, Text, View } from 'react-native';
import { useApiHealth } from '@/hooks/use-api-health';
import { useThemedStyles } from '@/hooks/use-app-theme';

function createBadgeStyles(colors: AgrochordThemeColors) {
  return {
    container: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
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
    checkingContainer: {
      backgroundColor: colors.surfaceSecondary,
    },
    checkingDot: {
      backgroundColor: colors.textMuted,
    },
    checkingText: {
      color: colors.textSecondary,
    },
    onlineContainer: {
      backgroundColor: colors.successSoft,
    },
    onlineDot: {
      backgroundColor: colors.success,
    },
    onlineText: {
      color: colors.success,
    },
    degradedContainer: {
      backgroundColor: colors.warningSoft,
    },
    degradedDot: {
      backgroundColor: colors.warning,
    },
    degradedText: {
      color: colors.warning,
    },
    offlineContainer: {
      backgroundColor: colors.errorSoft,
    },
    offlineDot: {
      backgroundColor: colors.error,
    },
    offlineText: {
      color: colors.error,
    },
  };
}

export function ApiStatusBadge() {
  const { data, isPending, isError, refetch } = useApiHealth();
  const badgeStyles = useThemedStyles(createBadgeStyles);

  let label = 'Checking API';
  let containerVariant = badgeStyles.checkingContainer;
  let dotVariant = badgeStyles.checkingDot;
  let textVariant = badgeStyles.checkingText;

  if (!isPending && isError) {
    label = 'API Offline';
    containerVariant = badgeStyles.offlineContainer;
    dotVariant = badgeStyles.offlineDot;
    textVariant = badgeStyles.offlineText;
  } else if (!isPending && data) {
    const isHealthy = data.status === 'ok';
    label = isHealthy ? 'API Online' : 'API Degraded (No DB)';
    containerVariant = isHealthy
      ? badgeStyles.onlineContainer
      : badgeStyles.degradedContainer;
    dotVariant = isHealthy ? badgeStyles.onlineDot : badgeStyles.degradedDot;
    textVariant = isHealthy ? badgeStyles.onlineText : badgeStyles.degradedText;
  }

  return (
    <Pressable
      onPress={() => {
        void refetch();
      }}
      style={[badgeStyles.container, containerVariant]}
    >
      <View style={[badgeStyles.dot, dotVariant]} />
      <Text selectable style={[badgeStyles.text, textVariant]}>
        {label}
      </Text>
    </Pressable>
  );
}
