import {
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { Check } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

interface PasswordStrengthChecklistProps {
  password: string;
}

interface PasswordRule {
  key: string;
  label: string;
  isMet: (password: string) => boolean;
}

const PASSWORD_RULES: readonly PasswordRule[] = [
  {
    key: 'length',
    label: 'At least 8 characters',
    isMet: (password) => password.length >= 8,
  },
  {
    key: 'number',
    label: 'Include a number',
    isMet: (password) => /\d/.test(password),
  },
  {
    key: 'letter',
    label: 'Include a letter',
    isMet: (password) => /[A-Za-z]/.test(password),
  },
];

function createChecklistStyles(colors: AgrochordThemeColors) {
  return {
    container: {
      gap: AGROCHORD_SPACING.xs + 2,
      paddingHorizontal: 2,
    },
    row: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs + 2,
    },
    badge: {
      width: 20,
      height: 20,
      borderRadius: 10,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      borderWidth: 1.5,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    badgeMet: {
      backgroundColor: colors.success,
      borderColor: colors.success,
    },
    label: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      color: colors.textSecondary,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
    },
    labelMet: {
      color: colors.textPrimary,
    },
  };
}

export function PasswordStrengthChecklist({
  password,
}: PasswordStrengthChecklistProps) {
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createChecklistStyles);

  return (
    <View style={styles.container}>
      {PASSWORD_RULES.map((rule) => {
        const met = rule.isMet(password);
        return (
          <View key={rule.key} style={styles.row}>
            <View style={[styles.badge, met ? styles.badgeMet : null]}>
              <Check
                color={met ? '#FFFFFF' : colors.textMuted}
                size={12}
                strokeWidth={2.8}
              />
            </View>
            <Text style={[styles.label, met ? styles.labelMet : null]}>
              {rule.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
