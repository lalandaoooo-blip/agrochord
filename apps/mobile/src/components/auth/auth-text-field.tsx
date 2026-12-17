import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { Eye, EyeOff } from 'lucide-react-native';
import { type ReactNode, useState } from 'react';
import {
  Pressable,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

interface AuthTextFieldProps
  extends Omit<TextInputProps, 'secureTextEntry' | 'style'> {
  leadingIcon: ReactNode;
  isPassword?: boolean;
  errorMessage?: string;
}

function createAuthFieldStyles(colors: AgrochordThemeColors) {
  return {
    fieldWrapper: {
      gap: 6,
    },
    inputRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg - 2,
      borderCurve: 'continuous' as const,
      borderWidth: 1.25,
      borderColor: colors.border,
      paddingHorizontal: AGROCHORD_SPACING.sm + 4,
      height: 54,
      gap: AGROCHORD_SPACING.sm,
    },
    inputRowFocused: {
      borderColor: colors.primary,
    },
    inputRowError: {
      borderColor: colors.error,
    },
    iconSlot: {
      width: 22,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    textInput: {
      flex: 1,
      height: '100%' as const,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md - 1,
      color: colors.textPrimary,
      paddingVertical: 0,
    },
    visibilityButton: {
      width: 32,
      height: 32,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    errorText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: colors.error,
      paddingHorizontal: 4,
    },
  };
}

export function AuthTextField({
  leadingIcon,
  isPassword = false,
  errorMessage,
  onFocus,
  onBlur,
  ...inputProps
}: AuthTextFieldProps) {
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createAuthFieldStyles);
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  return (
    <View style={styles.fieldWrapper}>
      <View
        style={[
          styles.inputRow,
          isFocused ? styles.inputRowFocused : null,
          errorMessage ? styles.inputRowError : null,
        ]}
      >
        <View style={styles.iconSlot}>{leadingIcon}</View>
        <TextInput
          {...inputProps}
          secureTextEntry={isPassword && !isPasswordVisible}
          placeholderTextColor={colors.textMuted}
          onFocus={(event) => {
            setIsFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            onBlur?.(event);
          }}
          style={styles.textInput}
        />
        {isPassword ? (
          <Pressable
            onPress={() => setIsPasswordVisible((previous) => !previous)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={
              isPasswordVisible ? 'Hide password' : 'Show password'
            }
            style={styles.visibilityButton}
          >
            {isPasswordVisible ? (
              <EyeOff color={colors.textSecondary} size={19} strokeWidth={2} />
            ) : (
              <Eye color={colors.textSecondary} size={19} strokeWidth={2} />
            )}
          </Pressable>
        ) : null}
      </View>

      {errorMessage ? (
        <Text style={styles.errorText}>{errorMessage}</Text>
      ) : null}
    </View>
  );
}
