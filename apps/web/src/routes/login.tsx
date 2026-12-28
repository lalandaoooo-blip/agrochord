import { loginInputSchema } from '@agrochord/validators';
import { useQueryClient } from '@tanstack/react-query';
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { AppShell } from '~/components/shell/app-shell';
import {
  extractWebAuthErrorMessage,
  isUnverifiedWebEmailError,
  webAuthClient,
} from '~/services/auth-client';
import { WEB_QUERY_KEYS, invalidateAllWebQueries } from '~/services/query-keys';

interface LoginSearch {
  redirect?: string;
  email?: string;
  passwordReset?: string;
}

export const Route = createFileRoute('/login')({
  validateSearch: (rawSearch: Record<string, unknown>): LoginSearch => ({
    redirect:
      typeof rawSearch.redirect === 'string' ? rawSearch.redirect : undefined,
    email: typeof rawSearch.email === 'string' ? rawSearch.email : undefined,
    passwordReset:
      typeof rawSearch.passwordReset === 'string'
        ? rawSearch.passwordReset
        : undefined,
  }),
  component: LoginPage,
});

interface LoginFieldErrors {
  email?: string;
  password?: string;
}

function LoginPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const search = Route.useSearch();

  const [email, setEmail] = useState(search.email ?? '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const safeRedirectPath =
    search.redirect && search.redirect.startsWith('/') ? search.redirect : '/';

  const handleSubmit = async (formEvent: FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault();
    setServerError(null);

    const parsed = loginInputSchema.safeParse({ email, password });
    if (!parsed.success) {
      const nextErrors: LoginFieldErrors = {};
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
    setIsSubmitting(true);

    try {
      const response = await webAuthClient.signIn.email({
        email: parsed.data.email,
        password: parsed.data.password,
      });

      if (response.error) {
        if (isUnverifiedWebEmailError(response.error)) {
          await webAuthClient.emailOtp
            .sendVerificationOtp({
              email: parsed.data.email,
              type: 'email-verification',
            })
            .catch(() => undefined);
          await navigate({
            to: '/verify-email',
            search: {
              email: parsed.data.email,
              redirect: safeRedirectPath,
            },
          });
          return;
        }

        setServerError(
          extractWebAuthErrorMessage(
            response.error,
            'Invalid email address or password.',
          ),
        );
        return;
      }

      if (response.data?.user && !response.data.user.emailVerified) {
        await navigate({
          to: '/verify-email',
          search: {
            email: response.data.user.email,
            redirect: safeRedirectPath,
          },
        });
        return;
      }

      await queryClient.invalidateQueries({ queryKey: WEB_QUERY_KEYS.session });
      await invalidateAllWebQueries(queryClient);
      window.location.assign(safeRedirectPath);
    } catch {
      setServerError('Unable to sign in right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppShell pageTitle="Log In">
      <div className="auth-page-wrap">
        <div className="auth-card">
          <div className="auth-card-header">
            <h2 className="auth-card-title">Welcome Back</h2>
            <p className="auth-card-subtitle">
              Sign in to your Agrochord account
            </p>
          </div>

          {serverError ? (
            <div className="status-banner status-banner-error">{serverError}</div>
          ) : search.passwordReset === 'true' ? (
            <div className="status-banner status-banner-success">
              Your password has been reset. Sign in with your new password.
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-field">
              <label htmlFor="login-email" className="form-label">
                Email Address
              </label>
              <div className="input-shell">
                <Mail size={17} className="input-leading-icon" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(changeEvent) => {
                    setEmail(changeEvent.target.value);
                    if (fieldErrors.email) {
                      setFieldErrors((previous) => ({
                        ...previous,
                        email: undefined,
                      }));
                    }
                  }}
                  placeholder="you@example.com"
                  className="text-input"
                />
              </div>
              {fieldErrors.email ? (
                <p className="field-error-text">{fieldErrors.email}</p>
              ) : null}
            </div>

            <div className="form-field">
              <label htmlFor="login-password" className="form-label">
                Password
              </label>
              <div className="input-shell">
                <Lock size={17} className="input-leading-icon" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(changeEvent) => {
                    setPassword(changeEvent.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((previous) => ({
                        ...previous,
                        password: undefined,
                      }));
                    }
                  }}
                  placeholder="Enter your password"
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

            <div className="auth-forgot-row">
              <Link
                to="/forgot-password"
                search={{ email: email.trim() || undefined }}
                className="text-link-bold"
              >
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="primary-pill-btn full-width-btn"
            >
              {isSubmitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <p className="auth-footer-copy">
            Don&apos;t have an account?{' '}
            <Link
              to="/signup"
              search={{ redirect: search.redirect }}
              className="text-link-bold"
            >
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </AppShell>
  );
}
