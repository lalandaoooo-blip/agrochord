import { AGROCHORD_SPACING } from '@agrochord/design-tokens';
import { resetPasswordWithOtpInputSchema } from '@agrochord/validators';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Lock } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AuthPrimaryButton } from '@/components/auth/auth-primary-button';
import { AuthScreenShell } from '@/components/auth/auth-screen-shell';
import { AuthTextField } from '@/components/auth/auth-text-field';
import { PasswordStrengthChecklist } from '@/components/auth/password-strength-checklist';
import { useAppTheme } from '@/hooks/use-app-theme';
import {
  authClient,
  classifyRequestError,
  extractAuthErrorMessage,
} from '@/services/auth-client';

interface ResetPasswordErrors {
  password?: string;
  confirmPassword?: string;
}

const resetStyles = StyleSheet.create({
  fieldsGroup: {
    gap: AGROCHORD_SPACING.sm + 4,
  },
});

export default function ResetPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string; otp?: string }>();
  const { colors } = useAppTheme();

  const targetEmail = (typeof params.email === 'string' ? params.email : '')
    .trim()
    .toLowerCase();
  const verifiedOtp = (typeof params.otp === 'string' ? params.otp : '').trim();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<ResetPasswordErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleResetPassword = async () => {
    setServerError(null);

    if (!targetEmail || verifiedOtp.length !== 6) {
      setServerError(
        'Your reset session expired. Please request a new reset code.',
      );
      return;
    }

    const parsed = resetPasswordWithOtpInputSchema.safeParse({
      email: targetEmail,
      otp: verifiedOtp,
      password: newPassword,
    });

    const nextErrors: ResetPasswordErrors = {};
    if (!parsed.success) {
      const passwordIssue = parsed.error.issues.find(
        (issue) => issue.path[0] === 'password',
      );
      nextErrors.password =
        passwordIssue?.message ?? 'Password does not meet requirements.';
    }

    if (confirmPassword !== newPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    if (nextErrors.password || nextErrors.confirmPassword) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const response = await authClient.emailOtp.resetPassword({
        email: targetEmail,
        otp: verifiedOtp,
        password: newPassword,
      });

      if (response.error) {
        setServerError(
          extractAuthErrorMessage(
            response.error,
            'Could not reset your password. Your code may have expired.',
          ),
        );
        return;
      }

      router.replace({
        pathname: '/(auth)/sign-in',
        params: {
          passwordReset: 'true',
          email: targetEmail,
        },
      });
    } catch (error: unknown) {
      setServerError(
        classifyRequestError(
          error,
          'resetPassword',
          'Could not reset your password right now. Please try again.',
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthScreenShell
      headerTitle="Reset Password"
      title="Reset Password"
      subtitle="Enter your new password below"
      banner={serverError ? { tone: 'error', message: serverError } : null}
    >
      <View style={resetStyles.fieldsGroup}>
        <AuthTextField
          value={newPassword}
          onChangeText={(nextValue) => {
            setNewPassword(nextValue);
            if (fieldErrors.password) {
              setFieldErrors((previous) => ({
                ...previous,
                password: undefined,
              }));
            }
          }}
          placeholder="New Password"
          isPassword
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="next"
          leadingIcon={
            <Lock color={colors.textSecondary} size={19} strokeWidth={2} />
          }
          errorMessage={fieldErrors.password}
        />

        <AuthTextField
          value={confirmPassword}
          onChangeText={(nextValue) => {
            setConfirmPassword(nextValue);
            if (fieldErrors.confirmPassword) {
              setFieldErrors((previous) => ({
                ...previous,
                confirmPassword: undefined,
              }));
            }
          }}
          placeholder="Confirm Password"
          isPassword
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="done"
          onSubmitEditing={() => void handleResetPassword()}
          leadingIcon={
            <Lock color={colors.textSecondary} size={19} strokeWidth={2} />
          }
          errorMessage={fieldErrors.confirmPassword}
        />
      </View>

      <PasswordStrengthChecklist password={newPassword} />

      <AuthPrimaryButton
        label="Reset Password"
        onPress={() => void handleResetPassword()}
        isLoading={isSubmitting}
      />
    </AuthScreenShell>
  );
}
