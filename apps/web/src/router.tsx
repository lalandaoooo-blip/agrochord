import { QueryClient } from '@tanstack/react-query';
import { Link, createRouter } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { AppShell } from '~/components/shell/app-shell';
import { routeTree } from './routeTree.gen';

export interface RouterContext {
  queryClient: QueryClient;
}

function NotFoundView() {
  return (
    <AppShell pageTitle="Page Not Found">
      <div className="coming-soon-wrap">
        <div className="coming-soon-card">
          <span className="coming-soon-badge">404</span>
          <h2 className="coming-soon-title">Page not found</h2>
          <p className="coming-soon-copy">
            The page you are looking for does not exist or may have moved.
          </p>
          <Link to="/" className="primary-pill-btn">
            <ArrowLeft size={15} strokeWidth={2.4} />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </AppShell>
  );
}

export function getRouter() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: 1,
        refetchOnWindowFocus: false,
      },
    },
  });

  const router = createRouter({
    routeTree,
    context: {
      queryClient,
    },
    defaultPreload: 'intent',
    defaultNotFoundComponent: NotFoundView,
    scrollRestoration: true,
  });

  return router;
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
