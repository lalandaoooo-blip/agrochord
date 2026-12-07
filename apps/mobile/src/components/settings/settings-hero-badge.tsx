import {
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { useThemedStyles } from '@/hooks/use-app-theme';

interface SettingsHeroBadgeProps {
  icon: ReactNode;
  title: string;
  subtitle: string;
}

function createHeroStyles(
  colors: AgrochordThemeColors,
  mode: ResolvedTheme,
) {
  const isDark = mode === 'dark';

  return {
    container: {
      alignItems: 'center' as const,
      paddingTop: AGROCHORD_SPACING.xs,
      paddingBottom: AGROCHORD_SPACING.sm,
      gap: AGROCHORD_SPACING.xs + 2,
    },
    outerHalo: {
      width: 92,
      height: 92,
      borderRadius: 46,
      backgroundColor: isDark ? colors.surface : '#E6EFE0',
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      borderWidth: isDark ? 1 : 0,
      borderColor: colors.border,
    },
    innerDisc: {
      width: 68,
      height: 68,
      borderRadius: 34,
      backgroundColor: isDark ? colors.surfaceSecondary : '#D5E4CA',
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    title: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xl + 1,
      lineHeight: 28,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      textAlign: 'center' as const,
      marginTop: AGROCHORD_SPACING.xxs,
    },
    subtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 21,
      color: colors.textSecondary,
      textAlign: 'center' as const,
      maxWidth: 310,
    },
  };
}

export function SettingsHeroBadge({
  icon,
  title,
  subtitle,
}: SettingsHeroBadgeProps) {
  const styles = useThemedStyles(createHeroStyles);

  return (
    <View style={styles.container}>
      <View style={styles.outerHalo}>
        <View style={styles.innerDisc}>{icon}</View>
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
}
