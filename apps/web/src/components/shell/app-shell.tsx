import { Link, useRouterState } from '@tanstack/react-router';
import {
  BarChart3,
  Bell,
  HeartPulse,
  Home,
  MapPin,
  Menu,
  Moon,
  Package,
  PieChart,
  Settings,
  Store,
  Sun,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { AgrochordLogo } from '~/components/shared/agrochord-logo';
import type { WebSessionPayload } from '~/services/api-client';
import { useWebPreferencesStore } from '~/stores/use-preferences-store';
import { useWebNotificationsStore } from '~/stores/use-web-notifications-store';
import { useWebShopStore } from '~/stores/use-web-shop-store';

interface AppShellProps {
  children: ReactNode;
  pageTitle?: string;
  session?: WebSessionPayload | null;
}

interface SidebarNavEntry {
  readonly key: string;
  readonly label: string;
  readonly icon: ReactNode;
  readonly matchPath: string;
}

const PRIMARY_NAV: readonly SidebarNavEntry[] = [
  { key: 'home', label: 'Home', icon: <Home size={18} />, matchPath: '/' },
  {
    key: 'markets',
    label: 'Markets',
    icon: <BarChart3 size={18} />,
    matchPath: '/markets',
  },
  {
    key: 'portfolio',
    label: 'Portfolio',
    icon: <PieChart size={18} />,
    matchPath: '/portfolio',
  },
];

const HUB_NAV: readonly SidebarNavEntry[] = [
  {
    key: 'land',
    label: 'My Land',
    icon: <MapPin size={18} />,
    matchPath: '/land',
  },
  {
    key: 'shop',
    label: 'Farm Shop',
    icon: <Store size={18} />,
    matchPath: '/shop',
  },
  {
    key: 'wallet',
    label: 'Wallet',
    icon: <Wallet size={18} />,
    matchPath: '/wallet',
  },
  {
    key: 'community',
    label: 'Community',
    icon: <Users size={18} />,
    matchPath: '/community',
  },
  {
    key: 'breeding',
    label: 'Breeding',
    icon: <HeartPulse size={18} />,
    matchPath: '/hub/breeding',
  },
  {
    key: 'price-alerts',
    label: 'Price Alerts',
    icon: <Bell size={18} />,
    matchPath: '/hub/price-alerts',
  },
  {
    key: 'b2b-bulk',
    label: 'B2B Bulk',
    icon: <Package size={18} />,
    matchPath: '/hub/b2b-bulk',
  },
  {
    key: 'settings',
    label: 'Settings',
    icon: <Settings size={18} />,
    matchPath: '/settings',
  },
];

function renderNavLink(
  navItem: SidebarNavEntry,
  isActive: boolean,
  onNavigate: () => void,
) {
  const linkClassName = `agro-nav-link ${isActive ? 'agro-nav-link-active' : ''}`;
  switch (navItem.key) {
    case 'home':
      return (
        <Link
          key={navItem.key}
          to="/"
          onClick={onNavigate}
          className={linkClassName}
        >
          {navItem.icon}
          <span>{navItem.label}</span>
        </Link>
      );
    case 'markets':
      return (
        <Link
          key={navItem.key}
          to="/markets"
          onClick={onNavigate}
          className={linkClassName}
        >
          {navItem.icon}
          <span>{navItem.label}</span>
        </Link>
      );
    case 'portfolio':
      return (
        <Link
          key={navItem.key}
          to="/portfolio"
          onClick={onNavigate}
          className={linkClassName}
        >
          {navItem.icon}
          <span>{navItem.label}</span>
        </Link>
      );
    case 'land':
      return (
        <Link
          key={navItem.key}
          to="/land"
          onClick={onNavigate}
          className={linkClassName}
        >
          {navItem.icon}
          <span>{navItem.label}</span>
        </Link>
      );
    case 'shop':
      return (
        <Link
          key={navItem.key}
          to="/shop"
          onClick={onNavigate}
          className={linkClassName}
        >
          {navItem.icon}
          <span>{navItem.label}</span>
        </Link>
      );
    case 'wallet':
      return (
        <Link
          key={navItem.key}
          to="/wallet"
          onClick={onNavigate}
          className={linkClassName}
        >
          {navItem.icon}
          <span>{navItem.label}</span>
        </Link>
      );
    case 'community':
      return (
        <Link
          key={navItem.key}
          to="/community"
          onClick={onNavigate}
          className={linkClassName}
        >
          {navItem.icon}
          <span>{navItem.label}</span>
        </Link>
      );
    case 'settings':
      return (
        <Link
          key={navItem.key}
          to="/settings"
          onClick={onNavigate}
          className={linkClassName}
        >
          {navItem.icon}
          <span>{navItem.label}</span>
        </Link>
      );
    default:
      return (
        <Link
          key={navItem.key}
          to="/hub/$feature"
          params={{ feature: navItem.key }}
          onClick={onNavigate}
          className={linkClassName}
        >
          {navItem.icon}
          <span>{navItem.label}</span>
        </Link>
      );
  }
}

export function AppShell({
  children,
  pageTitle = 'Home',
  session = null,
}: AppShellProps) {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  const themeMode = useWebPreferencesStore((state) => state.themeMode);
  const toggleThemeMode = useWebPreferencesStore(
    (state) => state.toggleThemeMode,
  );
  const notifications = useWebNotificationsStore(
    (state) => state.notifications,
  );
  const hydrateShopFromStorage = useWebShopStore(
    (state) => state.hydrateFromStorage,
  );
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const unreadCount = notifications.filter((entry) => !entry.isRead).length;

  useEffect(() => {
    document.documentElement.dataset.theme = themeMode;
  }, [themeMode]);

  useEffect(() => {
    hydrateShopFromStorage();
  }, [hydrateShopFromStorage]);

  useEffect(() => {
    setIsSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isSidebarOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (keyboardEvent: KeyboardEvent) => {
      if (keyboardEvent.key === 'Escape') {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSidebarOpen]);

  const isNavItemActive = (item: SidebarNavEntry): boolean => {
    if (item.matchPath === '/') {
      return pathname === '/';
    }
    return (
      pathname === item.matchPath || pathname.startsWith(`${item.matchPath}/`)
    );
  };

  return (
    <div className="agro-shell">
      {isSidebarOpen ? (
        <button
          type="button"
          className="agro-drawer-backdrop"
          aria-label="Close navigation menu"
          onClick={() => setIsSidebarOpen(false)}
        />
      ) : null}

      <aside
        className={`agro-sidebar ${isSidebarOpen ? 'agro-sidebar-open' : ''}`}
        aria-label="Main navigation"
      >
        <div className="agro-sidebar-header">
          <Link
            to="/"
            className="agro-sidebar-brand"
            onClick={() => setIsSidebarOpen(false)}
          >
            <AgrochordLogo size={34} />
            <span className="agro-sidebar-wordmark">Agrochord</span>
          </Link>

          <button
            type="button"
            className="agro-sidebar-close-btn"
            aria-label="Close navigation menu"
            onClick={() => setIsSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <nav className="agro-nav-group" aria-label="Core sections">
          <span className="agro-nav-label">Invest</span>
          {PRIMARY_NAV.map((navItem) =>
            renderNavLink(navItem, isNavItemActive(navItem), () =>
              setIsSidebarOpen(false),
            ),
          )}
        </nav>

        <nav className="agro-nav-group" aria-label="Agrochord Hub">
          <span className="agro-nav-label">Hub</span>
          {HUB_NAV.map((navItem) =>
            renderNavLink(navItem, isNavItemActive(navItem), () =>
              setIsSidebarOpen(false),
            ),
          )}
        </nav>

        <div className="agro-sidebar-footer">
          <button
            type="button"
            onClick={toggleThemeMode}
            className="agro-theme-toggle"
            aria-label="Toggle color theme"
          >
            <span>{themeMode === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
            {themeMode === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
          </button>

          {session?.user ? (
            <Link
              to="/profile"
              onClick={() => setIsSidebarOpen(false)}
              className="agro-theme-toggle"
            >
              <span className="agro-sidebar-user-name">{session.user.name}</span>
              <User size={16} />
            </Link>
          ) : null}
        </div>
      </aside>

      <div className="agro-main-column">
        <header className="agro-topbar">
          <div className="agro-topbar-left">
            <button
              type="button"
              className="agro-hamburger-btn"
              aria-label="Open navigation menu"
              aria-expanded={isSidebarOpen}
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu size={20} />
            </button>

            <Link to="/" className="agro-mobile-brand">
              <AgrochordLogo size={30} />
              <span className="agro-mobile-brand-text">Agrochord</span>
            </Link>

            <h1 className="agro-topbar-title">{pageTitle}</h1>
          </div>

          <div className="agro-topbar-right">
            <Link
              to="/notifications"
              className="agro-icon-circle-btn"
              aria-label="Notifications"
            >
              <Bell size={17} />
              {unreadCount > 0 ? (
                <span className="agro-notif-badge tabular-nums">
                  {unreadCount}
                </span>
              ) : null}
            </Link>

            {session?.user ? (
              <Link
                to="/profile"
                className="agro-avatar-circle"
                aria-label="Profile"
              >
                <User size={18} />
              </Link>
            ) : (
              <Link
                to="/login"
                className="agro-auth-link-btn agro-auth-link-primary"
              >
                Log In
              </Link>
            )}
          </div>
        </header>

        <main className="agro-page-scroll">{children}</main>
      </div>
    </div>
  );
}
