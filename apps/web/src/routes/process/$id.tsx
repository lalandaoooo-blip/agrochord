import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AuthGateCard } from '~/components/shared/auth-gate-card';
import { AppShell } from '~/components/shell/app-shell';
import {
  agrochordWebApiClient,
  fetchWebAuthSession,
} from '~/services/api-client';
import { WEB_QUERY_KEYS, invalidateAllWebQueries } from '~/services/query-keys';
import { formatNairaWhole } from '~/utils/home-mappers';

export const Route = createFileRoute('/process/$id')({
  component: ProcessHoldingPage,
});

function ProcessHoldingPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedOptionId, setSelectedOptionId] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const sessionQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.session,
    queryFn: fetchWebAuthSession,
    staleTime: 60_000,
  });
  const isSignedIn = Boolean(sessionQuery.data?.user?.id);

  const detailQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.holdingDetail(id),
    queryFn: () => agrochordWebApiClient.getHoldingDetail(id),
    enabled: isSignedIn,
  });

  const options = detailQuery.data?.availableProcessingOptions ?? [];

  useEffect(() => {
    if (
      options.length > 0 &&
      !options.some((option) => option.id === selectedOptionId)
    ) {
      setSelectedOptionId(options[0]?.id ?? '');
    }
  }, [options, selectedOptionId]);

  if (!sessionQuery.isLoading && !isSignedIn) {
    return (
      <AppShell pageTitle="Process Holding" session={sessionQuery.data}>
        <AuthGateCard
          title="Sign in to process this holding"
          description="Log in to turn your matured harvest into processed goods."
          redirectPath={`/process/${id}`}
        />
      </AppShell>
    );
  }

  const selectedOption =
    options.find((option) => option.id === selectedOptionId) ?? options[0];

  const handleStartProcessing = async () => {
    if (!detailQuery.data || !selectedOption || isSubmitting) {
      return;
    }
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const idempotencyKey = `web_prc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      await agrochordWebApiClient.processHolding(detailQuery.data.id, {
        optionId: selectedOption.id,
        idempotencyKey,
      });
      await invalidateAllWebQueries(queryClient);
      await navigate({
        to: '/process/status/$id',
        params: { id: detailQuery.data.id },
      });
    } catch (caughtError: unknown) {
      setErrorMessage(
        caughtError instanceof Error
          ? caughtError.message
          : 'Could not start processing.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppShell
      pageTitle={
        detailQuery.data
          ? `Process ${detailQuery.data.asset.name}`
          : 'Process Holding'
      }
      session={sessionQuery.data}
    >
      <div className="page-container narrow-container">
        <div className="back-link-row">
          <Link to="/holding/$id" params={{ id }} className="back-link">
            <ArrowLeft size={16} />
            <span>Back to Holding</span>
          </Link>
        </div>

        <h2 className="section-heading">What do you want to make?</h2>

        {options.length === 0 ? (
          <div className="empty-state-card">
            <p className="empty-state-copy">
              No processing options available for this holding yet.
            </p>
          </div>
        ) : (
          <div className="radio-card-stack">
            {options.map((option) => {
              const isSelected = selectedOption?.id === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setSelectedOptionId(option.id)}
                  className={`radio-option-card ${isSelected ? 'radio-option-card-active' : ''}`}
                >
                  <span
                    className={`radio-dot-outer ${isSelected ? 'radio-dot-outer-active' : ''}`}
                  >
                    {isSelected ? <span className="radio-dot-inner" /> : null}
                  </span>
                  <div className="radio-option-copy">
                    <strong>{option.title}</strong>
                    <span>{option.description}</span>
                  </div>
                  <span
                    className={`tag-pill tabular-nums ${isSelected ? 'tag-pill-dark' : ''}`}
                  >
                    {formatNairaWhole(option.feeKobo)}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <div className="surface-card section-stack">
          <h3 className="card-title">How it works</h3>
          <div className="timeline-list">
            <div className="timeline-row">
              <span className="timeline-dot timeline-dot-active" />
              <div>
                <strong>We process it for you</strong>
                <p className="small-muted-copy">
                  Your harvest goes directly to our processing team
                </p>
              </div>
            </div>
            <div className="timeline-row">
              <span className="timeline-dot" />
              <div>
                <strong>We keep you updated</strong>
                <p className="small-muted-copy">
                  Follow every step here
                  {selectedOption
                    ? `, takes ${selectedOption.estimatedDays} days`
                    : ''}
                </p>
              </div>
            </div>
            <div className="timeline-row">
              <span className="timeline-dot" />
              <div>
                <strong>Sell it or have it delivered</strong>
                <p className="small-muted-copy">
                  Processed goods sell at a premium
                </p>
              </div>
            </div>
          </div>
        </div>

        {errorMessage ? (
          <div className="status-banner status-banner-error">{errorMessage}</div>
        ) : null}

        <button
          type="button"
          disabled={!selectedOption || isSubmitting}
          onClick={handleStartProcessing}
          className="primary-pill-btn full-width-btn"
        >
          {isSubmitting ? 'Starting processing...' : 'Start processing'}
        </button>
      </div>
    </AppShell>
  );
}
