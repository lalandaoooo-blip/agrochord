import { Link } from '@tanstack/react-router';
import { ArrowRight, Lock } from 'lucide-react';

interface AuthGateCardProps {
  title: string;
  description: string;
  redirectPath: string;
}

export function AuthGateCard({
  title,
  description,
  redirectPath,
}: AuthGateCardProps) {
  return (
    <div className="page-container">
      <div className="auth-gate-card">
        <div className="auth-gate-icon">
          <Lock size={22} />
        </div>
        <h2 className="auth-gate-title">{title}</h2>
        <p className="auth-gate-copy">{description}</p>
        <div className="auth-gate-actions">
          <Link
            to="/login"
            search={{ redirect: redirectPath }}
            className="primary-pill-btn"
          >
            <span>Log In</span>
            <ArrowRight size={15} strokeWidth={2.4} />
          </Link>
          <Link
            to="/signup"
            search={{ redirect: redirectPath }}
            className="secondary-pill-btn"
          >
            <span>Create Account</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
