import { useQueryClient } from '@tanstack/react-query';
import { Eye, EyeOff } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { AgrochordLogo } from '~/components/agrochord-logo';
import { ADMIN_QUERY_KEYS, type AdminSessionUser } from '~/services/api-client';
import { adminAuthClient } from '~/services/auth-client';

interface LoginPageProps {
  restrictedUser: AdminSessionUser | null;
  onSignOut: () => void;
}

export function LoginPage({ restrictedUser, onSignOut }: LoginPageProps) {
  const queryClient = useQueryClient();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const result = await adminAuthClient.signIn.email({
        email: email.trim().toLowerCase(),
        password,
      });
      if (result.error) {
        setErrorMessage(result.error.message ?? 'Invalid email or password.');
        return;
      }
      await queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.session });
    } catch (caughtError: unknown) {
      setErrorMessage(
        caughtError instanceof Error
          ? caughtError.message
          : 'Could not sign in. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (restrictedUser) {
    return (
      <div className="login-shell">
        <div className="login-card">
          <div className="brand-identity">
            <AgrochordLogo size={38} />
            <div>
              <p className="brand-title">Agrochord</p>
              <p className="brand-role">Access Restricted</p>
            </div>
          </div>
          <div className="error-banner">
            Signed in as <strong>{restrictedUser.email}</strong> (
            {restrictedUser.role}). Only Main Admin and Farm Ops accounts can
            access this dashboard.
          </div>
          <button
            type="button"
            className="btn-primary"
            style={{ width: '100%' }}
            onClick={onSignOut}
          >
            Sign Out &amp; Switch Account
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="login-shell">
      <form className="login-card" onSubmit={handleSubmit}>
        <div className="brand-identity">
          <AgrochordLogo size={38} />
          <div>
            <p className="brand-title" style={{ fontSize: 17 }}>
              Agrochord
            </p>
            <p className="brand-role">Admin and Ops Dashboard</p>
          </div>
        </div>

        <div>
          <h1 className="page-title" style={{ fontSize: 20 }}>
            Sign in to Operations
          </h1>
          <p className="page-subtitle">
            Manage assets, live prices, farm updates, orders, and payouts.
          </p>
        </div>

        {errorMessage ? <div className="error-banner">{errorMessage}</div> : null}

        <div className="form-field">
          <label className="form-label" htmlFor="admin-email">
            Email address
          </label>
          <input
            id="admin-email"
            type="email"
            required
            autoComplete="email"
            className="form-input"
            placeholder="admin@agrochord.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="admin-password">
            Password
          </label>
          <div style={{ position: 'relative' }}>
            <input
              id="admin-password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              className="form-input"
              placeholder="Enter your password"
              style={{ paddingRight: 42 }}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <button
              type="button"
              className="icon-btn"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword((prev) => !prev)}
              style={{
                position: 'absolute',
                right: 4,
                top: '50%',
                transform: 'translateY(-50%)',
                width: 32,
                height: 32,
              }}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="btn-primary"
          disabled={isSubmitting}
          style={{ width: '100%' }}
        >
          {isSubmitting ? 'Signing in...' : 'Sign In'}
        </button>
      </form>
    </div>
  );
}
