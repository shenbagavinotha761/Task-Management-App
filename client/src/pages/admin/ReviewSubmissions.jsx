import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import Modal from '../../components/Modal';
import { StatusBadge, PriorityBadge } from '../../components/Badge';
import SubmissionHistory from '../../components/SubmissionHistory';
import { CheckCircle2, XCircle, FileText, Paperclip, Send, Clock, User, AlertTriangle } from 'lucide-react';

const ReviewSubmissions = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Review modal state
  const [selectedSub, setSelectedSub] = useState(null);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Approve / Reject modal actions
  const [actionType, setActionType] = useState(''); // 'APPROVE' | 'REJECT'
  const [adminComment, setAdminComment] = useState('');
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchSubmissions = async () => {
    setLoading(true);
    try {
      const res = await API.get('/admin/submissions?status=PENDING');
      if (res.data.success) {
        setSubmissions(res.data.submissions);
      }
    } catch (err) {
      console.error('Fetch submissions error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const openReviewModal = async (sub) => {
    setSelectedSub(sub);
    setActionType('');
    setAdminComment('');
    setErrorMsg('');
    setLoadingHistory(true);
    try {
      const res = await API.get(`/admin/submissions/${sub._id}`);
      if (res.data.success) {
        setHistory(res.data.submissionHistory || []);
      }
    } catch (err) {
      console.error('Fetch submission detail error:', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleApprove = async () => {
    if (!selectedSub) return;
    setProcessing(true);
    setErrorMsg('');
    try {
      const res = await API.put(`/admin/submissions/${selectedSub._id}/approve`, {
        adminComment: adminComment || 'Work verified and approved by Admin.',
      });
      if (res.data.success) {
        setSelectedSub(null);
        fetchSubmissions();
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Approval failed');
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedSub) return;
    if (!adminComment.trim()) {
      setErrorMsg('Rejection reason is required so the user knows what to fix!');
      return;
    }

    setProcessing(true);
    setErrorMsg('');
    try {
      const res = await API.put(`/admin/submissions/${selectedSub._id}/reject`, {
        adminComment: adminComment.trim(),
      });
      if (res.data.success) {
        setSelectedSub(null);
        fetchSubmissions();
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Rejection failed');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="page-container">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#fff' }}>Review & Verify Submissions</h1>
        <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
          Inspect user submitted work, attachments, and approve to mark tasks COMPLETED or reject with revision instructions.
        </p>
      </div>

      {loading ? (
        <div className="spinner"></div>
      ) : submissions.length === 0 ? (
        <div className="card empty-state">
          <CheckCircle2 size={48} color="#10b981" />
          <h3 style={{ fontSize: '1.1rem', color: '#fff', marginTop: '0.5rem' }}>No Submissions Awaiting Review</h3>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>All user work submissions have been reviewed!</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '1.25rem' }}>
          {submissions.map((sub) => (
            <div key={sub._id} className="card" style={{ marginBottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', border: '1px solid rgba(168, 85, 247, 0.4)' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <span className="status-badge AWAITING_REVIEW">Awaiting Review</span>
                  <PriorityBadge priority={sub.taskId?.priority} />
                </div>

                <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: '#fff', marginBottom: '0.4rem' }}>
                  {sub.taskId?.title}
                </h3>

                <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <User size={14} color="#06b6d4" /> Submitted by: <strong style={{ color: '#fff' }}>{sub.userId?.name}</strong>
                </div>

                <div style={{ background: '#0f172a', padding: '0.85rem', borderRadius: '8px', border: '1px solid #1e293b', marginBottom: '1rem' }}>
                  <strong style={{ fontSize: '0.8rem', color: '#818cf8' }}>Work Summary (Submission #{sub.submissionNumber}):</strong>
                  <p style={{ fontSize: '0.85rem', color: '#e2e8f0', marginTop: '0.2rem', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {sub.workSummary}
                  </p>
                </div>

                {sub.attachment && (
                  <div style={{ marginBottom: '0.75rem' }}>
                    <a
                      href={`http://localhost:5000${sub.attachment}`}
                      target="_blank"
                      rel="noreferrer"
                      style={{ fontSize: '0.8rem', color: '#818cf8', display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontWeight: '600' }}
                    >
                      <Paperclip size={14} /> Attachment File Included
                    </a>
                  </div>
                )}
              </div>

              <div style={{ borderTop: '1px solid #1e293b', paddingTop: '0.75rem', marginTop: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                  {new Date(sub.submittedAt).toLocaleDateString()}
                </span>
                <button onClick={() => openReviewModal(sub)} className="btn btn-primary btn-sm" style={{ background: '#a855f7' }}>
                  <Send size={14} /> Inspect & Verify →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Review & Verification Modal */}
      {selectedSub && (
        <Modal
          isOpen={!!selectedSub}
          onClose={() => setSelectedSub(null)}
          title={`Review Submission #${selectedSub.submissionNumber} - ${selectedSub.taskId?.title}`}
        >
          {errorMsg && <div className="alert-banner danger">{errorMsg}</div>}

          {/* Submission Details */}
          <div style={{ marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.75rem', fontSize: '0.85rem', color: '#94a3b8' }}>
              <div>User: <strong style={{ color: '#fff' }}>{selectedSub.userId?.name}</strong> ({selectedSub.userId?.email})</div>
              <div>Submitted: <strong style={{ color: '#fff' }}>{new Date(selectedSub.submittedAt).toLocaleString()}</strong></div>
            </div>

            <div style={{ background: '#0f172a', padding: '1rem', borderRadius: '8px', border: '1px solid #334155', marginBottom: '1rem' }}>
              <h4 style={{ fontSize: '0.85rem', fontWeight: '700', color: '#c084fc', marginBottom: '0.4rem' }}>Work Description / Summary:</h4>
              <p style={{ fontSize: '0.9rem', color: '#fff', whiteSpace: 'pre-line' }}>{selectedSub.workSummary}</p>

              {selectedSub.completionNotes && (
                <div style={{ marginTop: '0.75rem', borderTop: '1px solid #1e293b', paddingTop: '0.5rem', fontSize: '0.85rem', color: '#cbd5e1' }}>
                  <strong>Completion Notes:</strong> {selectedSub.completionNotes}
                </div>
              )}
            </div>

            {selectedSub.attachment && (
              <div style={{ marginBottom: '1rem' }}>
                <a
                  href={`http://localhost:5000${selectedSub.attachment}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline btn-sm"
                  style={{ color: '#818cf8', borderColor: '#818cf8' }}
                >
                  <Paperclip size={16} /> Open & Download Uploaded Proof / Screenshot
                </a>
              </div>
            )}
          </div>

          {/* Submission History */}
          <div style={{ marginBottom: '1.25rem' }}>
            <h4 style={{ fontSize: '0.9rem', fontWeight: '700', color: '#fff', marginBottom: '0.5rem' }}>
              Full Submission History for this Task ({history.length} total):
            </h4>
            {loadingHistory ? (
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Loading history...</div>
            ) : (
              <SubmissionHistory submissions={history} />
            )}
          </div>

          {/* Verification Decision Form */}
          <div style={{ background: '#1e293b', padding: '1.25rem', borderRadius: '10px', border: '1px solid #334155', marginTop: '1.25rem' }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: '800', color: '#fff', marginBottom: '0.75rem' }}>
              Admin Verification Action
            </h4>

            <div className="form-group">
              <label className="form-label">
                Admin Comment / Feedback <span style={{ color: actionType === 'REJECT' ? '#ef4444' : '#94a3b8' }}>{actionType === 'REJECT' ? '(Required for Rejection)' : '(Optional)'}</span>
              </label>
              <textarea
                className="form-control"
                rows="3"
                placeholder={
                  actionType === 'REJECT'
                    ? 'State clear rejection reason. e.g. "Login form validation is incomplete. Please add email and password validation."'
                    : 'Add feedback or approval notes...'
                }
                value={adminComment}
                onChange={(e) => setAdminComment(e.target.value)}
              ></textarea>
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
              <button
                type="button"
                onClick={() => setActionType('REJECT')}
                className={`btn btn-danger ${actionType === 'REJECT' ? '' : 'btn-outline'}`}
                style={{ flex: 1 }}
              >
                <XCircle size={18} /> REJECT (Request Revision)
              </button>
              <button
                type="button"
                onClick={() => setActionType('APPROVE')}
                className={`btn btn-success ${actionType === 'APPROVE' ? '' : 'btn-outline'}`}
                style={{ flex: 1 }}
              >
                <CheckCircle2 size={18} /> APPROVE (Mark Completed)
              </button>
            </div>

            {actionType === 'APPROVE' && (
              <div style={{ marginTop: '1rem', textAlign: 'right' }}>
                <button onClick={handleApprove} className="btn btn-success" disabled={processing} style={{ width: '100%' }}>
                  {processing ? 'Approving...' : 'Confirm APPROVE & Mark Task COMPLETED'}
                </button>
              </div>
            )}

            {actionType === 'REJECT' && (
              <div style={{ marginTop: '1rem', textAlign: 'right' }}>
                <button onClick={handleReject} className="btn btn-danger" disabled={processing} style={{ width: '100%' }}>
                  {processing ? 'Rejecting...' : 'Confirm REJECT & Send Back with Reason'}
                </button>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ReviewSubmissions;
