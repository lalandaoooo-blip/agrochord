import { UserRole, type AdminOverviewResponse } from '@agrochord/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Copy, MailPlus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { ModalDialog } from '~/components/modal-dialog';
import { ADMIN_QUERY_KEYS, adminApiClient } from '~/services/api-client';
import { formatRelativeTime, formatStatusLabel } from '~/utils/formatters';

interface OperatorsPageProps {
  overview: AdminOverviewResponse | undefined;
}

export function OperatorsPage({ overview }: OperatorsPageProps) {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole.ADMIN | UserRole.FARM_OPS>(
    UserRole.FARM_OPS,
  );
  const [lastInviteUrl, setLastInviteUrl] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const invitesQuery = useQuery({
    queryKey: ['admin', 'staff-invites'],
    queryFn: () => adminApiClient.listAdminStaffInvites(),
  });

  const inviteMutation = useMutation({
    mutationFn: () =>
      adminApiClient.inviteAdminStaffOperator({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        role,
      }),
    onSuccess: async (result) => {
      setModalOpen(false);
      setName('');
      setEmail('');
      setLastInviteUrl(result.inviteUrl);
      setFeedbackMessage(
        `Invitation email sent to ${result.invite.email}. They can accept it and create their password.`,
      );
      setErrorMessage(null);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'staff-invites'] });
      await queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.overview });
    },
    onError: (err: unknown) => {
      setErrorMessage(
        err instanceof Error ? err.message : 'Could not send invite.',
      );
    },
  });

  const revokeMutation = useMutation({
    mutationFn: (inviteId: string) =>
      adminApiClient.revokeAdminStaffInvite(inviteId),
    onSuccess: async () => {
      setFeedbackMessage('Invitation revoked.');
      await queryClient.invalidateQueries({ queryKey: ['admin', 'staff-invites'] });
    },
  });

  const handleCopyLink = async () => {
    if (!lastInviteUrl || typeof navigator === 'undefined') {
      return;
    }
    try {
      await navigator.clipboard.writeText(lastInviteUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    inviteMutation.mutate();
  };

  const operators = overview?.operators ?? [];
  const invites = invitesQuery.data ?? [];

  return (
    <>
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Farm Operators</h1>
          <p className="page-subtitle">
            Invite Main Admin or Farm Ops teammates by email to set their own
            password
          </p>
        </div>
        <button
          type="button"
          className="btn-primary"
          onClick={() => setModalOpen(true)}
        >
          <MailPlus size={16} />
          <span>Invite Operator</span>
        </button>
      </div>

      {feedbackMessage ? (
        <div className="success-banner" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span>{feedbackMessage}</span>
          {lastInviteUrl ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <code style={{ fontSize: 11, wordBreak: 'break-all' }}>
                {lastInviteUrl}
              </code>
              <button
                type="button"
                className="btn-secondary"
                style={{ minHeight: 30, padding: '0 10px', fontSize: 11 }}
                onClick={handleCopyLink}
              >
                {copiedLink ? <Check size={12} /> : <Copy size={12} />}
                <span>{copiedLink ? 'Copied' : 'Copy link'}</span>
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
      {errorMessage ? <div className="error-banner">{errorMessage}</div> : null}

      <section className="cards-grid-3">
        {operators.map((member) => (
          <article key={member.id} className="surface-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span className="avatar-circle">{member.initials}</span>
              <div style={{ minWidth: 0 }}>
                <p className="profile-name" style={{ fontSize: 14 }}>
                  {member.fullName}
                </p>
                <p className="profile-sub">{member.email}</p>
              </div>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: 14,
              }}
            >
              <span
                className={`badge ${member.role === UserRole.ADMIN ? 'badge-gold' : 'badge-green'}`}
              >
                {member.role === UserRole.ADMIN ? 'Main Admin' : 'Farm Ops'}
              </span>
              <span className="rail-text-sub">{member.locationLabel}</span>
            </div>
          </article>
        ))}
      </section>

      <section className="surface-card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Staff Invitations</h2>
            <p className="card-subtitle">
              Track pending, accepted, expired, and revoked email invites
            </p>
          </div>
        </div>

        {invitesQuery.isLoading ? (
          <div className="empty-state">Loading invitations...</div>
        ) : invites.length === 0 ? (
          <div className="empty-state">No invitations sent yet.</div>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Invitee</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Sent</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {invites.map((invite) => (
                  <tr key={invite.id}>
                    <td>
                      <p className="table-primary-text">{invite.name}</p>
                      <p className="table-sub-text">{invite.email}</p>
                    </td>
                    <td>
                      {invite.role === UserRole.ADMIN ? 'Main Admin' : 'Farm Ops'}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          invite.status === 'ACCEPTED'
                            ? 'badge-green'
                            : invite.status === 'PENDING'
                              ? 'badge-gold'
                              : 'badge-red'
                        }`}
                      >
                        {formatStatusLabel(invite.status)}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>
                      {formatRelativeTime(invite.createdAt)}
                    </td>
                    <td>
                      {invite.status === 'PENDING' ? (
                        <button
                          type="button"
                          className="btn-secondary btn-danger"
                          disabled={revokeMutation.isPending}
                          onClick={() => revokeMutation.mutate(invite.id)}
                        >
                          Revoke
                        </button>
                      ) : (
                        <span className="rail-text-sub">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ModalDialog
        title="Invite Operator by Email"
        subtitle="We will email them a secure link (valid 48 hours) to accept and create a password"
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      >
        <form className="bento-stack" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="op-name">
                Full Name
              </label>
              <input
                id="op-name"
                type="text"
                required
                className="form-input"
                placeholder="e.g. Tunde Balogun"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="op-role">
                Role
              </label>
              <select
                id="op-role"
                className="form-select"
                value={role}
                onChange={(event) =>
                  setRole(
                    event.target.value as UserRole.ADMIN | UserRole.FARM_OPS,
                  )
                }
              >
                <option value={UserRole.FARM_OPS}>Farm Ops</option>
                <option value={UserRole.ADMIN}>Main Admin</option>
              </select>
            </div>
            <div className="form-field form-field-full">
              <label className="form-label" htmlFor="op-email">
                Email Address
              </label>
              <input
                id="op-email"
                type="email"
                required
                className="form-input"
                placeholder="operator@gmail.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
          </div>
          <div className="modal-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={inviteMutation.isPending}
            >
              {inviteMutation.isPending ? 'Sending invite...' : 'Send Invite'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </>
  );
}
