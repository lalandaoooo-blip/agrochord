import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, Text } from 'react-native';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

interface AuthPrimaryButtonProps {
  label: string;
  onPress: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  trailingIcon?: ReactNode;
}

function createButtonStyles(colors: AgrochordThemeColors) {
  return {
    button: {
      height: 54,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
      paddingHorizontal: AGROCHORD_SPACING.lg,
    },
    buttonDisabled: {
      opacity: 0.55,
    },
    label: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
  };
}

export function AuthPrimaryButton({
  label,
  onPress,
  isLoading = false,
  disabled = false,
  trailingIcon,
}: AuthPrimaryButtonProps) {
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createButtonStyles);
  const isDisabled = disabled || isLoading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: isLoading }}
      style={({ pressed }) => [
        styles.button,
        isDisabled ? styles.buttonDisabled : null,
        pressed && !isDisabled ? { opacity: 0.88 } : null,
      ]}
    >
      {isLoading ? (
        <ActivityIndicator color={colors.textOnPrimary} size="small" />
      ) : (
        <>
          <Text style={styles.label}>{label}</Text>
          {trailingIcon}
        </>
      )}
    </Pressable>
  );
}
