import {
  FarmerVerificationStatus,
  type FarmerApplicationItem,
} from '@agrochord/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { ModalDialog } from '~/components/modal-dialog';
import { ADMIN_QUERY_KEYS, adminApiClient } from '~/services/api-client';
import { useAdminUiStore } from '~/stores/use-admin-ui-store';
import {
  formatNairaFull,
  formatRelativeTime,
  formatStatusLabel,
  getStatusBadgeVariant,
} from '~/utils/formatters';

type UsersTab = 'users' | 'applications';

const APPLICATION_FILTERS: readonly { label: string; value: string }[] = [
  { label: 'Pending', value: FarmerVerificationStatus.PENDING },
  { label: 'Approved', value: FarmerVerificationStatus.VERIFIED },
  { label: 'Rejected', value: FarmerVerificationStatus.REJECTED },
  { label: 'All', value: '' },
];

export function UsersPage() {
  const queryClient = useQueryClient();
  const globalSearch = useAdminUiStore((state) => state.globalSearch);
  const [activeTab, setActiveTab] = useState<UsersTab>('users');
  const [applicationFilter, setApplicationFilter] = useState<string>(
    FarmerVerificationStatus.PENDING,
  );
  const [reviewTarget, setReviewTarget] =
    useState<FarmerApplicationItem | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const usersQuery = useQuery({
    queryKey: ADMIN_QUERY_KEYS.users(globalSearch, ''),
    queryFn: () =>
      adminApiClient.listAdminUsers({
        search: globalSearch || undefined,
        limit: 50,
      }),
  });

  const applicationsQuery = useQuery({
    queryKey: ['admin', 'farmer-applications', globalSearch, applicationFilter],
    queryFn: () =>
      adminApiClient.listAdminFarmerApplications({
        search: globalSearch || undefined,
        status: applicationFilter || undefined,
        limit: 50,
      }),
  });

  const statusMutation = useMutation({
    mutationFn: async (params: { userId: string; isActive: boolean }) => {
      await adminApiClient.updateAdminUserStatus(params.userId, {
        isActive: params.isActive,
      });
    },
    onSuccess: async () => {
      setFeedbackMessage('User account status updated.');
      setErrorMessage(null);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
  });

  const reviewMutation = useMutation({
    mutationFn: async (params: {
      applicationId: string;
      decision: 'APPROVE' | 'REJECT';
      rejectionReason?: string;
    }) => {
      if (
        params.decision === 'REJECT' &&
        (!params.rejectionReason || params.rejectionReason.trim().length < 3)
      ) {
        throw new Error('Enter a reason before rejecting this application.');
      }
      return adminApiClient.reviewAdminFarmerApplication(params.applicationId, {
        decision: params.decision,
        ...(params.decision === 'REJECT'
          ? { rejectionReason: params.rejectionReason?.trim() }
          : {}),
      });
    },
    onSuccess: async (updated) => {
      setReviewTarget(null);
      setRejectionReason('');
      setFeedbackMessage(
        updated.status === FarmerVerificationStatus.VERIFIED
          ? `${updated.fullName} is now a Verified Farmer.`
          : `Application for ${updated.fullName} was rejected.`,
      );
      setErrorMessage(null);
      await queryClient.invalidateQueries({
        queryKey: ['admin', 'farmer-applications'],
      });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      await queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.overview });
    },
    onError: (err: unknown) => {
      setErrorMessage(err instanceof Error ? err.message : 'Review failed.');
    },
  });

  const users = usersQuery.data?.items ?? [];
  const applications = applicationsQuery.data?.items ?? [];

  return (
    <>
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Users &amp; Farmer Verification</h1>
          <p className="page-subtitle">
            Manage platform accounts and review submitted Verified Farmer
            applications
          </p>
        </div>
      </div>

      <div className="filter-row">
        <button
          type="button"
          className={`filter-pill ${activeTab === 'users' ? 'filter-pill-active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          All Users
        </button>
        <button
          type="button"
          className={`filter-pill ${activeTab === 'applications' ? 'filter-pill-active' : ''}`}
          onClick={() => setActiveTab('applications')}
        >
          Farmer Applications
        </button>
      </div>

      {feedbackMessage ? (
        <div className="success-banner">{feedbackMessage}</div>
      ) : null}
      {errorMessage ? <div className="error-banner">{errorMessage}</div> : null}

      {activeTab === 'users' ? (
        <section className="surface-card">
          {usersQuery.isLoading ? (
            <div className="empty-state">Loading users...</div>
          ) : users.length === 0 ? (
            <div className="empty-state">No users found.</div>
          ) : (
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Wallet</th>
                    <th>Holdings</th>
                    <th>KYC</th>
                    <th>Farmer Badge</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((member) => (
                    <tr key={member.id}>
                      <td>
                        <p className="table-primary-text">{member.fullName}</p>
                        <p className="table-sub-text">{member.email}</p>
                      </td>
                      <td>{formatStatusLabel(member.role)}</td>
                      <td className="tabular-nums">
                        {formatNairaFull(member.walletBalanceKobo)}
                      </td>
                      <td className="tabular-nums">{member.holdingsCount}</td>
                      <td>
                        <span
                          className={`badge badge-${getStatusBadgeVariant(member.kycStatus)}`}
                        >
                          {formatStatusLabel(member.kycStatus)}
                        </span>
                      </td>
                      <td>
                        {member.farmerVerificationStatus ===
                        FarmerVerificationStatus.VERIFIED ? (
                          <span className="badge badge-green">
                            Verified Farmer
                          </span>
                        ) : member.farmerVerificationStatus ===
                          FarmerVerificationStatus.PENDING ? (
                          <span className="badge badge-gold">Pending</span>
                        ) : member.farmerVerificationStatus ===
                          FarmerVerificationStatus.REJECTED ? (
                          <span className="badge badge-red">Rejected</span>
                        ) : (
                          <span className="rail-text-sub">None</span>
                        )}
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`btn-secondary ${member.isActive ? 'btn-danger' : ''}`}
                          onClick={() =>
                            statusMutation.mutate({
                              userId: member.id,
                              isActive: !member.isActive,
                            })
                          }
                        >
                          {member.isActive ? 'Suspend' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : (
        <>
          <div className="filter-row">
            {APPLICATION_FILTERS.map((filter) => (
              <button
                key={filter.label}
                type="button"
                className={`filter-pill ${applicationFilter === filter.value ? 'filter-pill-active' : ''}`}
                onClick={() => setApplicationFilter(filter.value)}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <section className="surface-card">
            {applicationsQuery.isLoading ? (
              <div className="empty-state">Loading applications...</div>
            ) : applications.length === 0 ? (
              <div className="empty-state">
                No Verified Farmer applications match this filter yet.
              </div>
            ) : (
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Applicant</th>
                      <th>Location</th>
                      <th>Farm Size</th>
                      <th>Status</th>
                      <th>Submitted</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applications.map((application) => (
                      <tr key={application.id}>
                        <td>
                          <p className="table-primary-text">
                            {application.fullName}
                          </p>
                          <p className="table-sub-text">
                            {application.userEmail}
                          </p>
                        </td>
                        <td>
                          {application.townOrVillage}, {application.stateName}
                        </td>
                        <td>{application.farmSize}</td>
                        <td>
                          <span
                            className={`badge badge-${getStatusBadgeVariant(application.status)}`}
                          >
                            {application.status ===
                            FarmerVerificationStatus.VERIFIED
                              ? 'Approved'
                              : formatStatusLabel(application.status)}
                          </span>
                        </td>
                        <td style={{ color: 'var(--text-secondary)' }}>
                          {formatRelativeTime(application.createdAt)}
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => {
                              setReviewTarget(application);
                              setRejectionReason(
                                application.rejectionReason ?? '',
                              );
                            }}
                          >
                            Review
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      <ModalDialog
        title={`Farmer Application: ${reviewTarget?.fullName ?? ''}`}
        subtitle={reviewTarget?.userEmail}
        open={reviewTarget !== null}
        onClose={() => setReviewTarget(null)}
      >
        {reviewTarget ? (
          <div className="bento-stack">
            <div className="form-grid">
              <div>
                <span className="form-label">Phone Number</span>
                <p className="table-primary-text" style={{ marginTop: 2 }}>
                  {reviewTarget.phoneNumber}
                </p>
              </div>
              <div>
                <span className="form-label">ID Number</span>
                <p
                  className="table-primary-text tabular-nums"
                  style={{ marginTop: 2 }}
                >
                  {reviewTarget.idNumber}
                </p>
              </div>
              <div>
                <span className="form-label">Location</span>
                <p className="table-primary-text" style={{ marginTop: 2 }}>
                  {reviewTarget.townOrVillage}, {reviewTarget.stateName}
                </p>
              </div>
              <div>
                <span className="form-label">Farm Size</span>
                <p className="table-primary-text" style={{ marginTop: 2 }}>
                  {reviewTarget.farmSize}
                </p>
              </div>
              <div className="form-field-full">
                <span className="form-label">Crops / Livestock</span>
                <div className="filter-row" style={{ marginTop: 6 }}>
                  {reviewTarget.selectedCrops.map((crop) => (
                    <span key={crop} className="badge badge-muted">
                      {crop}
                    </span>
                  ))}
                </div>
              </div>
              <div className="form-field-full">
                <span className="form-label">Attached Photos</span>
                <div className="update-thumb-strip">
                  {reviewTarget.photoUrls.map((url) => (
                    <span key={url} className="badge badge-muted">
                      {url}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {reviewTarget.status === FarmerVerificationStatus.PENDING ? (
              <>
                <div className="form-field">
                  <label className="form-label" htmlFor="reject-reason">
                    Rejection Reason (required only if rejecting)
                  </label>
                  <textarea
                    id="reject-reason"
                    className="form-textarea"
                    placeholder="Explain what needs to be updated before resubmitting..."
                    value={rejectionReason}
                    onChange={(event) => setRejectionReason(event.target.value)}
                  />
                </div>
                <div className="modal-actions">
                  <button
                    type="button"
                    className="btn-secondary btn-danger"
                    disabled={reviewMutation.isPending}
                    onClick={() =>
                      reviewMutation.mutate({
                        applicationId: reviewTarget.id,
                        decision: 'REJECT',
                        rejectionReason,
                      })
                    }
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    className="btn-primary"
                    disabled={reviewMutation.isPending}
                    onClick={() =>
                      reviewMutation.mutate({
                        applicationId: reviewTarget.id,
                        decision: 'APPROVE',
                      })
                    }
                  >
                    Approve Verified Farmer
                  </button>
                </div>
              </>
            ) : (
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setReviewTarget(null)}
                >
                  Close
                </button>
              </div>
            )}
          </div>
        ) : null}
      </ModalDialog>
    </>
  );
}
