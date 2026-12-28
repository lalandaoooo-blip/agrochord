import { useQuery } from '@tanstack/react-query';
import { Link, createFileRoute } from '@tanstack/react-router';
import { ArrowLeft, Check, Info, X } from 'lucide-react';
import { useState } from 'react';
import { AuthGateCard } from '~/components/shared/auth-gate-card';
import { AppShell } from '~/components/shell/app-shell';
import {
  agrochordWebApiClient,
  fetchWebAuthSession,
} from '~/services/api-client';
import { WEB_QUERY_KEYS } from '~/services/query-keys';
import { formatNairaWhole } from '~/utils/home-mappers';
import { mapSavedBankToUi } from '~/utils/web-mappers';

export const Route = createFileRoute('/wallet/withdraw')({
  component: WalletWithdrawPage,
});

function WalletWithdrawPage() {
  const [amountInput, setAmountInput] = useState('20000');
  const [accountNumberInput, setAccountNumberInput] = useState('');
  const [selectedBankId, setSelectedBankId] = useState<string | null>(null);
  const [showNoticeModal, setShowNoticeModal] = useState(false);

  const sessionQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.session,
    queryFn: fetchWebAuthSession,
    staleTime: 60_000,
  });
  const isSignedIn = Boolean(sessionQuery.data?.user?.id);

  const walletQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.wallet,
    queryFn: () => agrochordWebApiClient.getWalletSummary(),
    enabled: isSignedIn,
  });

  const banksQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.bankAccounts,
    queryFn: () => agrochordWebApiClient.getBankAccounts(),
    enabled: isSignedIn,
  });

  if (!sessionQuery.isLoading && !isSignedIn) {
    return (
      <AppShell pageTitle="Withdraw" session={sessionQuery.data}>
        <AuthGateCard
          title="Sign in to withdraw funds"
          description="Log in to request a payout to your Nigerian bank account."
          redirectPath="/wallet/withdraw"
        />
      </AppShell>
    );
  }

  const availableBalanceKobo = walletQuery.data?.availableBalanceKobo ?? 0;
  const savedBanks = (banksQuery.data ?? []).map(mapSavedBankToUi);
  const activeBank =
    savedBanks.find((bank) => bank.id === selectedBankId) ?? savedBanks[0];

  const digitsOnly = amountInput.replace(/[^0-9]/g, '');
  const amountKobo = (digitsOnly ? Number(digitsOnly) : 0) * 100;
  const exceedsBalance = amountKobo > availableBalanceKobo;
  const canContinue =
    amountKobo > 0 &&
    !exceedsBalance &&
    (Boolean(activeBank) || accountNumberInput.trim().length >= 10);

  return (
    <AppShell pageTitle="Withdraw" session={sessionQuery.data}>
      <div className="page-container narrow-container">
        <div className="back-link-row">
          <Link to="/wallet" className="back-link">
            <ArrowLeft size={16} />
            <span>Back to Wallet</span>
          </Link>
        </div>

        <div className="land-hero-card">
          <span className="market-cap-label">Available balance</span>
          <p className="wallet-balance-amount tabular-nums">
            {formatNairaWhole(availableBalanceKobo)}
          </p>
        </div>

        <div className="surface-card section-stack">
          <label htmlFor="withdraw-amount" className="card-title">
            Amount to withdraw
          </label>
          <div className="amount-input-box">
            <span className="amount-currency-prefix">₦</span>
            <input
              id="withdraw-amount"
              type="text"
              inputMode="numeric"
              value={amountInput}
              onChange={(changeEvent) => setAmountInput(changeEvent.target.value)}
              placeholder="20000"
              className="amount-input-field tabular-nums"
            />
          </div>
          {exceedsBalance ? (
            <p className="field-error-text">
              Amount exceeds your available balance (
              {formatNairaWhole(availableBalanceKobo)}).
            </p>
          ) : null}
        </div>

        <div className="surface-card section-stack">
          <h2 className="card-title">
            {savedBanks.length > 0 ? 'Bank account' : 'Account number'}
          </h2>
          {savedBanks.length > 0 ? (
            <div className="radio-card-stack">
              {savedBanks.map((bank) => {
                const isSelected = activeBank?.id === bank.id;
                return (
                  <button
                    key={bank.id}
                    type="button"
                    onClick={() => setSelectedBankId(bank.id)}
                    className={`radio-option-card ${isSelected ? 'radio-option-card-active' : ''}`}
                  >
                    <span
                      className="bank-short-badge"
                      style={{ backgroundColor: bank.accentColor }}
                    >
                      {bank.shortCode}
                    </span>
                    <div className="radio-option-copy">
                      <strong>{bank.bankName}</strong>
                      <span className="tabular-nums">
                        {bank.maskedAccountNumber} · {bank.accountHolderName}
                      </span>
                    </div>
                    {isSelected ? <Check size={17} /> : null}
                  </button>
                );
              })}
            </div>
          ) : (
            <>
              <input
                type="text"
                inputMode="numeric"
                maxLength={10}
                value={accountNumberInput}
                onChange={(changeEvent) =>
                  setAccountNumberInput(
                    changeEvent.target.value.replace(/\D/g, ''),
                  )
                }
                placeholder="Enter 10-digit account number"
                className="standalone-input tabular-nums"
              />
              <p className="small-muted-copy">
                Matching Nigerian banks will be looked up automatically via
                Paystack when live payouts are enabled.
              </p>
            </>
          )}
        </div>

        <div className="surface-card kv-list">
          <div className="kv-row">
            <span>Withdrawal amount</span>
            <strong className="tabular-nums">
              {formatNairaWhole(amountKobo)}
            </strong>
          </div>
          <div className="kv-row">
            <span>Withdrawal fee</span>
            <span className="muted-copy">To be confirmed</span>
          </div>
          <div className="kv-divider" />
          <div className="kv-row kv-total-row">
            <span>You&apos;ll receive</span>
            <strong className="tabular-nums">
              {formatNairaWhole(amountKobo)}
            </strong>
          </div>
        </div>

        <div className="grace-note-banner card-inline-header">
          <Info size={16} />
          <span>Final amount shown before confirmation if a fee applies.</span>
        </div>

        <button
          type="button"
          disabled={!canContinue}
          onClick={() => setShowNoticeModal(true)}
          className="primary-pill-btn full-width-btn"
        >
          Continue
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
              <h3 className="card-title">Paystack Transfers Coming Next</h3>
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
              Live Nigerian bank account verification and instant Paystack
              payout transfers will be enabled once payment integration is
              connected.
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
