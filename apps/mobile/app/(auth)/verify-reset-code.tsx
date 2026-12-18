import {
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { verifyEmailOtpInputSchema } from '@agrochord/validators';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { AuthPrimaryButton } from '@/components/auth/auth-primary-button';
import { AuthScreenShell } from '@/components/auth/auth-screen-shell';
import { OtpCodeInput } from '@/components/auth/otp-code-input';
import { useThemedStyles } from '@/hooks/use-app-theme';
import { useResendCooldown } from '@/hooks/use-resend-cooldown';
import {
  authClient,
  classifyRequestError,
  extractAuthErrorMessage,
} from '@/services/auth-client';

function createVerifyResetCodeStyles(colors: AgrochordThemeColors) {
  return {
    emailHighlight: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
      marginTop: -AGROCHORD_SPACING.xs,
    },
    resendRow: {
      alignItems: 'center' as const,
      paddingTop: 4,
    },
    resendMutedText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      color: colors.textSecondary,
    },
    resendCountdownValue: {
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.primary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    resendActionText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.primary,
    },
  };
}

export default function VerifyResetCodeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();
  const styles = useThemedStyles(createVerifyResetCodeStyles);

  const targetEmail = (typeof params.email === 'string' ? params.email : '')
    .trim()
    .toLowerCase();

  const [otpCode, setOtpCode] = useState('');
  const [otpError, setOtpError] = useState<string | undefined>(undefined);
  const [banner, setBanner] = useState<{
    tone: 'error' | 'success';
    message: string;
  } | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const { canResend, formattedCountdown, restartCooldown } =
    useResendCooldown(60);

  const handleVerifyResetCode = async () => {
    setBanner(null);

    if (!targetEmail) {
      setBanner({
        tone: 'error',
        message: 'Email address is missing. Go back and enter your email again.',
      });
      return;
    }

    const parsed = verifyEmailOtpInputSchema.safeParse({
      email: targetEmail,
      otp: otpCode,
    });

    if (!parsed.success) {
      setOtpError(
        parsed.error.issues[0]?.message ?? 'Enter the 6-digit reset code.',
      );
      return;
    }

    setOtpError(undefined);
    setIsChecking(true);

    try {
      const response = await authClient.emailOtp.checkVerificationOtp({
        email: parsed.data.email,
        otp: parsed.data.otp,
        type: 'forget-password',
      });

      if (response.error) {
        setBanner({
          tone: 'error',
          message: extractAuthErrorMessage(
            response.error,
            'Invalid or expired reset code. Please check the code and try again.',
          ),
        });
        return;
      }

      router.push({
        pathname: '/(auth)/reset-password',
        params: {
          email: parsed.data.email,
          otp: parsed.data.otp,
        },
      });
    } catch (error: unknown) {
      setBanner({
        tone: 'error',
        message: classifyRequestError(
          error,
          'verifyResetCode',
          'Could not verify your reset code right now. Please try again.',
        ),
      });
    } finally {
      setIsChecking(false);
    }
  };

  const handleResendCode = async () => {
    if (!canResend || isResending || !targetEmail) {
      return;
    }

    setBanner(null);
    setIsResending(true);

    try {
      const response = await authClient.emailOtp.sendVerificationOtp({
        email: targetEmail,
        type: 'forget-password',
      });

      if (response.error) {
        setBanner({
          tone: 'error',
          message: extractAuthErrorMessage(
            response.error,
            'Unable to resend reset code.',
          ),
        });
        return;
      }

      restartCooldown(60);
      setBanner({
        tone: 'success',
        message: `A new 6-digit reset code was sent to ${targetEmail}.`,
      });
    } catch (error: unknown) {
      setBanner({
        tone: 'error',
        message: classifyRequestError(
          error,
          'resendResetCode',
          'Could not resend code. Please try again.',
        ),
      });
    } finally {
      setIsResending(false);
    }
  };

  return (
    <AuthScreenShell
      headerTitle="Verify Code"
      title="Verify Reset Code"
      subtitle="Enter the 6-digit code sent to your email address"
      banner={banner}
    >
      {targetEmail ? (
        <Text style={styles.emailHighlight}>{targetEmail}</Text>
      ) : null}

      <OtpCodeInput
        value={otpCode}
        onChangeValue={(nextValue) => {
          setOtpCode(nextValue);
          if (otpError) {
            setOtpError(undefined);
          }
        }}
        errorMessage={otpError}
      />

      <AuthPrimaryButton
        label="Verify Code"
        onPress={() => void handleVerifyResetCode()}
        isLoading={isChecking}
        disabled={otpCode.length < 6}
      />

      <View style={styles.resendRow}>
        {canResend ? (
          <Pressable
            onPress={() => void handleResendCode()}
            disabled={isResending}
            hitSlop={10}
            accessibilityRole="button"
          >
            <Text style={styles.resendActionText}>
              {isResending ? 'Sending new code...' : 'Resend code'}
            </Text>
          </Pressable>
        ) : (
          <Text style={styles.resendMutedText}>
            Resend code in{' '}
            <Text style={styles.resendCountdownValue}>
              {formattedCountdown}
            </Text>
          </Text>
        )}
      </View>
    </AuthScreenShell>
  );
}
