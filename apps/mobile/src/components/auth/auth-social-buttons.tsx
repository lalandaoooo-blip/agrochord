import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

function GoogleGlyph() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      <Path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <Path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <Path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <Path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </Svg>
  );
}

function AppleGlyph({ color }: { color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      <Path
        fill={color}
        d="M16.36 12.66c-.02-2.09 1.71-3.1 1.79-3.15-.98-1.43-2.5-1.62-3.04-1.65-1.29-.13-2.53.76-3.18.76-.66 0-1.67-.74-2.75-.72-1.41.02-2.72.82-3.44 2.09-1.47 2.55-.38 6.33 1.05 8.4.7 1.01 1.54 2.15 2.64 2.11 1.06-.04 1.46-.69 2.75-.69 1.28 0 1.65.69 2.77.66 1.14-.02 1.87-1.03 2.57-2.05.81-1.18 1.14-2.32 1.16-2.38-.03-.01-2.29-.88-2.32-3.38zM14.27 6.53c.58-.71.97-1.69.87-2.67-.84.03-1.85.56-2.45 1.26-.53.62-1 1.62-.87 2.58.93.07 1.87-.47 2.45-1.17z"
      />
    </Svg>
  );
}

function createSocialButtonsStyles(colors: AgrochordThemeColors) {
  return {
    container: {
      gap: AGROCHORD_SPACING.sm + 2,
    },
    dividerRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
      marginVertical: 2,
    },
    dividerLine: {
      flex: 1,
      height: 1,
      backgroundColor: colors.border,
    },
    dividerText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      color: colors.textSecondary,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
    },
    socialButton: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      height: 52,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: AGROCHORD_SPACING.md,
      opacity: 0.62,
    },
    socialLeft: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    socialLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    comingSoonBadge: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surfaceSecondary,
    },
    comingSoonText: {
      fontSize: 11,
      lineHeight: 14,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textSecondary,
    },
  };
}

export function AuthSocialButtons() {
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createSocialButtonsStyles);

  return (
    <View style={styles.container}>
      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>or</Text>
        <View style={styles.dividerLine} />
      </View>

      <View
        accessible
        accessibilityRole="button"
        accessibilityState={{ disabled: true }}
        accessibilityLabel="Continue with Google, coming soon"
        style={styles.socialButton}
      >
        <View style={styles.socialLeft}>
          <GoogleGlyph />
          <Text style={styles.socialLabel}>Continue with Google</Text>
        </View>
        <View style={styles.comingSoonBadge}>
          <Text style={styles.comingSoonText}>Coming soon</Text>
        </View>
      </View>

      <View
        accessible
        accessibilityRole="button"
        accessibilityState={{ disabled: true }}
        accessibilityLabel="Continue with Apple, coming soon"
        style={styles.socialButton}
      >
        <View style={styles.socialLeft}>
          <AppleGlyph color={colors.textPrimary} />
          <Text style={styles.socialLabel}>Continue with Apple</Text>
        </View>
        <View style={styles.comingSoonBadge}>
          <Text style={styles.comingSoonText}>Coming soon</Text>
        </View>
      </View>
    </View>
  );
}
