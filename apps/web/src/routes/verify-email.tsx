import { verifyEmailOtpInputSchema } from '@agrochord/validators';
import { useQueryClient } from '@tanstack/react-query';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { type FormEvent, useEffect, useState } from 'react';
import { OtpCodeInput } from '~/components/shared/otp-code-input';
import { AppShell } from '~/components/shell/app-shell';
import {
  extractWebAuthErrorMessage,
  webAuthClient,
} from '~/services/auth-client';
import { invalidateAllWebQueries } from '~/services/query-keys';

interface VerifyEmailSearch {
  email?: string;
  redirect?: string;
}

export const Route = createFileRoute('/verify-email')({
  validateSearch: (rawSearch: Record<string, unknown>): VerifyEmailSearch => ({
    email: typeof rawSearch.email === 'string' ? rawSearch.email : undefined,
    redirect:
      typeof rawSearch.redirect === 'string' ? rawSearch.redirect : undefined,
  }),
  component: VerifyEmailPage,
});

function VerifyEmailPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const search = Route.useSearch();

  const targetEmail = (search.email ?? '').trim().toLowerCase();
  const safeRedirectPath =
    search.redirect && search.redirect.startsWith('/') ? search.redirect : '/';

  const [otpCode, setOtpCode] = useState('');
  const [otpError, setOtpError] = useState<string | undefined>(undefined);
  const [banner, setBanner] = useState<{
    tone: 'error' | 'success';
    message: string;
  } | null>(null);
  const [secondsRemaining, setSecondsRemaining] = useState(60);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    if (secondsRemaining <= 0) {
      return;
    }
    const timerId = window.setTimeout(() => {
      setSecondsRemaining((previous) => Math.max(0, previous - 1));
    }, 1000);
    return () => window.clearTimeout(timerId);
  }, [secondsRemaining]);

  const handleVerify = async (formEvent: FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault();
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
    setIsVerifying(true);
    try {
      const response = await webAuthClient.emailOtp.verifyEmail({
        email: parsed.data.email,
        otp: parsed.data.otp,
      });

      if (response.error) {
        setBanner({
          tone: 'error',
          message: extractWebAuthErrorMessage(
            response.error,
            'Invalid or expired verification code.',
          ),
        });
        return;
      }

      await invalidateAllWebQueries(queryClient);
      window.location.assign(safeRedirectPath);
    } catch {
      setBanner({
        tone: 'error',
        message: 'Could not verify your code right now. Please try again.',
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    if (secondsRemaining > 0 || isResending || !targetEmail) {
      return;
    }
    setBanner(null);
    setIsResending(true);
    try {
      const response = await webAuthClient.emailOtp.sendVerificationOtp({
        email: targetEmail,
        type: 'email-verification',
      });
      if (response.error) {
        setBanner({
          tone: 'error',
          message: extractWebAuthErrorMessage(
            response.error,
            'Unable to resend verification code.',
          ),
        });
        return;
      }
      setSecondsRemaining(60);
      setBanner({
        tone: 'success',
        message: `A fresh 6-digit code was sent to ${targetEmail}.`,
      });
    } catch {
      setBanner({
        tone: 'error',
        message: 'Could not resend code. Please try again.',
      });
    } finally {
      setIsResending(false);
    }
  };

  const handleUseDifferentEmail = async () => {
    await webAuthClient.signOut().catch(() => undefined);
    queryClient.clear();
    await navigate({ to: '/login', search: { redirect: search.redirect } });
  };

  return (
    <AppShell pageTitle="Verify Email">
      <div className="auth-page-wrap">
        <div className="auth-card">
          <div className="auth-card-header">
            <h2 className="auth-card-title">Verify Your Account</h2>
            <p className="auth-card-subtitle">
              Enter the 6-digit code sent to your email address
            </p>
            {targetEmail ? (
              <p className="auth-email-highlight">{targetEmail}</p>
            ) : null}
          </div>

          {banner ? (
            <div
              className={`status-banner ${banner.tone === 'error' ? 'status-banner-error' : 'status-banner-success'}`}
            >
              {banner.message}
            </div>
          ) : null}

          <form onSubmit={handleVerify} className="auth-form">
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

            <button
              type="submit"
              disabled={isVerifying || otpCode.length < 6}
              className="primary-pill-btn full-width-btn"
            >
              {isVerifying ? 'Verifying...' : 'Verify'}
            </button>
          </form>

          <div className="auth-resend-row">
            {secondsRemaining <= 0 ? (
              <button
                type="button"
                onClick={handleResend}
                disabled={isResending}
                className="text-button-link"
              >
                {isResending ? 'Sending new code...' : 'Resend code'}
              </button>
            ) : (
              <span className="muted-copy tabular-nums">
                Resend code in 0:{String(secondsRemaining).padStart(2, '0')}
              </span>
            )}
          </div>

          <div className="auth-resend-row">
            <button
              type="button"
              onClick={handleUseDifferentEmail}
              className="text-button-muted"
            >
              Use a different email / Sign out
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
