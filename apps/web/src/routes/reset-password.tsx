import { resetPasswordWithOtpInputSchema } from '@agrochord/validators';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { PasswordStrengthChecklist } from '~/components/shared/password-strength-checklist';
import { AppShell } from '~/components/shell/app-shell';
import {
  extractWebAuthErrorMessage,
  webAuthClient,
} from '~/services/auth-client';

interface ResetPasswordSearch {
  email?: string;
  otp?: string;
}

interface ResetFieldErrors {
  password?: string;
  confirmPassword?: string;
}

export const Route = createFileRoute('/reset-password')({
  validateSearch: (
    rawSearch: Record<string, unknown>,
  ): ResetPasswordSearch => ({
    email: typeof rawSearch.email === 'string' ? rawSearch.email : undefined,
    otp: typeof rawSearch.otp === 'string' ? rawSearch.otp : undefined,
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const targetEmail = (search.email ?? '').trim().toLowerCase();
  const verifiedOtp = (search.otp ?? '').trim();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<ResetFieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (formEvent: FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault();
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

    const nextErrors: ResetFieldErrors = {};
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
      const response = await webAuthClient.emailOtp.resetPassword({
        email: targetEmail,
        otp: verifiedOtp,
        password: newPassword,
      });
      if (response.error) {
        setServerError(
          extractWebAuthErrorMessage(
            response.error,
            'Could not reset your password. Your code may have expired.',
          ),
        );
        return;
      }
      await navigate({
        to: '/login',
        search: {
          passwordReset: 'true',
          email: targetEmail,
        },
      });
    } catch {
      setServerError('Could not reset your password right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppShell pageTitle="Reset Password">
      <div className="auth-page-wrap">
        <div className="auth-card">
          <div className="auth-card-header">
            <h2 className="auth-card-title">Reset Password</h2>
            <p className="auth-card-subtitle">Enter your new password below</p>
          </div>

          {serverError ? (
            <div className="status-banner status-banner-error">{serverError}</div>
          ) : null}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-field">
              <label htmlFor="reset-password" className="form-label">
                New Password
              </label>
              <div className="input-shell">
                <Lock size={17} className="input-leading-icon" />
                <input
                  id="reset-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(changeEvent) => {
                    setNewPassword(changeEvent.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((previous) => ({
                        ...previous,
                        password: undefined,
                      }));
                    }
                  }}
                  placeholder="Enter new password"
                  className="text-input"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  className="input-trailing-btn"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {fieldErrors.password ? (
                <p className="field-error-text">{fieldErrors.password}</p>
              ) : null}
            </div>

            <div className="form-field">
              <label htmlFor="reset-confirm-password" className="form-label">
                Confirm Password
              </label>
              <div className="input-shell">
                <Lock size={17} className="input-leading-icon" />
                <input
                  id="reset-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(changeEvent) => {
                    setConfirmPassword(changeEvent.target.value);
                    if (fieldErrors.confirmPassword) {
                      setFieldErrors((previous) => ({
                        ...previous,
                        confirmPassword: undefined,
                      }));
                    }
                  }}
                  placeholder="Re-enter new password"
                  className="text-input"
                />
              </div>
              {fieldErrors.confirmPassword ? (
                <p className="field-error-text">
                  {fieldErrors.confirmPassword}
                </p>
              ) : null}
            </div>

            <PasswordStrengthChecklist password={newPassword} />

            <button
              type="submit"
              disabled={isSubmitting}
              className="primary-pill-btn full-width-btn"
            >
              {isSubmitting ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
