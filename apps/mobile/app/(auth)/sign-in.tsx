import {
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { loginInputSchema } from '@agrochord/validators';
import { useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Lock, Mail } from 'lucide-react-native';
import { useState } from 'react';
import { Keyboard, Pressable, Text, View } from 'react-native';
import { AuthPrimaryButton } from '@/components/auth/auth-primary-button';
import { AuthScreenShell } from '@/components/auth/auth-screen-shell';
import { AuthSocialButtons } from '@/components/auth/auth-social-buttons';
import { AuthTextField } from '@/components/auth/auth-text-field';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import {
  AUTH_SESSION_QUERY_KEY,
  persistAuthSession,
} from '@/hooks/use-auth-session';
import {
  authClient,
  extractAuthErrorMessage,
  isRequestTimeoutError,
  isUnverifiedEmailError,
} from '@/services/auth-client';

const FALLBACK_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

interface SignInFieldErrors {
  email?: string;
  password?: string;
}

function createSignInStyles(colors: AgrochordThemeColors) {
  return {
    fieldsGroup: {
      gap: AGROCHORD_SPACING.sm + 4,
    },
    forgotRow: {
      alignItems: 'flex-end' as const,
      marginTop: -4,
    },
    forgotText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.primary,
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

export default function SignInScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const params = useLocalSearchParams<{
    passwordReset?: string;
    email?: string;
  }>();
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createSignInStyles);

  const [email, setEmail] = useState(
    typeof params.email === 'string' ? params.email : '',
  );
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<SignInFieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const showPasswordResetBanner =
    params.passwordReset === 'true' && !serverError;

  const handleSignIn = async () => {
    setServerError(null);

    const parsed = loginInputSchema.safeParse({ email, password });
    if (!parsed.success) {
      const nextErrors: SignInFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === 'email' && !nextErrors.email) {
          nextErrors.email = issue.message;
        } else if (key === 'password' && !nextErrors.password) {
          nextErrors.password = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    Keyboard.dismiss();
    setIsSubmitting(true);

    let didStartTransition = false;
    try {
      const response = await authClient.signIn.email({
        email: parsed.data.email,
        password: parsed.data.password,
      });

      if (response.error) {
        if (isUnverifiedEmailError(response.error)) {
          await authClient.emailOtp
            .sendVerificationOtp({
              email: parsed.data.email,
              type: 'email-verification',
            })
            .catch(() => undefined);

          didStartTransition = true;
          router.replace({
            pathname: '/(auth)/verify-email',
            params: { email: parsed.data.email },
          });
          return;
        }

        setServerError(
          extractAuthErrorMessage(
            response.error,
            'Invalid email address or password.',
          ),
        );
        return;
      }

      const signedInUser = response.data?.user;
      if (signedInUser && !signedInUser.emailVerified) {
        didStartTransition = true;
        router.replace({
          pathname: '/(auth)/verify-email',
          params: { email: signedInUser.email },
        });
        return;
      }

      if (signedInUser) {
        const sessionToken = response.data?.token ?? '';
        const persisted = await persistAuthSession(queryClient, {
          user: signedInUser,
          session: {
            id: sessionToken || `session-${signedInUser.id}`,
            token: sessionToken,
            userId: signedInUser.id,
            expiresAt: new Date(
              Date.now() + FALLBACK_SESSION_TTL_MS,
            ).toISOString(),
          },
        });
        if (persisted) {
          didStartTransition = true;
          void queryClient.invalidateQueries({
            queryKey: AUTH_SESSION_QUERY_KEY,
          });
          return;
        }
      }

      const refreshedSession = await authClient.getSession();
      if (refreshedSession.data?.user?.emailVerified) {
        const persisted = await persistAuthSession(
          queryClient,
          refreshedSession.data,
        );
        if (persisted) {
          didStartTransition = true;
          return;
        }
      }

      setServerError('Sign in succeeded, but your session could not be loaded. Try again.');
    } catch (error: unknown) {
      if (__DEV__) {
        console.warn('[SignIn] request failed:', error);
      }
      setServerError(
        isRequestTimeoutError(error)
          ? 'The request timed out. Please try again.'
          : 'Could not reach Agrochord servers. Check your connection and try again.',
      );
    } finally {
      if (!didStartTransition) {
        setIsSubmitting(false);
      }
    }
  };

  const activeBanner = serverError
    ? ({ tone: 'error', message: serverError } as const)
    : showPasswordResetBanner
      ? ({
          tone: 'success',
          message: 'Your password has been reset. Sign in with your new password.',
        } as const)
      : null;

  return (
    <AuthScreenShell
      headerTitle="Sign In"
      title="Welcome Back"
      subtitle="Sign in to your Agrochord account"
      banner={activeBanner}
      footer={
        <View style={styles.footerRow}>
          <Text style={styles.footerText}>Don&apos;t have an account?</Text>
          <Pressable
            onPress={() => router.replace('/(auth)/sign-up')}
            hitSlop={8}
            accessibilityRole="button"
          >
            <Text style={styles.footerLink}>Sign Up</Text>
          </Pressable>
        </View>
      }
    >
      <View style={styles.fieldsGroup}>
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
          autoComplete="password"
          textContentType="password"
          returnKeyType="done"
          onSubmitEditing={() => void handleSignIn()}
          leadingIcon={
            <Lock color={colors.textSecondary} size={19} strokeWidth={2} />
          }
          errorMessage={fieldErrors.password}
        />

        <View style={styles.forgotRow}>
          <Pressable
            onPress={() =>
              router.push({
                pathname: '/(auth)/forgot-password',
                params: email.trim().length > 0 ? { email: email.trim() } : {},
              })
            }
            hitSlop={8}
            accessibilityRole="button"
          >
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </Pressable>
        </View>
      </View>

      <AuthPrimaryButton
        label="Sign In"
        onPress={() => void handleSignIn()}
        isLoading={isSubmitting}
      />

      <AuthSocialButtons />
    </AuthScreenShell>
  );
}
