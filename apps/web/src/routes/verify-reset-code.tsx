import { verifyEmailOtpInputSchema } from '@agrochord/validators';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { type FormEvent, useEffect, useState } from 'react';
import { OtpCodeInput } from '~/components/shared/otp-code-input';
import { AppShell } from '~/components/shell/app-shell';
import {
  extractWebAuthErrorMessage,
  webAuthClient,
} from '~/services/auth-client';

interface VerifyResetSearch {
  email?: string;
}

export const Route = createFileRoute('/verify-reset-code')({
  validateSearch: (rawSearch: Record<string, unknown>): VerifyResetSearch => ({
    email: typeof rawSearch.email === 'string' ? rawSearch.email : undefined,
  }),
  component: VerifyResetCodePage,
});

function VerifyResetCodePage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const targetEmail = (search.email ?? '').trim().toLowerCase();

  const [otpCode, setOtpCode] = useState('');
  const [otpError, setOtpError] = useState<string | undefined>(undefined);
  const [banner, setBanner] = useState<{
    tone: 'error' | 'success';
    message: string;
  } | null>(null);
  const [secondsRemaining, setSecondsRemaining] = useState(60);
  const [isChecking, setIsChecking] = useState(false);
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

  const handleSubmit = async (formEvent: FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault();
    setBanner(null);

    if (!targetEmail) {
      setBanner({
        tone: 'error',
        message: 'Email address is missing. Go back and enter your email.',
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
      const response = await webAuthClient.emailOtp.checkVerificationOtp({
        email: parsed.data.email,
        otp: parsed.data.otp,
        type: 'forget-password',
      });
      if (response.error) {
        setBanner({
          tone: 'error',
          message: extractWebAuthErrorMessage(
            response.error,
            'Invalid or expired reset code. Please check and try again.',
          ),
        });
        return;
      }
      await navigate({
        to: '/reset-password',
        search: {
          email: parsed.data.email,
          otp: parsed.data.otp,
        },
      });
    } catch {
      setBanner({
        tone: 'error',
        message: 'Could not verify your reset code right now.',
      });
    } finally {
      setIsChecking(false);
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
        type: 'forget-password',
      });
      if (response.error) {
        setBanner({
          tone: 'error',
          message: extractWebAuthErrorMessage(
            response.error,
            'Unable to resend reset code.',
          ),
        });
        return;
      }
      setSecondsRemaining(60);
      setBanner({
        tone: 'success',
        message: `A new 6-digit reset code was sent to ${targetEmail}.`,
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

  return (
    <AppShell pageTitle="Verify Reset Code">
      <div className="auth-page-wrap">
        <div className="auth-card">
          <div className="auth-card-header">
            <h2 className="auth-card-title">Verify Reset Code</h2>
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

          <form onSubmit={handleSubmit} className="auth-form">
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
              disabled={isChecking || otpCode.length < 6}
              className="primary-pill-btn full-width-btn"
            >
              {isChecking ? 'Checking...' : 'Verify Code'}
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
        </div>
      </div>
    </AppShell>
  );
}
