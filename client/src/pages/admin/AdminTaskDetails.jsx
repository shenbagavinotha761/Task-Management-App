import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../../services/api';
import { StatusBadge, PriorityBadge } from '../../components/Badge';
import ProgressBar from '../../components/ProgressBar';
import ActivityTimeline from '../../components/ActivityTimeline';
import SubmissionHistory from '../../components/SubmissionHistory';
import { FileText, User, Calendar, Paperclip, ArrowLeft, Send, CheckCircle2 } from 'lucide-react';

const AdminTaskDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [taskData, setTaskData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDetails = async () => {
    try {
      const res = await API.get(`/admin/tasks/${id}`);
      if (res.data.success) {
        setTaskData(res.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load task details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  if (loading) return <div className="spinner"></div>;
  if (error) return <div className="page-container alert-banner danger">{error}</div>;
  if (!taskData) return null;

  const { task, submissions, activities } = taskData;

  return (
    <div className="page-container">
      <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <StatusBadge status={task.status} />
            <PriorityBadge priority={task.priority} />
            <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Category: {task.category}</span>
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#fff' }}>{task.title}</h1>
        </div>

        <button onClick={() => navigate('/admin/tasks')} className="btn btn-outline btn-sm">
          <ArrowLeft size={16} /> Back to All Tasks
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* Task Details */}
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: '1rem' }}>
            <FileText size={18} color="#6366f1" /> Task Details
          </h3>

          <p style={{ color: '#cbd5e1', fontSize: '0.95rem', marginBottom: '1.25rem', whiteSpace: 'pre-line' }}>
            {task.description}
          </p>

          {task.requirements && (
            <div style={{ background: '#0f172a', padding: '0.85rem', borderRadius: '8px', borderLeft: '3px solid #6366f1', marginBottom: '1rem' }}>
              <strong style={{ color: '#fff', fontSize: '0.85rem' }}>Requirements:</strong>
              <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '0.2rem', whiteSpace: 'pre-line' }}>{task.requirements}</div>
            </div>
          )}

          {task.expectedOutput && (
            <div style={{ background: '#0f172a', padding: '0.85rem', borderRadius: '8px', borderLeft: '3px solid #06b6d4', marginBottom: '1rem' }}>
              <strong style={{ color: '#fff', fontSize: '0.85rem' }}>Expected Output:</strong>
              <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '0.2rem', whiteSpace: 'pre-line' }}>{task.expectedOutput}</div>
            </div>
          )}

          <div style={{ borderTop: '1px solid #1e293b', paddingTop: '0.85rem', marginTop: '1rem', fontSize: '0.85rem', color: '#94a3b8' }}>
            <div><User size={14} style={{ verticalAlign: 'middle', marginRight: '0.3rem' }} /> Assigned To: <strong style={{ color: '#fff' }}>{task.assignedTo?.name}</strong> ({task.assignedTo?.email})</div>
            <div style={{ marginTop: '0.3rem' }}><Calendar size={14} style={{ verticalAlign: 'middle', marginRight: '0.3rem' }} /> Due Date: {new Date(task.dueDate).toLocaleDateString()}</div>
          </div>
        </div>

        {/* Status & Review Action Link */}
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: '1rem' }}>
            <CheckCircle2 size={18} color="#10b981" /> Task Status & Review Action
          </h3>

          <div style={{ marginBottom: '1.25rem' }}>
            <ProgressBar progress={task.progress} isCompleted={task.status === 'COMPLETED'} />
          </div>

          {task.status === 'AWAITING_REVIEW' && (
            <div className="alert-banner info" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ fontWeight: '700' }}>This task has a submission awaiting your review!</div>
              <button onClick={() => navigate('/admin/reviews')} className="btn btn-primary btn-sm">
                <Send size={16} /> Open Review Queue →
              </button>
            </div>
          )}

          {task.status === 'COMPLETED' && (
            <div className="alert-banner info">
              Task was approved by Admin on {task.completedAt ? new Date(task.completedAt).toLocaleDateString() : 'N/A'}.
            </div>
          )}

          {task.status === 'REJECTED' && (
            <div className="alert-banner danger">
              Submission rejected by Admin. Task is currently back in In Progress state for user revision.
            </div>
          )}
        </div>
      </div>

      {/* Submissions & Timeline Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Send size={18} color="#a855f7" /> Work Submissions History
            </h3>
          </div>
          <SubmissionHistory submissions={submissions} />
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Activity Timeline</h3>
          </div>
          <ActivityTimeline activities={activities} />
        </div>
      </div>
    </div>
  );
};

export default AdminTaskDetails;
