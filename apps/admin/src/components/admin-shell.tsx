import {
  UserRole,
  type AdminOverviewResponse,
} from '@agrochord/types';
import {
  Bell,
  ClipboardList,
  Grid,
  History,
  LogOut,
  Menu,
  Moon,
  RefreshCw,
  Search,
  ShieldCheck,
  Sun,
  TrendingUp,
  Truck,
  Users,
  Wallet,
  Banknote,
  X,
  Phone,
  Package,
  ArrowUpRight,
  BadgeCheck,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { AgrochordLogo } from '~/components/agrochord-logo';
import type { AdminSessionUser } from '~/services/api-client';
import {
  useAdminUiStore,
  type AdminSectionKey,
} from '~/stores/use-admin-ui-store';
import {
  buildUserInitials,
  formatRelativeTime,
} from '~/utils/formatters';

interface NavEntry {
  key: AdminSectionKey;
  label: string;
  adminOnly: boolean;
  icon: typeof Grid;
}

const OPERATIONS_NAV: readonly NavEntry[] = [
  { key: 'overview', label: 'Overview', adminOnly: false, icon: Grid },
  { key: 'assets', label: 'Assets & Pricing', adminOnly: false, icon: TrendingUp },
  { key: 'holdings', label: 'Holdings', adminOnly: false, icon: ClipboardList },
  { key: 'orders', label: 'Orders', adminOnly: false, icon: Truck },
  { key: 'yields', label: 'Yield Payouts', adminOnly: true, icon: Banknote },
];

const MANAGEMENT_NAV: readonly NavEntry[] = [
  { key: 'users', label: 'Users & KYC', adminOnly: true, icon: ShieldCheck },
  { key: 'wallet', label: 'System Wallet', adminOnly: true, icon: Wallet },
  { key: 'operators', label: 'Farm Operators', adminOnly: true, icon: Users },
  { key: 'audit', label: 'Audit Log', adminOnly: true, icon: History },
];

const SECTION_TITLES: Readonly<Record<AdminSectionKey, string>> = {
  overview: 'Overview',
  assets: 'Assets & Pricing',
  holdings: 'Holdings',
  orders: 'Fulfillment Orders',
  yields: 'Yield Payouts',
  users: 'Users & KYC',
  wallet: 'System Wallet',
  operators: 'Farm Operators',
  audit: 'Audit Log',
};

interface AdminShellProps {
  user: AdminSessionUser;
  overview: AdminOverviewResponse | undefined;
  isRefreshing: boolean;
  onRefresh: () => void;
  onSignOut: () => void;
  children: ReactNode;
}

export function AdminShell({
  user,
  overview,
  isRefreshing,
  onRefresh,
  onSignOut,
  children,
}: AdminShellProps) {
  const activeSection = useAdminUiStore((state) => state.activeSection);
  const themeMode = useAdminUiStore((state) => state.themeMode);
  const mobileNavOpen = useAdminUiStore((state) => state.mobileNavOpen);
  const mobileRailOpen = useAdminUiStore((state) => state.mobileRailOpen);
  const globalSearch = useAdminUiStore((state) => state.globalSearch);
  const setActiveSection = useAdminUiStore((state) => state.setActiveSection);
  const toggleTheme = useAdminUiStore((state) => state.toggleTheme);
  const setMobileNavOpen = useAdminUiStore((state) => state.setMobileNavOpen);
  const setMobileRailOpen = useAdminUiStore((state) => state.setMobileRailOpen);
  const setGlobalSearch = useAdminUiStore((state) => state.setGlobalSearch);
  const [selectedOperatorId, setSelectedOperatorId] = useState<string | null>(
    null,
  );

  const isMainAdmin = user.role === UserRole.ADMIN;
  const visibleOperations = OPERATIONS_NAV.filter(
    (entry) => !entry.adminOnly || isMainAdmin,
  );
  const visibleManagement = MANAGEMENT_NAV.filter(
    (entry) => !entry.adminOnly || isMainAdmin,
  );

  const roleLabel = isMainAdmin ? 'Main Admin' : 'Farm Ops';
  const alertCount = overview?.alerts.length ?? 0;

  return (
    <div className="admin-shell">
      {mobileNavOpen || mobileRailOpen ? (
        <div
          className="drawer-backdrop"
          onClick={() => {
            setMobileNavOpen(false);
            setMobileRailOpen(false);
          }}
        />
      ) : null}

      <aside
        className={`admin-sidebar-left ${mobileNavOpen ? 'drawer-open' : ''}`}
      >
        <div className="sidebar-top-stack">
          <div className="brand-row">
            <div className="brand-identity">
              <AgrochordLogo size={34} />
              <div>
                <p className="brand-title">Agrochord</p>
                <p className="brand-role">{roleLabel}</p>
              </div>
            </div>
            <button
              type="button"
              className="icon-btn mobile-only-btn"
              aria-label="Close navigation menu"
              onClick={() => setMobileNavOpen(false)}
            >
              <X size={18} />
            </button>
          </div>

          <label className="search-box">
            <Search size={15} />
            <input
              type="search"
              placeholder="Search..."
              aria-label="Search admin dashboard"
              value={globalSearch}
              onChange={(event) => setGlobalSearch(event.target.value)}
            />
          </label>

          <nav aria-label="Admin navigation" className="sidebar-top-stack">
            <div className="nav-section">
              <span className="nav-section-label">Operations</span>
              {visibleOperations.map((entry) => {
                const IconComponent = entry.icon;
                const isActive = activeSection === entry.key;
                return (
                  <button
                    key={entry.key}
                    type="button"
                    className={`nav-item ${isActive ? 'nav-item-active' : ''}`}
                    onClick={() => setActiveSection(entry.key)}
                  >
                    <IconComponent size={17} />
                    <span>{entry.label}</span>
                  </button>
                );
              })}
            </div>

            {visibleManagement.length > 0 ? (
              <div className="nav-section">
                <span className="nav-section-label">Management</span>
                {visibleManagement.map((entry) => {
                  const IconComponent = entry.icon;
                  const isActive = activeSection === entry.key;
                  return (
                    <button
                      key={entry.key}
                      type="button"
                      className={`nav-item ${isActive ? 'nav-item-active' : ''}`}
                      onClick={() => setActiveSection(entry.key)}
                    >
                      <IconComponent size={17} />
                      <span>{entry.label}</span>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="avatar-circle">{buildUserInitials(user.name)}</div>
          <div className="profile-meta">
            <p className="profile-name">{user.name}</p>
            <p className="profile-sub">{roleLabel}</p>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Sign out"
            title="Sign out"
            onClick={onSignOut}
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="icon-btn mobile-only-btn"
              aria-label="Open navigation menu"
              onClick={() => setMobileNavOpen(true)}
            >
              <Menu size={20} />
            </button>
            <div className="breadcrumb-text">
              <span className="breadcrumb-prefix">Agrochord /</span>
              <span className="breadcrumb-current">
                {SECTION_TITLES[activeSection]}
              </span>
            </div>
          </div>

          <div className="topbar-right">
            <button
              type="button"
              className="icon-btn"
              aria-label="Toggle color theme"
              onClick={toggleTheme}
            >
              {themeMode === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="Refresh data"
              onClick={onRefresh}
            >
              <RefreshCw
                size={17}
                style={
                  isRefreshing
                    ? { animation: 'spin 1s linear infinite' }
                    : undefined
                }
              />
            </button>
            <button
              type="button"
              className="icon-btn rail-only-toggle"
              aria-label="Open alerts and activity"
              onClick={() => setMobileRailOpen(true)}
            >
              <Bell size={18} />
              {alertCount > 0 ? <span className="alert-dot" /> : null}
            </button>
          </div>
        </header>

        <div className="admin-content">{children}</div>
      </main>

      <aside
        className={`admin-sidebar-right ${mobileRailOpen ? 'drawer-open' : ''}`}
      >
        <section aria-label="Alerts">
          <div className="rail-section-title-row">
            <h2 className="rail-section-title">Alerts</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span
                className="tabular-nums"
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: 'var(--accent-gold)',
                }}
              >
                {alertCount} active
              </span>
              <button
                type="button"
                className="icon-btn rail-only-toggle"
                aria-label="Close alerts drawer"
                onClick={() => setMobileRailOpen(false)}
              >
                <X size={16} />
              </button>
            </div>
          </div>

          <div className="rail-list">
            {(overview?.alerts ?? []).length === 0 ? (
              <p className="rail-text-sub">All clear right now.</p>
            ) : (
              overview?.alerts.map((alert) => {
                const bgStyle =
                  alert.kind === 'kyc'
                    ? { background: 'var(--accent-gold-soft)', color: 'var(--accent-gold)' }
                    : alert.kind === 'withdrawal'
                      ? { background: 'var(--status-red-soft)', color: 'var(--status-red)' }
                      : { background: 'var(--status-green-soft)', color: 'var(--status-green)' };

                return (
                  <div key={alert.id} className="rail-row">
                    <span className="rail-icon-badge" style={bgStyle}>
                      {alert.kind === 'kyc' ? (
                        <BadgeCheck size={14} />
                      ) : alert.kind === 'withdrawal' ? (
                        <ArrowUpRight size={14} />
                      ) : (
                        <Package size={14} />
                      )}
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <p className="rail-text-title">{alert.title}</p>
                      <p className="rail-text-sub">
                        {alert.subtitle} · {formatRelativeTime(alert.createdAt)}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section aria-label="Ops Activity">
          <div className="rail-section-title-row">
            <h2 className="rail-section-title">Ops Activity</h2>
          </div>
          <div className="rail-list">
            {(overview?.recentActivity ?? []).length === 0 ? (
              <p className="rail-text-sub">No recent operator activity yet.</p>
            ) : (
              overview?.recentActivity.slice(0, 5).map((entry) => (
                <div key={entry.id} className="rail-row">
                  <span className="avatar-circle avatar-sm">
                    {entry.actorInitials}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <p className="rail-text-title">{entry.summary}</p>
                    <p className="rail-text-sub">
                      {entry.actorName} · {formatRelativeTime(entry.createdAt)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section aria-label="Farm Operators">
          <div className="rail-section-title-row">
            <h2 className="rail-section-title">Team</h2>
            <span className="rail-text-sub">ADMIN / OPS</span>
          </div>
          <div className="rail-list" style={{ gap: 6 }}>
            {(overview?.operators ?? []).length === 0 ? (
              <p className="rail-text-sub">No operators found.</p>
            ) : (
              overview?.operators.map((member) => {
                const isSelected =
                  selectedOperatorId === member.id ||
                  (selectedOperatorId === null && member.id === user.id);
                return (
                  <button
                    key={member.id}
                    type="button"
                    className={`operator-pill ${isSelected ? 'operator-pill-active' : ''}`}
                    onClick={() => setSelectedOperatorId(member.id)}
                  >
                    <span className="avatar-circle avatar-sm">
                      {member.initials}
                    </span>
                    <span className="profile-meta">
                      <span className="profile-name" style={{ display: 'block' }}>
                        {member.fullName}
                      </span>
                      <span className="profile-sub" style={{ display: 'block' }}>
                        {member.locationLabel}
                      </span>
                    </span>
                    <Phone size={14} style={{ flexShrink: 0, opacity: 0.8 }} />
                  </button>
                );
              })
            )}
          </div>
        </section>
      </aside>
    </div>
  );
}
