import { Check, Circle } from 'lucide-react';

interface PasswordStrengthChecklistProps {
  password: string;
}

interface PasswordRule {
  readonly id: string;
  readonly label: string;
  readonly passed: boolean;
}

export function PasswordStrengthChecklist({
  password,
}: PasswordStrengthChecklistProps) {
  const rules: readonly PasswordRule[] = [
    {
      id: 'length',
      label: 'At least 8 characters',
      passed: password.length >= 8,
    },
    {
      id: 'uppercase',
      label: 'One uppercase letter',
      passed: /[A-Z]/.test(password),
    },
    {
      id: 'lowercase',
      label: 'One lowercase letter',
      passed: /[a-z]/.test(password),
    },
    {
      id: 'number',
      label: 'One number or symbol',
      passed: /[\d\W_]/.test(password),
    },
  ];

  return (
    <div className="password-checklist">
      {rules.map((rule) => (
        <div
          key={rule.id}
          className={`password-check-row ${rule.passed ? 'password-check-passed' : ''}`}
        >
          {rule.passed ? <Check size={14} strokeWidth={2.8} /> : <Circle size={12} />}
          <span>{rule.label}</span>
        </div>
      ))}
    </div>
  );
}
