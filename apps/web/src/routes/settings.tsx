import { deleteAccountInputSchema } from '@agrochord/validators';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, createFileRoute } from '@tanstack/react-router';
import {
  Bell,
  Headphones,
  Lock,
  Moon,
  ShoppingBag,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { AppShell } from '~/components/shell/app-shell';
import {
  agrochordWebApiClient,
  fetchWebAuthSession,
} from '~/services/api-client';
import { webAuthClient } from '~/services/auth-client';
import { WEB_QUERY_KEYS } from '~/services/query-keys';
import { useWebPreferencesStore } from '~/stores/use-preferences-store';

export const Route = createFileRoute('/settings')({
  component: SettingsPage,
});

function SettingsPage() {
  const queryClient = useQueryClient();
  const themeMode = useWebPreferencesStore((state) => state.themeMode);
  const setThemeMode = useWebPreferencesStore((state) => state.setThemeMode);
  const joinBulkOrders = useWebPreferencesStore(
    (state) => state.joinBulkOrders,
  );
  const toggleJoinBulkOrders = useWebPreferencesStore(
    (state) => state.toggleJoinBulkOrders,
  );
  const farmUpdatesEnabled = useWebPreferencesStore(
    (state) => state.farmUpdatesEnabled,
  );
  const toggleFarmUpdates = useWebPreferencesStore(
    (state) => state.toggleFarmUpdates,
  );
  const priceAlertsEnabled = useWebPreferencesStore(
    (state) => state.priceAlertsEnabled,
  );
  const togglePriceAlerts = useWebPreferencesStore(
    (state) => state.togglePriceAlerts,
  );
  const paymentRemindersEnabled = useWebPreferencesStore(
    (state) => state.paymentRemindersEnabled,
  );
  const togglePaymentReminders = useWebPreferencesStore(
    (state) => state.togglePaymentReminders,
  );

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const sessionQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.session,
    queryFn: fetchWebAuthSession,
    staleTime: 60_000,
  });
  const isSignedIn = Boolean(sessionQuery.data?.user?.id);

  const handleConfirmDelete = async () => {
    const parsed = deleteAccountInputSchema.safeParse({
      password: deletePassword,
    });
    if (!parsed.success) {
      setDeleteError(
        parsed.error.issues[0]?.message ??
          'Enter your current password to confirm.',
      );
      return;
    }
    setDeleteError(null);
    setIsDeleting(true);
    try {
      await agrochordWebApiClient.deleteCurrentUser({
        password: parsed.data.password,
      });
      await webAuthClient.signOut().catch(() => undefined);
      queryClient.clear();
      setDeleteModalOpen(false);
      window.location.assign('/');
    } catch (caughtError: unknown) {
      setDeleteError(
        caughtError instanceof Error
          ? caughtError.message
          : 'Could not close your account right now.',
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AppShell pageTitle="Settings" session={sessionQuery.data}>
      <div className="page-container narrow-container">
        <section className="section-stack">
          <span className="settings-section-label">Selling</span>
          <div className="surface-card card-header-row">
            <div className="card-inline-header">
              <span className="icon-tile-soft">
                <ShoppingBag size={18} />
              </span>
              <div>
                <strong>Join bulk orders</strong>
                <p className="small-muted-copy">
                  Automatic bulk matching at 8% fee
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={toggleJoinBulkOrders}
              className={`toggle-pill-btn ${joinBulkOrders ? 'toggle-pill-btn-on' : ''}`}
            >
              {joinBulkOrders ? 'On' : 'Off'}
            </button>
          </div>
        </section>

        <section className="section-stack">
          <span className="settings-section-label">Alerts</span>
          <div className="surface-card section-stack">
            <div className="card-header-row">
              <div className="card-inline-header">
                <Bell size={17} />
                <span>Farm updates</span>
              </div>
              <button
                type="button"
                onClick={toggleFarmUpdates}
                className={`toggle-pill-btn ${farmUpdatesEnabled ? 'toggle-pill-btn-on' : ''}`}
              >
                {farmUpdatesEnabled ? 'On' : 'Off'}
              </button>
            </div>
            <div className="card-header-row">
              <div className="card-inline-header">
                <Bell size={17} />
                <span>Price alerts</span>
              </div>
              <button
                type="button"
                onClick={togglePriceAlerts}
                className={`toggle-pill-btn ${priceAlertsEnabled ? 'toggle-pill-btn-on' : ''}`}
              >
                {priceAlertsEnabled ? 'On' : 'Off'}
              </button>
            </div>
            <div className="card-header-row">
              <div className="card-inline-header">
                <Bell size={17} />
                <span>Payment reminders</span>
              </div>
              <button
                type="button"
                onClick={togglePaymentReminders}
                className={`toggle-pill-btn ${paymentRemindersEnabled ? 'toggle-pill-btn-on' : ''}`}
              >
                {paymentRemindersEnabled ? 'On' : 'Off'}
              </button>
            </div>
          </div>
        </section>

        <section className="section-stack">
          <span className="settings-section-label">Appearance</span>
          <div className="surface-card section-stack">
            <div className="card-inline-header">
              {themeMode === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
              <div>
                <strong>Theme</strong>
                <p className="small-muted-copy">
                  Switch between Light Sage and Dark mode
                </p>
              </div>
            </div>
            <div className="segmented-tabs">
              <button
                type="button"
                onClick={() => setThemeMode('light')}
                className={`segmented-tab-btn ${themeMode === 'light' ? 'segmented-tab-btn-active' : ''}`}
              >
                Light
              </button>
              <button
                type="button"
                onClick={() => setThemeMode('dark')}
                className={`segmented-tab-btn ${themeMode === 'dark' ? 'segmented-tab-btn-active' : ''}`}
              >
                Dark
              </button>
            </div>
          </div>
        </section>

        <section className="section-stack">
          <span className="settings-section-label">Account</span>
          <div className="surface-card section-stack">
            <Link to="/forgot-password" className="nav-list-row">
              <span className="icon-tile-soft">
                <Lock size={18} />
              </span>
              <div className="notice-link-body">
                <strong>Reset Password</strong>
                <span>Send a 6-digit reset code to your email</span>
              </div>
            </Link>
            <div className="nav-list-row">
              <span className="icon-tile-soft">
                <Headphones size={18} />
              </span>
              <div className="notice-link-body">
                <strong>Help and support</strong>
                <span>Email support@agrochord.com (8:00 AM to 8:00 PM WAT)</span>
              </div>
            </div>
          </div>
        </section>

        {isSignedIn ? (
          <button
            type="button"
            onClick={() => {
              setDeletePassword('');
              setDeleteError(null);
              setDeleteModalOpen(true);
            }}
            className="danger-outline-btn full-width-btn"
          >
            <Trash2 size={17} />
            <span>Delete account</span>
          </button>
        ) : null}

        <p className="small-muted-copy text-center">Agrochord · Version 1.0.0</p>
      </div>

      {deleteModalOpen ? (
        <div
          className="web-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setDeleteModalOpen(false)}
        >
          <div
            className="web-modal-card"
            onClick={(clickEvent) => clickEvent.stopPropagation()}
          >
            <div className="card-header-row">
              <h3 className="card-title">Delete your account?</h3>
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                className="modal-close-icon-btn"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <p className="muted-copy">
              This deactivates your Agrochord profile and closes all active
              sessions. All wallet balances and active farm holdings must be
              settled first.
            </p>
            <div className="form-field">
              <label htmlFor="del-pw" className="form-label">
                Confirm password
              </label>
              <input
                id="del-pw"
                type="password"
                value={deletePassword}
                onChange={(changeEvent) =>
                  setDeletePassword(changeEvent.target.value)
                }
                placeholder="Enter your password"
                className="standalone-input"
              />
            </div>
            {deleteError ? (
              <p className="field-error-text">{deleteError}</p>
            ) : null}
            <div className="two-col-grid">
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                className="secondary-pill-btn full-width-btn"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="danger-solid-btn full-width-btn"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}
