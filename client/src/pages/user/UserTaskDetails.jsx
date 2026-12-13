import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../../services/api';
import { StatusBadge, PriorityBadge } from '../../components/Badge';
import ProgressBar from '../../components/ProgressBar';
import Modal from '../../components/Modal';
import ActivityTimeline from '../../components/ActivityTimeline';
import SubmissionHistory from '../../components/SubmissionHistory';
import ProtectedAttachment from '../../components/ProtectedAttachment';
import {
  PlayCircle,
  Edit3,
  Send,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Paperclip,
  Calendar,
  User,
  FileText,
} from 'lucide-react';

const UserTaskDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [taskData, setTaskData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Progress update state
  const [progressVal, setProgressVal] = useState(0);
  const [progressComment, setProgressComment] = useState('');
  const [updatingProgress, setUpdatingProgress] = useState(false);
  const [progressSuccessMsg, setProgressSuccessMsg] = useState('');

  // Submission modal state
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [workSummary, setWorkSummary] = useState('');
  const [completionNotes, setCompletionNotes] = useState('');
  const [additionalComments, setAdditionalComments] = useState('');
  const [fileAttachment, setFileAttachment] = useState(null);
  const [submittingWork, setSubmittingWork] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const fetchTaskDetails = async () => {
    try {
      const res = await API.get(`/tasks/${id}`);
      if (res.data.success) {
        setTaskData(res.data);
        setProgressVal(res.data.task.progress || 0);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load task details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTaskDetails();
  }, [id]);

  if (loading) return <div className="spinner"></div>;
  if (error) return <div className="page-container alert-banner danger">{error}</div>;
  if (!taskData) return null;

  const { task, submissions, activities } = taskData;

  // Handle Start Task
  const handleStartTask = async () => {
    try {
      const res = await API.put(`/tasks/${id}/start`);
      if (res.data.success) {
        fetchTaskDetails();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error starting task');
    }
  };

  // Handle Update Progress
  const handleUpdateProgress = async (e) => {
    e.preventDefault();
    setUpdatingProgress(true);
    setProgressSuccessMsg('');
    try {
      const res = await API.put(`/tasks/${id}/progress`, {
        progress: progressVal,
        progressComment,
      });
      if (res.data.success) {
        setProgressSuccessMsg('Progress updated successfully!');
        setProgressComment('');
        fetchTaskDetails();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating progress');
    } finally {
      setUpdatingProgress(false);
    }
  };

  // Handle Submit for Review
  const handleSubmitWork = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!workSummary) {
      setSubmitError('Work summary is required for submission');
      return;
    }

    setSubmittingWork(true);
    try {
      const formData = new FormData();
      formData.append('workSummary', workSummary);
      formData.append('completionNotes', completionNotes);
      formData.append('additionalComments', additionalComments);
      if (fileAttachment) {
        formData.append('attachment', fileAttachment);
      }

      const res = await API.post(`/tasks/${id}/submit`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        setShowSubmitModal(false);
        fetchTaskDetails();
      }
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Submission failed');
    } finally {
      setSubmittingWork(false);
    }
  };

  // Find latest rejection submission if rejected
  const latestRejection = submissions?.find((s) => s.reviewStatus === 'REJECTED');

  return (
    <div className="page-container">
      {/* Header */}
      <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <StatusBadge status={task.status} />
            <PriorityBadge priority={task.priority} />
            <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Category: {task.category}</span>
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#fff' }}>{task.title}</h1>
        </div>

        {/* Dynamic Workflow Status Buttons */}
        <div>
          {task.status === 'ASSIGNED' && (
            <button onClick={handleStartTask} className="btn btn-success">
              <PlayCircle size={18} /> Start Task
            </button>
          )}

          {(task.status === 'IN_PROGRESS' || task.status === 'REJECTED') && (
            <button onClick={() => setShowSubmitModal(true)} className="btn btn-primary">
              <Send size={18} /> Submit for Admin Review
            </button>
          )}

          {task.status === 'AWAITING_REVIEW' && (
            <div className="status-badge AWAITING_REVIEW" style={{ padding: '0.6rem 1rem', fontSize: '0.9rem' }}>
              <Clock size={16} /> Waiting for Admin Review
            </div>
          )}

          {task.status === 'COMPLETED' && (
            <div className="status-badge COMPLETED" style={{ padding: '0.6rem 1rem', fontSize: '0.9rem' }}>
              <CheckCircle2 size={16} /> Task Completed & Approved
            </div>
          )}
        </div>
      </div>

      {/* Rejection Feedback Banner if Status = REJECTED */}
      {task.status === 'REJECTED' && latestRejection && (
        <div className="alert-banner danger">
          <AlertTriangle size={24} style={{ flexShrink: 0 }} />
          <div>
            <div style={{ fontWeight: '800', fontSize: '1rem', color: '#f87171' }}>
              Task Needs Revision (Submission Rejected)
            </div>
            <div style={{ fontSize: '0.9rem', marginTop: '0.2rem', color: '#fca5a5' }}>
              <strong>Admin Rejection Reason:</strong> "{latestRejection.adminComment}"
            </div>
            <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.4rem' }}>
              Please make the requested changes in your work, update progress if necessary, and click "Submit for Admin Review" to resubmit.
            </div>
          </div>
        </div>
      )}

      {/* Grid: Task Info & Progress Update */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* Task Details Card */}
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: '1rem' }}>
            <FileText size={18} color="#6366f1" /> Task Overview & Requirements
          </h3>

          <div style={{ fontSize: '0.95rem', color: '#cbd5e1', marginBottom: '1.25rem', whiteSpace: 'pre-line', lineHeight: '1.6' }}>
            {task.description}
          </div>

          {task.requirements && (
            <div style={{ background: '#0f172a', padding: '1rem', borderRadius: '8px', borderLeft: '4px solid #6366f1', marginBottom: '1rem' }}>
              <strong style={{ color: '#fff', fontSize: '0.85rem' }}>Task Requirements:</strong>
              <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '0.3rem', whiteSpace: 'pre-line' }}>
                {task.requirements}
              </div>
            </div>
          )}

          {task.expectedOutput && (
            <div style={{ background: '#0f172a', padding: '1rem', borderRadius: '8px', borderLeft: '4px solid #06b6d4', marginBottom: '1rem' }}>
              <strong style={{ color: '#fff', fontSize: '0.85rem' }}>Expected Output:</strong>
              <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '0.3rem', whiteSpace: 'pre-line' }}>
                {task.expectedOutput}
              </div>
            </div>
          )}

          {task.attachment && (
            <div style={{ marginTop: '0.5rem' }}>
              <ProtectedAttachment
                attachment={task.attachment}
                className="btn btn-outline btn-sm"
              >
                <Paperclip size={14} /> Download Task Reference File
              </ProtectedAttachment>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1.25rem', borderTop: '1px solid #1e293b', paddingTop: '1rem', fontSize: '0.8rem', color: '#94a3b8' }}>
            <div>
              <Calendar size={14} style={{ verticalAlign: 'middle', marginRight: '0.3rem' }} />
              Start Date: {new Date(task.startDate).toLocaleDateString()}
            </div>
            <div>
              <Calendar size={14} style={{ verticalAlign: 'middle', marginRight: '0.3rem' }} />
              Due Date: {new Date(task.dueDate).toLocaleDateString()}
            </div>
            <div>
              <User size={14} style={{ verticalAlign: 'middle', marginRight: '0.3rem' }} />
              Assigned By: {task.assignedBy?.name}
            </div>
          </div>
        </div>

        {/* Update Progress Card */}
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: '1rem' }}>
            <Edit3 size={18} color="#f59e0b" /> Task Progress Control
          </h3>

          <div style={{ marginBottom: '1.25rem' }}>
            <ProgressBar progress={task.progress} isCompleted={task.status === 'COMPLETED'} />
          </div>

          {(task.status === 'IN_PROGRESS' || task.status === 'REJECTED' || task.status === 'ASSIGNED') && (
            <form onSubmit={handleUpdateProgress}>
              <div className="form-group">
                <label className="form-label">
                  Set Progress Percentage: <strong style={{ color: '#818cf8' }}>{progressVal}%</strong>
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={progressVal}
                  onChange={(e) => setProgressVal(e.target.value)}
                  style={{ width: '100%', accentColor: '#6366f1', height: '6px', cursor: 'pointer' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#64748b' }}>
                  <span>0%</span>
                  <span>25%</span>
                  <span>50%</span>
                  <span>75%</span>
                  <span>100%</span>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Progress Note / Comment (Optional)</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Completed UI validation, starting backend endpoints integration..."
                  value={progressComment}
                  onChange={(e) => setProgressComment(e.target.value)}
                />
              </div>

              {progressSuccessMsg && (
                <div style={{ color: '#34d399', fontSize: '0.85rem', marginBottom: '0.5rem', fontWeight: '600' }}>
                  ✓ {progressSuccessMsg}
                </div>
              )}

              <button type="submit" className="btn btn-outline" style={{ width: '100%' }} disabled={updatingProgress}>
                {updatingProgress ? 'Updating...' : 'Save Progress Update'}
              </button>
            </form>
          )}

          {task.status === 'AWAITING_REVIEW' && (
            <div className="alert-banner info" style={{ margin: 0, fontSize: '0.85rem' }}>
              Task progress updates disabled while work is Awaiting Admin Review.
            </div>
          )}

          {task.status === 'COMPLETED' && (
            <div className="alert-banner info" style={{ margin: 0, fontSize: '0.85rem' }}>
              Task is 100% Completed & Approved by Admin!
            </div>
          )}
        </div>
      </div>

      {/* Grid: Submissions History & Activity Timeline */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
        {/* Submissions History */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Send size={18} color="#a855f7" /> Work Submissions History
            </h3>
          </div>
          <SubmissionHistory submissions={submissions} />
        </div>

        {/* Activity Timeline */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Clock size={18} color="#06b6d4" /> Task Activity Timeline
            </h3>
          </div>
          <ActivityTimeline activities={activities} />
        </div>
      </div>

      {/* Submit Work Modal */}
      <Modal
        isOpen={showSubmitModal}
        onClose={() => setShowSubmitModal(false)}
        title="Submit Work for Admin Review"
        footer={
          <>
            <button onClick={() => setShowSubmitModal(false)} className="btn btn-outline btn-sm">
              Cancel
            </button>
            <button onClick={handleSubmitWork} className="btn btn-primary btn-sm" disabled={submittingWork}>
              {submittingWork ? 'Submitting...' : 'Submit Work'}
            </button>
          </>
        }
      >
        {submitError && <div className="alert-banner danger">{submitError}</div>}

        <form onSubmit={handleSubmitWork}>
          <div className="form-group">
            <label className="form-label">
              Work Summary <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <textarea
              className="form-control"
              rows="3"
              placeholder="Summarize the work you completed for this task..."
              value={workSummary}
              onChange={(e) => setWorkSummary(e.target.value)}
              required
            ></textarea>
          </div>

          <div className="form-group">
            <label className="form-label">Completion Notes / Steps Taken</label>
            <textarea
              className="form-control"
              rows="2"
              placeholder="e.g. Added input validations, tested edge cases..."
              value={completionNotes}
              onChange={(e) => setCompletionNotes(e.target.value)}
            ></textarea>
          </div>

          <div className="form-group">
            <label className="form-label">Upload Proof Screenshot / Document File (Optional)</label>
            <input
              type="file"
              className="form-control"
              onChange={(e) => setFileAttachment(e.target.files[0])}
            />
            <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.3rem' }}>
              Allowed: images (png, jpg), pdf, zip, txt (Max 10MB)
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Additional Comments for Admin</label>
            <input
              type="text"
              className="form-control"
              placeholder="Any notes or links for the Admin reviewer..."
              value={additionalComments}
              onChange={(e) => setAdditionalComments(e.target.value)}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default UserTaskDetails;
