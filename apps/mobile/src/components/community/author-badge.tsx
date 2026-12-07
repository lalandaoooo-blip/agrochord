import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import type { CommunityMemberRole } from '@agrochord/types';
import { CircleCheck, Star } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

interface AuthorBadgeProps {
  role: CommunityMemberRole;
  compact?: boolean;
}

function createBadgeStyles(colors: AgrochordThemeColors) {
  return {
    pill: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
      paddingHorizontal: AGROCHORD_SPACING.xs + 1,
      paddingVertical: 3,
      borderRadius: AGROCHORD_RADII.pill,
    },
    pillCompact: {
      paddingHorizontal: AGROCHORD_SPACING.xs,
      paddingVertical: 2,
    },
    farmerBg: {
      backgroundColor: colors.successSoft,
    },
    expertBg: {
      backgroundColor: colors.accentSoft,
    },
    label: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 15,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
    },
    farmerText: {
      color: colors.success,
    },
    expertText: {
      color: colors.warning,
    },
  };
}

export function AuthorBadge({ role, compact = false }: AuthorBadgeProps) {
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createBadgeStyles);

  if (role === 'investor') {
    return null;
  }

  const isExpert = role === 'expert';

  return (
    <View
      style={[
        styles.pill,
        compact ? styles.pillCompact : null,
        isExpert ? styles.expertBg : styles.farmerBg,
      ]}
    >
      {isExpert ? (
        <Star
          color={colors.warning}
          fill={colors.warning}
          size={12}
          strokeWidth={2}
        />
      ) : (
        <CircleCheck color={colors.success} size={12} strokeWidth={2.4} />
      )}
      <Text
        style={[
          styles.label,
          isExpert ? styles.expertText : styles.farmerText,
        ]}
      >
        {isExpert ? 'Expert' : 'Verified Farmer'}
      </Text>
    </View>
  );
}
