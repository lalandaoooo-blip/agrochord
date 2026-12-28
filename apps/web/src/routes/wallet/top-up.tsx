import type { WalletTopUpMethod } from '@agrochord/types';
import { Link, createFileRoute } from '@tanstack/react-router';
import { ArrowLeft, CreditCard, Info, Landmark, Smartphone, X } from 'lucide-react';
import { useState } from 'react';
import { AppShell } from '~/components/shell/app-shell';
import { formatNairaWhole } from '~/utils/home-mappers';

const QUICK_AMOUNTS = [5_000, 10_000, 25_000, 50_000] as const;

export const Route = createFileRoute('/wallet/top-up')({
  component: WalletTopUpPage,
});

function WalletTopUpPage() {
  const [amountInput, setAmountInput] = useState('10000');
  const [selectedMethod, setSelectedMethod] =
    useState<WalletTopUpMethod>('bank_transfer');
  const [showNoticeModal, setShowNoticeModal] = useState(false);

  const digitsOnly = amountInput.replace(/[^0-9]/g, '');
  const amountNaira = digitsOnly ? Number(digitsOnly) : 0;
  const amountKobo = amountNaira * 100;

  return (
    <AppShell pageTitle="Top up">
      <div className="page-container narrow-container">
        <div className="back-link-row">
          <Link to="/wallet" className="back-link">
            <ArrowLeft size={16} />
            <span>Back to Wallet</span>
          </Link>
        </div>

        <div className="surface-card section-stack">
          <label htmlFor="topup-amount" className="card-title">
            Amount to add
          </label>
          <div className="amount-input-box">
            <span className="amount-currency-prefix">₦</span>
            <input
              id="topup-amount"
              type="text"
              inputMode="numeric"
              value={amountInput}
              onChange={(changeEvent) => setAmountInput(changeEvent.target.value)}
              placeholder="10000"
              className="amount-input-field tabular-nums"
            />
          </div>
          <div className="chip-strip">
            {QUICK_AMOUNTS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAmountInput(String(preset))}
                className={`filter-chip tabular-nums ${amountNaira === preset ? 'filter-chip-active' : ''}`}
              >
                {formatNairaWhole(preset * 100)}
              </button>
            ))}
          </div>
        </div>

        <div className="radio-card-stack">
          <button
            type="button"
            onClick={() => setSelectedMethod('bank_transfer')}
            className={`radio-option-card ${selectedMethod === 'bank_transfer' ? 'radio-option-card-active' : ''}`}
          >
            <Landmark size={19} />
            <div className="radio-option-copy">
              <strong>Bank transfer</strong>
              <span>Transfer to your unique Agrochord account</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSelectedMethod('debit_card')}
            className={`radio-option-card ${selectedMethod === 'debit_card' ? 'radio-option-card-active' : ''}`}
          >
            <CreditCard size={19} />
            <div className="radio-option-copy">
              <strong>Debit card</strong>
              <span>Pay securely with Mastercard, Visa, or Verve</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSelectedMethod('ussd')}
            className={`radio-option-card ${selectedMethod === 'ussd' ? 'radio-option-card-active' : ''}`}
          >
            <Smartphone size={19} />
            <div className="radio-option-copy">
              <strong>USSD</strong>
              <span>Complete payment with your bank</span>
            </div>
          </button>
        </div>

        <div className="grace-note-banner card-inline-header">
          <Info size={17} />
          <span>
            Live Paystack funding (card, transfer, and USSD) will connect here.
            Every test account starts with ₦1,000,000 automatically.
          </span>
        </div>

        <button
          type="button"
          disabled={amountKobo <= 0}
          onClick={() => setShowNoticeModal(true)}
          className="primary-pill-btn full-width-btn"
        >
          Continue · {formatNairaWhole(amountKobo)}
        </button>
      </div>

      {showNoticeModal ? (
        <div
          className="web-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowNoticeModal(false)}
        >
          <div
            className="web-modal-card"
            onClick={(clickEvent) => clickEvent.stopPropagation()}
          >
            <div className="card-header-row">
              <h3 className="card-title">Paystack Funding Coming Next</h3>
              <button
                type="button"
                onClick={() => setShowNoticeModal(false)}
                className="modal-close-icon-btn"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <p className="muted-copy">
              Live card, bank transfer, and USSD wallet funding will be enabled
              once Paystack is connected. Every test account starts with
              ₦1,000,000 automatically.
            </p>
            <button
              type="button"
              onClick={() => setShowNoticeModal(false)}
              className="primary-pill-btn full-width-btn"
            >
              Got it
            </button>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}
