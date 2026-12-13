import React from 'react';
import { FileText, Paperclip, CheckCircle2, XCircle, Clock, AlertTriangle } from 'lucide-react';
import ProtectedAttachment from './ProtectedAttachment';

const SubmissionHistory = ({ submissions = [] }) => {
  if (!submissions || submissions.length === 0) {
    return <div style={{ color: '#64748b', fontSize: '0.9rem', fontStyle: 'italic' }}>No submissions made yet.</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {submissions.map((sub) => {
        const isApproved = sub.reviewStatus === 'APPROVED';
        const isRejected = sub.reviewStatus === 'REJECTED';

        return (
          <div
            key={sub._id}
            style={{
              background: '#0f172a',
              border: `1px solid ${isApproved ? 'rgba(16, 185, 129, 0.4)' : isRejected ? 'rgba(239, 68, 68, 0.4)' : '#334155'}`,
              borderRadius: '12px',
              padding: '1.25rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', borderBottom: '1px solid #1e293b', paddingBottom: '0.5rem' }}>
              <div style={{ fontWeight: '700', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileText size={18} color="#6366f1" />
                Submission #{sub.submissionNumber}
              </div>
              <div>
                {isApproved && (
                  <span className="status-badge COMPLETED" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                    <CheckCircle2 size={14} /> Approved
                  </span>
                )}
                {isRejected && (
                  <span className="status-badge REJECTED" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                    <XCircle size={14} /> Rejected
                  </span>
                )}
                {!isApproved && !isRejected && (
                  <span className="status-badge AWAITING_REVIEW" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Clock size={14} /> Awaiting Review
                  </span>
                )}
              </div>
            </div>

            <div style={{ fontSize: '0.9rem', color: '#e2e8f0', marginBottom: '0.75rem' }}>
              <strong>Work Summary:</strong>
              <p style={{ marginTop: '0.2rem', color: '#cbd5e1', whiteSpace: 'pre-line' }}>{sub.workSummary}</p>
            </div>

            {sub.completionNotes && (
              <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '0.75rem' }}>
                <strong>Completion Notes:</strong> {sub.completionNotes}
              </div>
            )}

            {sub.attachment && (
              <div style={{ marginBottom: '0.75rem' }}>
                <ProtectedAttachment
                  attachment={sub.attachment}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    background: 'rgba(99, 102, 241, 0.15)',
                    color: '#818cf8',
                    padding: '0.4rem 0.8rem',
                    borderRadius: '6px',
                    fontSize: '0.8rem',
                    fontWeight: '600',
                  }}
                >
                  <Paperclip size={14} /> View Attachment Proof
                </ProtectedAttachment>
              </div>
            )}

            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
              Submitted on: {new Date(sub.submittedAt).toLocaleString()}
            </div>

            {/* Admin Rejection / Feedback box */}
            {sub.adminComment && (
              <div
                style={{
                  marginTop: '1rem',
                  padding: '0.85rem 1rem',
                  borderRadius: '8px',
                  background: isRejected ? 'rgba(239, 68, 68, 0.12)' : 'rgba(16, 185, 129, 0.12)',
                  borderLeft: `4px solid ${isRejected ? '#ef4444' : '#10b981'}`,
                }}
              >
                <div style={{ fontWeight: '700', fontSize: '0.85rem', color: isRejected ? '#fca5a5' : '#6ee7b7', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.2rem' }}>
                  {isRejected ? <AlertTriangle size={16} /> : <CheckCircle2 size={16} />}
                  Admin Feedback {sub.reviewedBy?.name ? `(${sub.reviewedBy.name})` : ''}:
                </div>
                <div style={{ fontSize: '0.85rem', color: isRejected ? '#f87171' : '#a7f3d0' }}>
                  {sub.adminComment}
                </div>
                {sub.reviewedAt && (
                  <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '0.3rem' }}>
                    Reviewed on: {new Date(sub.reviewedAt).toLocaleString()}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default SubmissionHistory;
