import type {
  AppNotificationItem,
  NotificationFilterTab,
} from '@agrochord/types';
import { useQuery } from '@tanstack/react-query';
import { Link, createFileRoute } from '@tanstack/react-router';
import { Bell, CircleCheck, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AppShell } from '~/components/shell/app-shell';
import { fetchWebAuthSession } from '~/services/api-client';
import { WEB_QUERY_KEYS } from '~/services/query-keys';
import { useWebNotificationsStore } from '~/stores/use-web-notifications-store';

const TABS: readonly { key: NotificationFilterTab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'alerts', label: 'Alerts' },
  { key: 'farm', label: 'Farm' },
];

export const Route = createFileRoute('/notifications')({
  component: NotificationsPage,
});

function NotificationsPage() {
  const [activeTab, setActiveTab] = useState<NotificationFilterTab>('all');
  const [selectedNotification, setSelectedNotification] =
    useState<AppNotificationItem | null>(null);

  const notifications = useWebNotificationsStore(
    (state) => state.notifications,
  );
  const markAsRead = useWebNotificationsStore((state) => state.markAsRead);
  const markAllAsRead = useWebNotificationsStore(
    (state) => state.markAllAsRead,
  );

  const sessionQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.session,
    queryFn: fetchWebAuthSession,
    staleTime: 60_000,
  });

  const filteredItems = useMemo(() => {
    if (activeTab === 'all') {
      return [...notifications];
    }
    return notifications.filter((entry) => entry.category === activeTab);
  }, [activeTab, notifications]);

  const hasUnread = notifications.some((entry) => !entry.isRead);

  return (
    <AppShell pageTitle="Notifications" session={sessionQuery.data}>
      <div className="page-container narrow-container">
        <div className="card-header-row">
          <div className="chip-strip">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`filter-chip ${activeTab === tab.key ? 'filter-chip-active' : ''}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={!hasUnread}
            onClick={markAllAsRead}
            className="secondary-pill-btn"
          >
            <CircleCheck size={15} />
            <span>{hasUnread ? 'Mark all read' : 'All caught up'}</span>
          </button>
        </div>

        <div className="section-stack">
          {filteredItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                markAsRead(item.id);
                setSelectedNotification(item);
              }}
              className="surface-card notif-row-card"
            >
              <span className="icon-tile-soft">
                <Bell size={18} />
              </span>
              <div className="notice-link-body">
                <strong>{item.title}</strong>
                <span>{item.message}</span>
                <span className="small-muted-copy">
                  {item.relativeTimeLabel}
                </span>
              </div>
              {!item.isRead ? <span className="unread-dot" /> : null}
            </button>
          ))}
        </div>
      </div>

      {selectedNotification ? (
        <div
          className="web-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedNotification(null)}
        >
          <div
            className="web-modal-card"
            onClick={(clickEvent) => clickEvent.stopPropagation()}
          >
            <div className="card-header-row">
              <h3 className="card-title">{selectedNotification.title}</h3>
              <button
                type="button"
                onClick={() => setSelectedNotification(null)}
                className="modal-close-icon-btn"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <p className="muted-copy">{selectedNotification.detailBody}</p>
            <div className="kv-list">
              {selectedNotification.metadataRows.map((row) => (
                <div key={row.label} className="kv-row">
                  <span>{row.label}</span>
                  <strong>{row.value}</strong>
                </div>
              ))}
            </div>
            {selectedNotification.targetRoute === 'cattle_asset' ? (
              <Link
                to="/asset/$slug"
                params={{ slug: 'cattle' }}
                className="primary-pill-btn full-width-btn"
                onClick={() => setSelectedNotification(null)}
              >
                {selectedNotification.ctaLabel}
              </Link>
            ) : selectedNotification.targetRoute === 'land_manage' ? (
              <Link
                to="/land"
                className="primary-pill-btn full-width-btn"
                onClick={() => setSelectedNotification(null)}
              >
                {selectedNotification.ctaLabel}
              </Link>
            ) : selectedNotification.targetRoute === 'wallet' ? (
              <Link
                to="/wallet"
                className="primary-pill-btn full-width-btn"
                onClick={() => setSelectedNotification(null)}
              >
                {selectedNotification.ctaLabel}
              </Link>
            ) : (
              <Link
                to="/markets"
                className="primary-pill-btn full-width-btn"
                onClick={() => setSelectedNotification(null)}
              >
                {selectedNotification.ctaLabel}
              </Link>
            )}
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}
