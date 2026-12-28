import { useQuery } from '@tanstack/react-query';
import { ADMIN_QUERY_KEYS, adminApiClient } from '~/services/api-client';
import { useAdminUiStore } from '~/stores/use-admin-ui-store';
import { formatRelativeTime, formatStatusLabel } from '~/utils/formatters';

export function AuditLogPage() {
  const globalSearch = useAdminUiStore((state) => state.globalSearch);

  const logsQuery = useQuery({
    queryKey: ADMIN_QUERY_KEYS.auditLogs(globalSearch),
    queryFn: () =>
      adminApiClient.listAdminAuditLogs({
        search: globalSearch || undefined,
        limit: 50,
      }),
  });

  const logs = logsQuery.data?.items ?? [];

  return (
    <>
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Audit Log</h1>
          <p className="page-subtitle">
            Complete history of admin and farm operator actions
          </p>
        </div>
      </div>

      <section className="surface-card">
        {logsQuery.isLoading ? (
          <div className="empty-state">Loading audit logs...</div>
        ) : logs.length === 0 ? (
          <div className="empty-state">No actions logged yet.</div>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Actor</th>
                  <th>Action</th>
                  <th>Summary</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((entry) => (
                  <tr key={entry.id}>
                    <td>
                      <p className="table-primary-text">{entry.actorName}</p>
                      <p className="table-sub-text">
                        {formatStatusLabel(entry.actorRole)}
                      </p>
                    </td>
                    <td>
                      <span className="badge badge-muted">{entry.action}</span>
                    </td>
                    <td>{entry.summary}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>
                      {formatRelativeTime(entry.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
