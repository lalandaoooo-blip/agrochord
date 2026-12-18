import {
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { verifyEmailOtpInputSchema } from '@agrochord/validators';
import { useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Keyboard, Pressable, Text, View } from 'react-native';
import { AuthPrimaryButton } from '@/components/auth/auth-primary-button';
import { AuthScreenShell } from '@/components/auth/auth-screen-shell';
import { OtpCodeInput } from '@/components/auth/otp-code-input';
import { useThemedStyles } from '@/hooks/use-app-theme';
import {
  AUTH_SESSION_QUERY_KEY,
  clearAuthSession,
  persistAuthSession,
  useAuthSession,
} from '@/hooks/use-auth-session';
import { useResendCooldown } from '@/hooks/use-resend-cooldown';
import {
  authClient,
  classifyRequestError,
  extractAuthErrorMessage,
} from '@/services/auth-client';

const FALLBACK_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function createVerifyEmailStyles(colors: AgrochordThemeColors) {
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
    escapeButton: {
      paddingVertical: AGROCHORD_SPACING.xs,
    },
    escapeText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textSecondary,
    },
  };
}

export default function VerifyEmailScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const params = useLocalSearchParams<{ email?: string }>();
  const styles = useThemedStyles(createVerifyEmailStyles);
  const { data: sessionData } = useAuthSession();

  const targetEmail = (
    typeof params.email === 'string' && params.email.trim().length > 0
      ? params.email
      : (sessionData?.user?.email ?? '')
  )
    .trim()
    .toLowerCase();

  const [otpCode, setOtpCode] = useState('');
  const [otpError, setOtpError] = useState<string | undefined>(undefined);
  const [banner, setBanner] = useState<{
    tone: 'error' | 'success';
    message: string;
  } | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const { canResend, formattedCountdown, restartCooldown } =
    useResendCooldown(60);

  const handleVerify = async () => {
    setBanner(null);

    if (!targetEmail) {
      setBanner({
        tone: 'error',
        message: 'Email address is missing. Please sign in or sign up again.',
      });
      return;
    }

    const parsed = verifyEmailOtpInputSchema.safeParse({
      email: targetEmail,
      otp: otpCode,
    });

    if (!parsed.success) {
      setOtpError(
        parsed.error.issues[0]?.message ??
          'Enter the 6-digit verification code.',
      );
      return;
    }

    setOtpError(undefined);
    Keyboard.dismiss();
    setIsVerifying(true);

    let didStartTransition = false;
    try {
      let response: Awaited<
        ReturnType<typeof authClient.emailOtp.verifyEmail>
      >;
      try {
        response = await authClient.emailOtp.verifyEmail({
          email: parsed.data.email,
          otp: parsed.data.otp,
        });
      } catch (error: unknown) {
        setBanner({
          tone: 'error',
          message: classifyRequestError(
            error,
            'verifyEmail',
            'Could not verify your code right now. Please try again.',
          ),
        });
        return;
      }

      if (response.error) {
        setBanner({
          tone: 'error',
          message: extractAuthErrorMessage(
            response.error,
            'Invalid or expired verification code.',
          ),
        });
        return;
      }

      const verifiedUser = response.data?.user;
      const sessionToken =
        typeof response.data?.token === 'string' ? response.data.token : '';

      if (verifiedUser && sessionToken.length > 0) {
        const persisted = await persistAuthSession(queryClient, {
          user: {
            ...verifiedUser,
            emailVerified: true,
          },
          session: {
            id: sessionToken,
            token: sessionToken,
            userId: verifiedUser.id,
            expiresAt: new Date(
              Date.now() + FALLBACK_SESSION_TTL_MS,
            ).toISOString(),
          },
        }).catch((error: unknown) => {
          if (__DEV__) {
            console.warn('[Agrochord Network] persistVerifiedSession:', error);
          }
          return null;
        });

        if (persisted) {
          didStartTransition = true;
          void queryClient.invalidateQueries({
            queryKey: AUTH_SESSION_QUERY_KEY,
          });
          return;
        }
      }

      didStartTransition = true;
      router.replace({
        pathname: '/(auth)/sign-in',
        params: { email: parsed.data.email },
      });
    } finally {
      if (!didStartTransition) {
        setIsVerifying(false);
      }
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
        type: 'email-verification',
      });

      if (response.error) {
        setBanner({
          tone: 'error',
          message: extractAuthErrorMessage(
            response.error,
            'Unable to resend verification code.',
          ),
        });
        return;
      }

      restartCooldown(60);
      setBanner({
        tone: 'success',
        message: `A fresh 6-digit code was sent to ${targetEmail}.`,
      });
    } catch (error: unknown) {
      setBanner({
        tone: 'error',
        message: classifyRequestError(
          error,
          'resendVerificationOtp',
          'Could not resend code. Please try again.',
        ),
      });
    } finally {
      setIsResending(false);
    }
  };

  const handleUseDifferentEmail = async () => {
    if (isSigningOut) {
      return;
    }

    setIsSigningOut(true);
    try {
      await authClient.signOut().catch(() => undefined);
      queryClient.clear();
      await clearAuthSession(queryClient);
      router.replace('/(auth)/welcome');
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <AuthScreenShell
      headerTitle="Verify Email"
      title="Verify Your Account"
      subtitle="Enter the 6-digit code sent to your email address"
      onPressBack={() => void handleUseDifferentEmail()}
      banner={banner}
      footer={
        <Pressable
          onPress={() => void handleUseDifferentEmail()}
          disabled={isSigningOut}
          hitSlop={10}
          accessibilityRole="button"
          style={styles.escapeButton}
        >
          <Text style={styles.escapeText}>
            {isSigningOut
              ? 'Signing out...'
              : 'Use a different email / Sign out'}
          </Text>
        </Pressable>
      }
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
        label="Verify"
        onPress={() => void handleVerify()}
        isLoading={isVerifying}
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
