import {
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { sendEmailOtpInputSchema } from '@agrochord/validators';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Mail } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { AuthPrimaryButton } from '@/components/auth/auth-primary-button';
import { AuthScreenShell } from '@/components/auth/auth-screen-shell';
import { AuthTextField } from '@/components/auth/auth-text-field';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import {
  authClient,
  classifyRequestError,
  extractAuthErrorMessage,
} from '@/services/auth-client';

function createForgotPasswordStyles(colors: AgrochordThemeColors) {
  return {
    backToLoginRow: {
      alignItems: 'center' as const,
      paddingTop: AGROCHORD_SPACING.xs,
    },
    backToLoginText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.primary,
    },
  };
}

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createForgotPasswordStyles);

  const [email, setEmail] = useState(
    typeof params.email === 'string' ? params.email : '',
  );
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSendResetCode = async () => {
    setServerError(null);

    const parsed = sendEmailOtpInputSchema.safeParse({
      email,
      type: 'forget-password',
    });

    if (!parsed.success) {
      setEmailError(
        parsed.error.issues[0]?.message ?? 'Enter a valid email address.',
      );
      return;
    }

    setEmailError(undefined);
    setIsSubmitting(true);

    try {
      const response = await authClient.emailOtp.sendVerificationOtp({
        email: parsed.data.email,
        type: 'forget-password',
      });

      if (response.error) {
        setServerError(
          extractAuthErrorMessage(
            response.error,
            'Could not send reset code. Please check your email and try again.',
          ),
        );
        return;
      }

      router.push({
        pathname: '/(auth)/verify-reset-code',
        params: { email: parsed.data.email },
      });
    } catch (error: unknown) {
      setServerError(
        classifyRequestError(
          error,
          'forgotPassword',
          'Could not send reset code right now. Please try again.',
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthScreenShell
      headerTitle="Forgot Password"
      title="Forgot Password?"
      subtitle="Enter your email address and we'll send you a 6-digit reset code."
      banner={serverError ? { tone: 'error', message: serverError } : null}
    >
      <AuthTextField
        value={email}
        onChangeText={(nextValue) => {
          setEmail(nextValue);
          if (emailError) {
            setEmailError(undefined);
          }
        }}
        placeholder="Email Address"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="done"
        onSubmitEditing={() => void handleSendResetCode()}
        leadingIcon={
          <Mail color={colors.textSecondary} size={19} strokeWidth={2} />
        }
        errorMessage={emailError}
      />

      <AuthPrimaryButton
        label="Send Reset Code"
        onPress={() => void handleSendResetCode()}
        isLoading={isSubmitting}
      />

      <View style={styles.backToLoginRow}>
        <Pressable
          onPress={() => router.replace('/(auth)/sign-in')}
          hitSlop={10}
          accessibilityRole="button"
        >
          <Text style={styles.backToLoginText}>Back to Login</Text>
        </Pressable>
      </View>
    </AuthScreenShell>
  );
}
