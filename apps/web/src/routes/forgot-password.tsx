import { sendEmailOtpInputSchema } from '@agrochord/validators';
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router';
import { Mail } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { AppShell } from '~/components/shell/app-shell';
import {
  extractWebAuthErrorMessage,
  webAuthClient,
} from '~/services/auth-client';

interface ForgotPasswordSearch {
  email?: string;
}

export const Route = createFileRoute('/forgot-password')({
  validateSearch: (
    rawSearch: Record<string, unknown>,
  ): ForgotPasswordSearch => ({
    email: typeof rawSearch.email === 'string' ? rawSearch.email : undefined,
  }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();

  const [email, setEmail] = useState(search.email ?? '');
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (formEvent: FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault();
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
      const response = await webAuthClient.emailOtp.sendVerificationOtp({
        email: parsed.data.email,
        type: 'forget-password',
      });
      if (response.error) {
        setServerError(
          extractWebAuthErrorMessage(
            response.error,
            'Could not send reset code. Please check your email and try again.',
          ),
        );
        return;
      }
      await navigate({
        to: '/verify-reset-code',
        search: { email: parsed.data.email },
      });
    } catch {
      setServerError('Could not send reset code right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppShell pageTitle="Forgot Password">
      <div className="auth-page-wrap">
        <div className="auth-card">
          <div className="auth-card-header">
            <h2 className="auth-card-title">Forgot Password?</h2>
            <p className="auth-card-subtitle">
              Enter your email address and we will send you a 6-digit reset
              code.
            </p>
          </div>

          {serverError ? (
            <div className="status-banner status-banner-error">{serverError}</div>
          ) : null}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-field">
              <label htmlFor="forgot-email" className="form-label">
                Email Address
              </label>
              <div className="input-shell">
                <Mail size={17} className="input-leading-icon" />
                <input
                  id="forgot-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(changeEvent) => {
                    setEmail(changeEvent.target.value);
                    if (emailError) {
                      setEmailError(undefined);
                    }
                  }}
                  placeholder="you@example.com"
                  className="text-input"
                />
              </div>
              {emailError ? (
                <p className="field-error-text">{emailError}</p>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="primary-pill-btn full-width-btn"
            >
              {isSubmitting ? 'Sending Code...' : 'Send Reset Code'}
            </button>
          </form>

          <p className="auth-footer-copy">
            <Link to="/login" className="text-link-bold">
              Back to Login
            </Link>
          </p>
        </div>
      </div>
    </AppShell>
  );
}
