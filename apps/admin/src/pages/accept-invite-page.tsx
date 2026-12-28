import { UserRole } from '@agrochord/types';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Eye, EyeOff } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { AgrochordLogo } from '~/components/agrochord-logo';
import { ADMIN_QUERY_KEYS, adminApiClient } from '~/services/api-client';
import { adminAuthClient } from '~/services/auth-client';
import { useAdminUiStore } from '~/stores/use-admin-ui-store';

interface AcceptInvitePageProps {
  token: string;
}

export function AcceptInvitePage({ token }: AcceptInvitePageProps) {
  const queryClient = useQueryClient();
  const setActiveSection = useAdminUiStore((state) => state.setActiveSection);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const verifyQuery = useQuery({
    queryKey: ['admin', 'verify-invite', token],
    queryFn: () => adminApiClient.verifyStaffInvite(token),
    retry: false,
    enabled: token.length > 0,
  });

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);

    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const accepted = await adminApiClient.acceptStaffInvite({
        token,
        password,
        ...(phoneNumber.trim() ? { phoneNumber: phoneNumber.trim() } : {}),
      });
      await adminAuthClient.signIn.email({
        email: accepted.email,
        password,
      });
      await queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.session });
      setActiveSection('overview');
    } catch (caughtError: unknown) {
      setErrorMessage(
        caughtError instanceof Error
          ? caughtError.message
          : 'Could not accept invitation. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (verifyQuery.isLoading) {
    return (
      <div className="login-shell">
        <div className="login-card">
          <div className="brand-identity">
            <AgrochordLogo size={38} />
            <div>
              <p className="brand-title">Agrochord</p>
              <p className="brand-role">Admin and Ops Dashboard</p>
            </div>
          </div>
          <p className="page-subtitle">Verifying your invitation link...</p>
        </div>
      </div>
    );
  }

  if (verifyQuery.isError || !verifyQuery.data?.valid) {
    const message =
      verifyQuery.error instanceof Error
        ? verifyQuery.error.message
        : 'This invitation link is invalid or has expired.';
    return (
      <div className="login-shell">
        <div className="login-card">
          <div className="brand-identity">
            <AgrochordLogo size={38} />
            <div>
              <p className="brand-title">Agrochord</p>
              <p className="brand-role">Admin and Ops Dashboard</p>
            </div>
          </div>
          <div className="error-banner">{message}</div>
          <button
            type="button"
            className="btn-primary"
            style={{ width: '100%' }}
            onClick={() => {
              window.location.hash = '#/overview';
            }}
          >
            Go to Sign In
          </button>
        </div>
      </div>
    );
  }

  const invite = verifyQuery.data;
  const roleLabel = invite.role === UserRole.ADMIN ? 'Main Admin' : 'Farm Ops';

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
            Welcome, {invite.name}
          </h1>
          <p className="page-subtitle">
            You were invited as <strong>{roleLabel}</strong> ({invite.email}).
            Create your password to finish setting up your account.
          </p>
        </div>

        {errorMessage ? <div className="error-banner">{errorMessage}</div> : null}

        <div className="form-field">
          <label className="form-label" htmlFor="invite-password">
            Create password
          </label>
          <div style={{ position: 'relative' }}>
            <input
              id="invite-password"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={8}
              className="form-input"
              placeholder="At least 8 characters"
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

        <div className="form-field">
          <label className="form-label" htmlFor="invite-confirm-password">
            Confirm password
          </label>
          <input
            id="invite-confirm-password"
            type={showPassword ? 'text' : 'password'}
            required
            minLength={8}
            className="form-input"
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
          />
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="invite-phone">
            Phone number (optional)
          </label>
          <input
            id="invite-phone"
            type="tel"
            className="form-input"
            placeholder="+234 800 000 0000"
            value={phoneNumber}
            onChange={(event) => setPhoneNumber(event.target.value)}
          />
        </div>

        <button
          type="submit"
          className="btn-primary"
          disabled={isSubmitting}
          style={{ width: '100%' }}
        >
          {isSubmitting ? 'Activating account...' : 'Accept Invite & Sign In'}
        </button>
      </form>
    </div>
  );
}
