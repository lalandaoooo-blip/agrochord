import { useQuery } from '@tanstack/react-query';
import { Link, createFileRoute } from '@tanstack/react-router';
import { ArrowLeft, Check } from 'lucide-react';
import { AuthGateCard } from '~/components/shared/auth-gate-card';
import { AppShell } from '~/components/shell/app-shell';
import {
  agrochordWebApiClient,
  fetchWebAuthSession,
} from '~/services/api-client';
import { WEB_QUERY_KEYS } from '~/services/query-keys';

export const Route = createFileRoute('/process/status/$id')({
  component: FulfillmentStatusPage,
});

function FulfillmentStatusPage() {
  const { id } = Route.useParams();

  const sessionQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.session,
    queryFn: fetchWebAuthSession,
    staleTime: 60_000,
  });
  const isSignedIn = Boolean(sessionQuery.data?.user?.id);

  const fulfillmentQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.holdingFulfillment(id),
    queryFn: () => agrochordWebApiClient.getHoldingFulfillment(id),
    enabled: isSignedIn,
  });

  if (!sessionQuery.isLoading && !isSignedIn) {
    return (
      <AppShell pageTitle="Fulfillment" session={sessionQuery.data}>
        <AuthGateCard
          title="Sign in to track fulfillment"
          description="Log in to see real-time progress for your processing or delivery order."
          redirectPath={`/process/status/${id}`}
        />
      </AppShell>
    );
  }

  const latestOrder = fulfillmentQuery.data?.[0] ?? null;

  return (
    <AppShell pageTitle="Fulfillment" session={sessionQuery.data}>
      <div className="page-container narrow-container">
        <div className="back-link-row">
          <Link to="/holding/$id" params={{ id }} className="back-link">
            <ArrowLeft size={16} />
            <span>Back to Holding</span>
          </Link>
        </div>

        <div className="land-hero-card">
          <span className="market-cap-label">Order Status</span>
          <p className="market-cap-value">
            {latestOrder
              ? latestOrder.status.replace(/_/g, ' ')
              : 'In Progress'}
          </p>
          <span className="small-light-copy">
            {latestOrder
              ? `Reference: ${latestOrder.reference}`
              : 'Loading fulfillment timeline...'}
          </span>
        </div>

        <div className="surface-card section-stack">
          <h2 className="card-title">Progress</h2>
          <div className="timeline-list">
            {(latestOrder?.timeline ?? []).map((step) => (
              <div key={step.status} className="timeline-row">
                <span
                  className={`timeline-dot ${step.completed ? 'timeline-dot-done' : ''}`}
                >
                  {step.completed ? <Check size={13} strokeWidth={3} /> : null}
                </span>
                <div>
                  <strong>{step.label}</strong>
                  <p className="small-muted-copy">
                    {step.timestamp
                      ? new Date(step.timestamp).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })
                      : step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grace-note-banner">
          Selling and delivery options unlock when processing is finished.
        </div>
      </div>
    </AppShell>
  );
}
