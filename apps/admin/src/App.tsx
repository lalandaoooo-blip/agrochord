import { FulfillmentOrderStatus, UserRole } from '@agrochord/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { AdminShell } from '~/components/admin-shell';
import { AcceptInvitePage } from '~/pages/accept-invite-page';
import { AssetsPage } from '~/pages/assets-page';
import { AuditLogPage } from '~/pages/audit-log-page';
import { HoldingsPage } from '~/pages/holdings-page';
import { LoginPage } from '~/pages/login-page';
import { OperatorsPage } from '~/pages/operators-page';
import { OrdersPage } from '~/pages/orders-page';
import { OverviewPage } from '~/pages/overview-page';
import { SystemWalletPage } from '~/pages/system-wallet-page';
import { UsersPage } from '~/pages/users-page';
import { YieldsPage } from '~/pages/yields-page';
import {
  ADMIN_QUERY_KEYS,
  adminApiClient,
  fetchAdminSession,
} from '~/services/api-client';
import { adminAuthClient } from '~/services/auth-client';
import { useAdminUiStore } from '~/stores/use-admin-ui-store';

function readInviteTokenFromHash(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const hash = window.location.hash;
  if (!hash.startsWith('#/accept-invite')) {
    return null;
  }
  const queryStart = hash.indexOf('?');
  if (queryStart === -1) {
    return '';
  }
  const params = new URLSearchParams(hash.slice(queryStart + 1));
  return params.get('token') ?? '';
}

export function App() {
  const queryClient = useQueryClient();
  const activeSection = useAdminUiStore((state) => state.activeSection);
  const themeMode = useAdminUiStore((state) => state.themeMode);
  const setActiveSection = useAdminUiStore((state) => state.setActiveSection);
  const [inviteToken, setInviteToken] = useState<string | null>(() =>
    readInviteTokenFromHash(),
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', themeMode);
  }, [themeMode]);

  useEffect(() => {
    const handleHashChange = () => {
      setInviteToken(readInviteTokenFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const sessionQuery = useQuery({
    queryKey: ADMIN_QUERY_KEYS.session,
    queryFn: fetchAdminSession,
    staleTime: 60_000,
  });

  const user = sessionQuery.data?.user ?? null;
  const isAuthorizedStaff =
    user !== null &&
    (user.role === UserRole.ADMIN || user.role === UserRole.FARM_OPS);

  const overviewQuery = useQuery({
    queryKey: ADMIN_QUERY_KEYS.overview,
    queryFn: () => adminApiClient.getAdminOverview(),
    enabled: isAuthorizedStaff,
  });

  const quickAdvanceMutation = useMutation({
    mutationFn: async (params: {
      orderId: string;
      nextStatus: FulfillmentOrderStatus;
    }) => {
      await adminApiClient.advanceAdminFulfillmentOrder(params.orderId, {
        status: params.nextStatus,
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.overview });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
    },
  });

  const handleSignOut = async () => {
    await adminAuthClient.signOut();
    queryClient.clear();
    await queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.session });
  };

  const handleRefresh = () => {
    void queryClient.invalidateQueries();
  };

  if (inviteToken !== null) {
    return <AcceptInvitePage token={inviteToken} />;
  }

  if (sessionQuery.isLoading) {
    return (
      <div className="login-shell">
        <div className="surface-card">Loading Agrochord...</div>
      </div>
    );
  }

  if (!user || !isAuthorizedStaff) {
    return (
      <LoginPage restrictedUser={user} onSignOut={handleSignOut} />
    );
  }

  const isMainAdmin = user.role === UserRole.ADMIN;
  const resolvedSection =
    !isMainAdmin &&
    (activeSection === 'yields' ||
      activeSection === 'users' ||
      activeSection === 'wallet' ||
      activeSection === 'operators' ||
      activeSection === 'audit')
      ? 'overview'
      : activeSection;

  if (resolvedSection !== activeSection) {
    setActiveSection('overview');
  }

  return (
    <AdminShell
      user={user}
      overview={overviewQuery.data}
      isRefreshing={overviewQuery.isFetching}
      onRefresh={handleRefresh}
      onSignOut={handleSignOut}
    >
      {resolvedSection === 'overview' ? (
        <OverviewPage
          overview={overviewQuery.data}
          isLoading={overviewQuery.isLoading}
          userRole={user.role}
          onAdvanceOrder={(orderId, nextStatus) =>
            quickAdvanceMutation.mutate({ orderId, nextStatus })
          }
        />
      ) : null}
      {resolvedSection === 'assets' ? (
        <AssetsPage />
      ) : null}
      {resolvedSection === 'holdings' ? <HoldingsPage /> : null}
      {resolvedSection === 'orders' ? <OrdersPage /> : null}
      {resolvedSection === 'yields' && isMainAdmin ? <YieldsPage /> : null}
      {resolvedSection === 'users' && isMainAdmin ? <UsersPage /> : null}
      {resolvedSection === 'wallet' && isMainAdmin ? (
        <SystemWalletPage />
      ) : null}
      {resolvedSection === 'operators' && isMainAdmin ? (
        <OperatorsPage overview={overviewQuery.data} />
      ) : null}
      {resolvedSection === 'audit' && isMainAdmin ? <AuditLogPage /> : null}
    </AdminShell>
  );
}
