import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router';
import { AlertTriangle } from 'lucide-react';
import { useState } from 'react';
import { AppShell } from '~/components/shell/app-shell';
import {
  agrochordWebApiClient,
  fetchWebAuthSession,
} from '~/services/api-client';
import { WEB_QUERY_KEYS, invalidateAllWebQueries } from '~/services/query-keys';
import { formatNairaWhole } from '~/utils/home-mappers';

export const Route = createFileRoute('/land')({
  component: ManageLandPage,
});

function ManageLandPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [downgradeWarning, setDowngradeWarning] = useState<string | null>(null);
  const [isTogglingRenew, setIsTogglingRenew] = useState(false);

  const sessionQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.session,
    queryFn: fetchWebAuthSession,
    staleTime: 60_000,
  });
  const isSignedIn = Boolean(sessionQuery.data?.user?.id);

  const plansQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.landPlans,
    queryFn: () => agrochordWebApiClient.getLandPlans(),
  });

  const subQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.landSubscriptions,
    queryFn: () => agrochordWebApiClient.getMyLandSubscriptions(),
    enabled: isSignedIn,
  });

  const activeSubscription = subQuery.data?.activeSubscription ?? null;
  const usedLandUnits = activeSubscription?.usedCapacityUnits ?? 0;
  const totalLandUnits = activeSubscription?.totalCapacityUnits ?? 0;
  const freeLandUnits = activeSubscription?.freeCapacityUnits ?? 0;
  const usagePercent =
    totalLandUnits > 0
      ? Math.min(100, Math.round((usedLandUnits / totalLandUnits) * 100))
      : 0;

  const renewalDateLabel = activeSubscription
    ? new Date(activeSubscription.expiresAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Not subscribed';

  const handleToggleAutoRenew = async () => {
    if (!activeSubscription || isTogglingRenew) {
      return;
    }
    setIsTogglingRenew(true);
    try {
      await agrochordWebApiClient.updateLandSubscription({
        autoRenew: !activeSubscription.autoRenew,
      });
      await invalidateAllWebQueries(queryClient);
    } finally {
      setIsTogglingRenew(false);
    }
  };

  const handleSelectPlan = async (planSlug: string, capacityUnits: number, planName: string) => {
    if (activeSubscription && planSlug === activeSubscription.plan.slug) {
      return;
    }
    if (activeSubscription && capacityUnits < usedLandUnits) {
      setDowngradeWarning(
        `Cannot switch to ${planName} (${capacityUnits} LU) while ${usedLandUnits} LU is actively planted.`,
      );
      return;
    }
    setDowngradeWarning(null);
    if (!isSignedIn) {
      await navigate({
        to: '/login',
        search: { redirect: `/buy/${planSlug}` },
      });
      return;
    }
    await navigate({
      to: '/buy/$slug',
      params: { slug: planSlug },
    });
  };

  return (
    <AppShell pageTitle="My Land" session={sessionQuery.data}>
      <div className="page-container narrow-container">
        <div className="land-hero-card">
          <span className="market-cap-label">
            {activeSubscription
              ? `${activeSubscription.plan.name} · ${activeSubscription.plan.areaSqm} sqm`
              : 'No active land yet'}
          </span>
          <p className="market-cap-value tabular-nums">
            {activeSubscription
              ? `${usedLandUnits} of ${totalLandUnits} land units`
              : '0 of 0 land units'}
          </p>
          <div className="progress-track-dark">
            <div
              className="progress-fill-gold"
              style={{ width: `${usagePercent}%` }}
            />
          </div>
          <div className="card-header-row small-light-copy">
            <span>{freeLandUnits} units free</span>
            <span>
              {activeSubscription
                ? `Active · renews ${renewalDateLabel}`
                : 'Subscribe to a plan below'}
            </span>
          </div>
        </div>

        {activeSubscription ? (
          <>
            <div className="surface-card">
              <div className="card-header-row">
                <div>
                  <h3 className="card-title">Auto-renew monthly</h3>
                  <p className="small-muted-copy">
                    Keep your land capacity active at renewal
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isTogglingRenew}
                  onClick={handleToggleAutoRenew}
                  className={`toggle-pill-btn ${activeSubscription.autoRenew ? 'toggle-pill-btn-on' : ''}`}
                >
                  {activeSubscription.autoRenew ? 'On' : 'Off'}
                </button>
              </div>
            </div>

            <div className="surface-card">
              <h3 className="card-title">Growing on your land</h3>
              {activeSubscription.allocatedHoldings.length === 0 ? (
                <p className="muted-copy">
                  No crops currently occupying your land units.
                </p>
              ) : (
                <div className="kv-list">
                  {activeSubscription.allocatedHoldings.map((crop) => (
                    <Link
                      key={crop.holdingId}
                      to="/holding/$id"
                      params={{ id: crop.holdingId }}
                      className="kv-row"
                    >
                      <strong>{crop.assetName}</strong>
                      <span className="tabular-nums">
                        {crop.allocatedLandUnits} units
                      </span>
                    </Link>
                  ))}
                </div>
              )}

              <div className="progress-track-light">
                <div
                  className="progress-fill-green"
                  style={{ width: `${usagePercent}%` }}
                />
              </div>
              <p className="small-muted-copy">
                Mix seasonal crops to fill your free units. Plantations do not
                consume your land capacity.
              </p>

              {freeLandUnits > 0 ? (
                <Link to="/markets" className="primary-pill-btn full-width-btn">
                  Add a crop
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  className="primary-pill-btn full-width-btn"
                >
                  No free land units
                </button>
              )}
            </div>
          </>
        ) : null}

        <section className="section-stack">
          <h2 className="section-heading">Land plans</h2>

          {downgradeWarning ? (
            <div className="status-banner status-banner-error">
              <AlertTriangle size={16} />
              <span>{downgradeWarning}</span>
            </div>
          ) : null}

          <div className="land-plans-stack">
            {(plansQuery.data ?? []).map((plan) => {
              const isCurrent = Boolean(
                activeSubscription && activeSubscription.plan.slug === plan.slug,
              );
              const actionLabel = isCurrent
                ? 'Your plan'
                : !activeSubscription
                  ? 'Subscribe'
                  : plan.totalCapacityUnits >
                      activeSubscription.totalCapacityUnits
                    ? 'Upgrade'
                    : 'Downgrade';
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() =>
                    handleSelectPlan(
                      plan.slug,
                      plan.totalCapacityUnits,
                      plan.name,
                    )
                  }
                  className={`plan-tier-card ${isCurrent ? 'plan-tier-card-active' : ''}`}
                >
                  <div>
                    <strong className="plan-tier-name">{plan.name}</strong>
                    <p className="small-muted-copy">
                      {plan.areaSqm} sqm · {plan.totalCapacityUnits} land units
                    </p>
                  </div>
                  <div className="plan-tier-price-col tabular-nums">
                    <strong>{formatNairaWhole(plan.priceKobo)} /month</strong>
                    <span className="trend-positive">{actionLabel}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <div className="grace-note-banner">
          Missed a payment? You have 10 days before your land is reassigned.
          Reminders are sent before expiry.
        </div>
      </div>
    </AppShell>
  );
}
