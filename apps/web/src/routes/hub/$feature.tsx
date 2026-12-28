import { useQuery } from '@tanstack/react-query';
import { Link, createFileRoute } from '@tanstack/react-router';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { AppShell } from '~/components/shell/app-shell';
import { fetchWebAuthSession } from '~/services/api-client';
import { WEB_QUERY_KEYS } from '~/services/query-keys';

const HUB_FEATURES: Readonly<
  Record<string, { readonly title: string; readonly description: string }>
> = {
  breeding: {
    title: 'Breeding',
    description:
      'Track livestock breeding cycles and offspring bonuses directly inside your Agrochord account.',
  },
  'price-alerts': {
    title: 'Price Alerts',
    description:
      'Get notified when livestock, crops, and plantation assets reach your target buy or sell price.',
  },
  'b2b-bulk': {
    title: 'B2B Bulk',
    description:
      'Connect matured farm holdings with verified bulk institutional buyers automatically.',
  },
  'tuesday-live': {
    title: 'Live Trading Day',
    description:
      'Trade livestock and crops live during our weekly 24-hour Tuesday trading window.',
  },
};

export const Route = createFileRoute('/hub/$feature')({
  component: HubFeaturePage,
});

function HubFeaturePage() {
  const { feature } = Route.useParams();
  const metadata = HUB_FEATURES[feature] ?? {
    title: 'Coming Soon',
    description: 'This Agrochord feature is on the way.',
  };

  const sessionQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.session,
    queryFn: fetchWebAuthSession,
    staleTime: 60_000,
  });

  return (
    <AppShell pageTitle={metadata.title} session={sessionQuery.data}>
      <div className="coming-soon-wrap">
        <div className="coming-soon-card">
          <span className="coming-soon-badge">
            <Sparkles size={13} /> Coming Soon
          </span>
          <h2 className="coming-soon-title">{metadata.title}</h2>
          <p className="coming-soon-copy">{metadata.description}</p>
          <div className="auth-gate-actions">
            <Link to="/markets" className="primary-pill-btn">
              Explore Markets
            </Link>
            <Link to="/" className="secondary-pill-btn">
              <ArrowLeft size={15} />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
