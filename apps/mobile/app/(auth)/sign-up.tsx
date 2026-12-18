import {
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { signUpInputSchema } from '@agrochord/validators';
import { useRouter } from 'expo-router';
import { Lock, Mail, User } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { AuthPrimaryButton } from '@/components/auth/auth-primary-button';
import { AuthScreenShell } from '@/components/auth/auth-screen-shell';
import { AuthSocialButtons } from '@/components/auth/auth-social-buttons';
import { AuthTextField } from '@/components/auth/auth-text-field';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import {
  authClient,
  classifyRequestError,
  extractAuthErrorMessage,
} from '@/services/auth-client';

interface SignUpFieldErrors {
  fullName?: string;
  email?: string;
  password?: string;
}

function splitFullName(fullName: string): {
  firstName: string;
  lastName: string;
} {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  return {
    firstName: parts[0] ?? '',
    lastName: parts.slice(1).join(' '),
  };
}

function createSignUpStyles(colors: AgrochordThemeColors) {
  return {
    fieldsGroup: {
      gap: AGROCHORD_SPACING.sm + 4,
    },
    termsText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 18,
      color: colors.textSecondary,
      textAlign: 'center' as const,
      paddingHorizontal: AGROCHORD_SPACING.xs,
    },
    termsHighlight: {
      color: colors.textPrimary,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
    },
    footerRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
    },
    footerText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      color: colors.textSecondary,
    },
    footerLink: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.primary,
    },
  };
}

export default function SignUpScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createSignUpStyles);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<SignUpFieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignUp = async () => {
    setServerError(null);

    const parsed = signUpInputSchema.safeParse({
      fullName,
      email,
      password,
    });

    if (!parsed.success) {
      const nextErrors: SignUpFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === 'fullName' && !nextErrors.fullName) {
          nextErrors.fullName = issue.message;
        } else if (key === 'email' && !nextErrors.email) {
          nextErrors.email = issue.message;
        } else if (key === 'password' && !nextErrors.password) {
          nextErrors.password = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const nameParts = splitFullName(parsed.data.fullName);
      const signUpPayload = {
        name: parsed.data.fullName,
        email: parsed.data.email,
        password: parsed.data.password,
        firstName: nameParts.firstName,
        lastName: nameParts.lastName,
      };

      const response = await authClient.signUp.email(
        signUpPayload as Parameters<typeof authClient.signUp.email>[0],
      );

      if (response.error) {
        setServerError(
          extractAuthErrorMessage(
            response.error,
            'Unable to create your account. Please try again.',
          ),
        );
        return;
      }

      router.replace({
        pathname: '/(auth)/verify-email',
        params: { email: parsed.data.email },
      });
    } catch (error: unknown) {
      setServerError(
        classifyRequestError(
          error,
          'signUp',
          'Unable to create your account right now. Please try again.',
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthScreenShell
      headerTitle="Sign Up"
      title="Create Account"
      subtitle="Join Agrochord today"
      banner={serverError ? { tone: 'error', message: serverError } : null}
      footer={
        <View style={styles.footerRow}>
          <Text style={styles.footerText}>Already have an account?</Text>
          <Pressable
            onPress={() => router.replace('/(auth)/sign-in')}
            hitSlop={8}
            accessibilityRole="button"
          >
            <Text style={styles.footerLink}>Log In</Text>
          </Pressable>
        </View>
      }
    >
      <View style={styles.fieldsGroup}>
        <AuthTextField
          value={fullName}
          onChangeText={(nextValue) => {
            setFullName(nextValue);
            if (fieldErrors.fullName) {
              setFieldErrors((previous) => ({
                ...previous,
                fullName: undefined,
              }));
            }
          }}
          placeholder="Full Name"
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
          returnKeyType="next"
          leadingIcon={
            <User color={colors.textSecondary} size={19} strokeWidth={2} />
          }
          errorMessage={fieldErrors.fullName}
        />

        <AuthTextField
          value={email}
          onChangeText={(nextValue) => {
            setEmail(nextValue);
            if (fieldErrors.email) {
              setFieldErrors((previous) => ({ ...previous, email: undefined }));
            }
          }}
          placeholder="Email Address"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
          leadingIcon={
            <Mail color={colors.textSecondary} size={19} strokeWidth={2} />
          }
          errorMessage={fieldErrors.email}
        />

        <AuthTextField
          value={password}
          onChangeText={(nextValue) => {
            setPassword(nextValue);
            if (fieldErrors.password) {
              setFieldErrors((previous) => ({
                ...previous,
                password: undefined,
              }));
            }
          }}
          placeholder="Password"
          isPassword
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="done"
          onSubmitEditing={() => void handleSignUp()}
          leadingIcon={
            <Lock color={colors.textSecondary} size={19} strokeWidth={2} />
          }
          errorMessage={fieldErrors.password}
        />
      </View>

      <AuthPrimaryButton
        label="Continue"
        onPress={() => void handleSignUp()}
        isLoading={isSubmitting}
      />

      <Text style={styles.termsText}>
        By continuing, you agree to our{' '}
        <Text style={styles.termsHighlight}>Terms</Text> &amp;{' '}
        <Text style={styles.termsHighlight}>Privacy Policy</Text>.
      </Text>

      <AuthSocialButtons />
    </AuthScreenShell>
  );
}
