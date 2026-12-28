import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, createFileRoute } from '@tanstack/react-router';
import {
  Check,
  ChevronRight,
  Landmark,
  LogOut,
  MapPin,
  Package,
  Plus,
  ShieldCheck,
  Sprout,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { AuthGateCard } from '~/components/shared/auth-gate-card';
import { AppShell } from '~/components/shell/app-shell';
import {
  agrochordWebApiClient,
  fetchWebAuthSession,
} from '~/services/api-client';
import { webAuthClient } from '~/services/auth-client';
import { WEB_QUERY_KEYS, invalidateAllWebQueries } from '~/services/query-keys';
import { useWebShopStore } from '~/stores/use-web-shop-store';
import { mapSavedBankToUi } from '~/utils/web-mappers';

const BANK_OPTIONS = [
  { code: '044', name: 'Access Bank' },
  { code: '058', name: 'GTBank' },
  { code: '035', name: 'Wema Bank' },
] as const;

function extractInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return 'AG';
  }
  const first = parts[0]?.[0] ?? 'A';
  const second = parts[1]?.[0] ?? parts[0]?.[1] ?? 'G';
  return `${first}${second}`.toUpperCase();
}

export const Route = createFileRoute('/profile')({
  component: ProfilePage,
});

function ProfilePage() {
  const queryClient = useQueryClient();
  const deliveryAddress = useWebShopStore((state) => state.deliveryAddress);
  const setDeliveryAddress = useWebShopStore(
    (state) => state.setDeliveryAddress,
  );

  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [phoneDraft, setPhoneDraft] = useState('');
  const [profileError, setProfileError] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [addressOpen, setAddressOpen] = useState(false);
  const [streetDraft, setStreetDraft] = useState(deliveryAddress.street);
  const [regionDraft, setRegionDraft] = useState(deliveryAddress.region);

  const [addBankOpen, setAddBankOpen] = useState(false);
  const [selectedBankCode, setSelectedBankCode] = useState('044');
  const [accountNumberDraft, setAccountNumberDraft] = useState('');
  const [bankError, setBankError] = useState<string | null>(null);
  const [isAddingBank, setIsAddingBank] = useState(false);

  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const sessionQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.session,
    queryFn: fetchWebAuthSession,
    staleTime: 60_000,
  });
  const isSignedIn = Boolean(sessionQuery.data?.user?.id);

  const userQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.currentUser,
    queryFn: () => agrochordWebApiClient.getCurrentUser(),
    enabled: isSignedIn,
  });

  const banksQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.bankAccounts,
    queryFn: () => agrochordWebApiClient.getBankAccounts(),
    enabled: isSignedIn,
  });

  if (!sessionQuery.isLoading && !isSignedIn) {
    return (
      <AppShell pageTitle="Profile" session={sessionQuery.data}>
        <AuthGateCard
          title="Sign in to view your profile"
          description="Manage your personal details, delivery address, and saved bank accounts."
          redirectPath="/profile"
        />
      </AppShell>
    );
  }

  const displayName =
    userQuery.data?.name || sessionQuery.data?.user?.name || 'Investor';
  const displayEmail =
    userQuery.data?.email || sessionQuery.data?.user?.email || '';
  const displayPhone = userQuery.data?.phoneNumber ?? '';
  const savedBanks = (banksQuery.data ?? []).map(mapSavedBankToUi);

  const handleSaveProfile = async () => {
    if (!nameDraft.trim()) {
      setProfileError('Enter your full name.');
      return;
    }
    setProfileError(null);
    setIsSavingProfile(true);
    try {
      await agrochordWebApiClient.updateCurrentUser({
        fullName: nameDraft.trim(),
        phoneNumber: phoneDraft.trim() || null,
      });
      await invalidateAllWebQueries(queryClient);
      setEditProfileOpen(false);
    } catch (caughtError: unknown) {
      setProfileError(
        caughtError instanceof Error
          ? caughtError.message
          : 'Could not update profile.',
      );
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleAddBank = async () => {
    const cleaned = accountNumberDraft.replace(/\D/g, '');
    if (cleaned.length !== 10) {
      setBankError('Enter a valid 10-digit Nigerian NUBAN account number.');
      return;
    }
    setBankError(null);
    setIsAddingBank(true);
    try {
      await agrochordWebApiClient.createBankAccount({
        bankCode: selectedBankCode,
        accountNumber: cleaned,
        accountHolderName: displayName.toUpperCase(),
      });
      setAccountNumberDraft('');
      setAddBankOpen(false);
      await invalidateAllWebQueries(queryClient);
    } catch (caughtError: unknown) {
      setBankError(
        caughtError instanceof Error
          ? caughtError.message
          : 'Could not save bank account.',
      );
    } finally {
      setIsAddingBank(false);
    }
  };

  const handleDeleteBank = async (bankAccountId: string) => {
    await agrochordWebApiClient.deleteBankAccount(bankAccountId);
    await invalidateAllWebQueries(queryClient);
  };

  const handleSetDefaultBank = async (bankAccountId: string) => {
    await agrochordWebApiClient.setDefaultBankAccount(bankAccountId);
    await invalidateAllWebQueries(queryClient);
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await webAuthClient.signOut();
    } finally {
      queryClient.clear();
      setIsLoggingOut(false);
      setLogoutConfirmOpen(false);
      window.location.assign('/');
    }
  };

  return (
    <AppShell pageTitle="Profile" session={sessionQuery.data}>
      <div className="page-container narrow-container">
        <div className="profile-hero-card">
          <div className="profile-avatar-circle">
            <span>{extractInitials(displayName)}</span>
          </div>
          <h2 className="profile-hero-name">{displayName}</h2>
          <p className="small-light-copy">
            {displayPhone || displayEmail}
          </p>
          <span className="profile-role-pill">
            <ShieldCheck size={13} />
            <span>
              {userQuery.data?.kycStatus === 'VERIFIED'
                ? 'KYC Verified'
                : 'Investor Account'}
            </span>
          </span>
        </div>

        <div className="surface-card section-stack">
          <button
            type="button"
            onClick={() => {
              setNameDraft(displayName);
              setPhoneDraft(displayPhone);
              setProfileError(null);
              setEditProfileOpen(true);
            }}
            className="nav-list-row"
          >
            <span className="icon-tile-soft">
              <User size={18} />
            </span>
            <div className="notice-link-body">
              <strong>Edit Profile</strong>
              <span>Update your name and phone number</span>
            </div>
            <ChevronRight size={17} />
          </button>

          <button
            type="button"
            onClick={() => {
              setStreetDraft(deliveryAddress.street);
              setRegionDraft(deliveryAddress.region);
              setAddressOpen(true);
            }}
            className="nav-list-row"
          >
            <span className="icon-tile-soft">
              <MapPin size={18} />
            </span>
            <div className="notice-link-body">
              <strong>Delivery Address</strong>
              <span>
                {deliveryAddress.street}, {deliveryAddress.region}
              </span>
            </div>
            <ChevronRight size={17} />
          </button>

          <Link to="/shop/orders" className="nav-list-row">
            <span className="icon-tile-soft">
              <Package size={18} />
            </span>
            <div className="notice-link-body">
              <strong>Shop Orders</strong>
              <span>Track your Farm Shop deliveries</span>
            </div>
            <ChevronRight size={17} />
          </Link>

          <Link to="/returns" className="nav-list-row">
            <span className="icon-tile-soft">
              <Sprout size={18} />
            </span>
            <div className="notice-link-body">
              <strong>Yearly Returns</strong>
              <span>View recurring plantation payouts</span>
            </div>
            <ChevronRight size={17} />
          </Link>
        </div>

        <div className="surface-card section-stack">
          <div className="card-header-row">
            <div className="card-inline-header">
              <Landmark size={18} />
              <h3 className="card-title">Saved Bank Accounts</h3>
            </div>
            <button
              type="button"
              onClick={() => {
                setBankError(null);
                setAddBankOpen(true);
              }}
              className="secondary-pill-btn"
            >
              <Plus size={15} />
              <span>Add</span>
            </button>
          </div>

          {savedBanks.length === 0 ? (
            <p className="muted-copy">No saved bank accounts yet.</p>
          ) : (
            <div className="kv-list">
              {(banksQuery.data ?? []).map((bank) => (
                <div key={bank.id} className="bank-list-row">
                  <span
                    className="bank-short-badge"
                    style={{ backgroundColor: bank.accentColor }}
                  >
                    {bank.shortCode}
                  </span>
                  <div className="notice-link-body">
                    <strong>{bank.bankName}</strong>
                    <span className="small-muted-copy tabular-nums">
                      {bank.maskedAccountNumber} · {bank.accountHolderName}
                    </span>
                  </div>
                  {bank.isDefault ? (
                    <span className="holding-status-pill">
                      <Check size={12} /> Default
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleSetDefaultBank(bank.id)}
                      className="text-button-link"
                    >
                      Set default
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteBank(bank.id)}
                    className="icon-danger-btn"
                    aria-label="Remove bank account"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setLogoutConfirmOpen(true)}
          className="danger-outline-btn full-width-btn"
        >
          <LogOut size={17} />
          <span>Log Out</span>
        </button>
      </div>

      {editProfileOpen ? (
        <div
          className="web-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditProfileOpen(false)}
        >
          <div
            className="web-modal-card"
            onClick={(clickEvent) => clickEvent.stopPropagation()}
          >
            <div className="card-header-row">
              <h3 className="card-title">Edit Profile</h3>
              <button
                type="button"
                onClick={() => setEditProfileOpen(false)}
                className="modal-close-icon-btn"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <div className="form-field">
              <label htmlFor="prof-name" className="form-label">
                Full Name
              </label>
              <input
                id="prof-name"
                value={nameDraft}
                onChange={(changeEvent) =>
                  setNameDraft(changeEvent.target.value)
                }
                className="standalone-input"
              />
            </div>
            <div className="form-field">
              <label htmlFor="prof-phone" className="form-label">
                Phone Number
              </label>
              <input
                id="prof-phone"
                value={phoneDraft}
                onChange={(changeEvent) =>
                  setPhoneDraft(changeEvent.target.value)
                }
                placeholder="08030001122"
                className="standalone-input"
              />
            </div>
            {profileError ? (
              <p className="field-error-text">{profileError}</p>
            ) : null}
            <button
              type="button"
              disabled={isSavingProfile}
              onClick={handleSaveProfile}
              className="primary-pill-btn full-width-btn"
            >
              {isSavingProfile ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      ) : null}

      {addressOpen ? (
        <div
          className="web-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setAddressOpen(false)}
        >
          <div
            className="web-modal-card"
            onClick={(clickEvent) => clickEvent.stopPropagation()}
          >
            <div className="card-header-row">
              <h3 className="card-title">Delivery Address</h3>
              <button
                type="button"
                onClick={() => setAddressOpen(false)}
                className="modal-close-icon-btn"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <div className="form-field">
              <label htmlFor="prof-street" className="form-label">
                Street Address
              </label>
              <input
                id="prof-street"
                value={streetDraft}
                onChange={(changeEvent) =>
                  setStreetDraft(changeEvent.target.value)
                }
                className="standalone-input"
              />
            </div>
            <div className="form-field">
              <label htmlFor="prof-region" className="form-label">
                State & Country
              </label>
              <input
                id="prof-region"
                value={regionDraft}
                onChange={(changeEvent) =>
                  setRegionDraft(changeEvent.target.value)
                }
                className="standalone-input"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                if (streetDraft.trim() && regionDraft.trim()) {
                  setDeliveryAddress({
                    street: streetDraft.trim(),
                    region: regionDraft.trim(),
                  });
                  setAddressOpen(false);
                }
              }}
              className="primary-pill-btn full-width-btn"
            >
              Save Address
            </button>
          </div>
        </div>
      ) : null}

      {addBankOpen ? (
        <div
          className="web-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setAddBankOpen(false)}
        >
          <div
            className="web-modal-card"
            onClick={(clickEvent) => clickEvent.stopPropagation()}
          >
            <div className="card-header-row">
              <h3 className="card-title">Add Bank Account</h3>
              <button
                type="button"
                onClick={() => setAddBankOpen(false)}
                className="modal-close-icon-btn"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <div className="chip-strip">
              {BANK_OPTIONS.map((bank) => (
                <button
                  key={bank.code}
                  type="button"
                  onClick={() => setSelectedBankCode(bank.code)}
                  className={`filter-chip ${selectedBankCode === bank.code ? 'filter-chip-active' : ''}`}
                >
                  {bank.name}
                </button>
              ))}
            </div>
            <div className="form-field">
              <label htmlFor="bank-nuban" className="form-label">
                10-digit Account Number
              </label>
              <input
                id="bank-nuban"
                type="text"
                inputMode="numeric"
                maxLength={10}
                value={accountNumberDraft}
                onChange={(changeEvent) =>
                  setAccountNumberDraft(
                    changeEvent.target.value.replace(/\D/g, ''),
                  )
                }
                placeholder="0123456789"
                className="standalone-input tabular-nums"
              />
            </div>
            {bankError ? <p className="field-error-text">{bankError}</p> : null}
            <button
              type="button"
              disabled={isAddingBank}
              onClick={handleAddBank}
              className="primary-pill-btn full-width-btn"
            >
              {isAddingBank ? 'Saving...' : 'Save Bank Account'}
            </button>
          </div>
        </div>
      ) : null}

      {logoutConfirmOpen ? (
        <div
          className="web-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setLogoutConfirmOpen(false)}
        >
          <div
            className="web-modal-card"
            onClick={(clickEvent) => clickEvent.stopPropagation()}
          >
            <h3 className="card-title">Log out of Agrochord?</h3>
            <p className="muted-copy">
              You can sign back in anytime with your email and password.
            </p>
            <div className="two-col-grid">
              <button
                type="button"
                onClick={() => setLogoutConfirmOpen(false)}
                className="secondary-pill-btn full-width-btn"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isLoggingOut}
                onClick={handleLogout}
                className="danger-solid-btn full-width-btn"
              >
                {isLoggingOut ? 'Logging out...' : 'Log Out'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}
