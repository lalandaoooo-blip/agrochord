import { signUpInputSchema } from '@agrochord/validators';
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router';
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { AppShell } from '~/components/shell/app-shell';
import {
  extractWebAuthErrorMessage,
  webAuthClient,
} from '~/services/auth-client';

interface SignUpSearch {
  redirect?: string;
}

export const Route = createFileRoute('/signup')({
  validateSearch: (rawSearch: Record<string, unknown>): SignUpSearch => ({
    redirect:
      typeof rawSearch.redirect === 'string' ? rawSearch.redirect : undefined,
  }),
  component: SignUpPage,
});

interface SignUpFieldErrors {
  fullName?: string;
  email?: string;
  password?: string;
}

function splitFullName(fullName: string): {
  firstName: string;
  lastName: string;
} {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  return {
    firstName: parts[0] ?? '',
    lastName: parts.slice(1).join(' '),
  };
}

function SignUpPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<SignUpFieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (formEvent: FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault();
    setServerError(null);

    const parsed = signUpInputSchema.safeParse({ fullName, email, password });
    if (!parsed.success) {
      const nextErrors: SignUpFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === 'fullName' && !nextErrors.fullName) {
          nextErrors.fullName = issue.message;
        } else if (key === 'email' && !nextErrors.email) {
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
      const nameParts = splitFullName(parsed.data.fullName);
      const signUpPayload = {
        name: parsed.data.fullName,
        email: parsed.data.email,
        password: parsed.data.password,
        firstName: nameParts.firstName,
        lastName: nameParts.lastName,
      };
      const response = await webAuthClient.signUp.email(
        signUpPayload as Parameters<typeof webAuthClient.signUp.email>[0],
      );

      if (response.error) {
        setServerError(
          extractWebAuthErrorMessage(
            response.error,
            'Unable to create your account. Please try again.',
          ),
        );
        return;
      }

      await navigate({
        to: '/verify-email',
        search: {
          email: parsed.data.email,
          redirect: search.redirect,
        },
      });
    } catch {
      setServerError(
        'Unable to create your account right now. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppShell pageTitle="Create Account">
      <div className="auth-page-wrap">
        <div className="auth-card">
          <div className="auth-card-header">
            <h2 className="auth-card-title">Create Account</h2>
            <p className="auth-card-subtitle">Join Agrochord today</p>
          </div>

          {serverError ? (
            <div className="status-banner status-banner-error">{serverError}</div>
          ) : null}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-field">
              <label htmlFor="signup-name" className="form-label">
                Full Name
              </label>
              <div className="input-shell">
                <User size={17} className="input-leading-icon" />
                <input
                  id="signup-name"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(changeEvent) => {
                    setFullName(changeEvent.target.value);
                    if (fieldErrors.fullName) {
                      setFieldErrors((previous) => ({
                        ...previous,
                        fullName: undefined,
                      }));
                    }
                  }}
                  placeholder="Enter your full name"
                  className="text-input"
                />
              </div>
              {fieldErrors.fullName ? (
                <p className="field-error-text">{fieldErrors.fullName}</p>
              ) : null}
            </div>

            <div className="form-field">
              <label htmlFor="signup-email" className="form-label">
                Email Address
              </label>
              <div className="input-shell">
                <Mail size={17} className="input-leading-icon" />
                <input
                  id="signup-email"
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
              <label htmlFor="signup-password" className="form-label">
                Password
              </label>
              <div className="input-shell">
                <Lock size={17} className="input-leading-icon" />
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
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
                  placeholder="Create a strong password"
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

            <button
              type="submit"
              disabled={isSubmitting}
              className="primary-pill-btn full-width-btn"
            >
              {isSubmitting ? 'Creating Account...' : 'Continue'}
            </button>

            <p className="auth-terms-note">
              By continuing, you agree to our Terms and Privacy Policy.
            </p>
          </form>

          <p className="auth-footer-copy">
            Already have an account?{' '}
            <Link
              to="/login"
              search={{ redirect: search.redirect }}
              className="text-link-bold"
            >
              Log In
            </Link>
          </p>
        </div>
      </div>
    </AppShell>
  );
}
