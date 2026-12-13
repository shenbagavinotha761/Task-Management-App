import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../services/api';
import StatCard from '../../components/StatCard';
import { StatusBadge, PriorityBadge } from '../../components/Badge';
import ProgressBar from '../../components/ProgressBar';
import {
  Users,
  UserCheck,
  ListTodo,
  Clock,
  PlayCircle,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  PlusCircle,
  Send,
  Activity as ActivityIcon,
} from 'lucide-react';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      const res = await API.get('/admin/dashboard');
      if (res.data.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Fetch admin dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) return <div className="spinner"></div>;
  if (!data) return null;

  const { metrics, awaitingReviewList, overdueList, recentlyAssigned, recentActivities } = data;

  return (
    <div className="page-container">
      {/* Top Header */}
      <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#fff' }}>Admin Dashboard</h1>
          <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginTop: '0.2rem' }}>
            System overview, task verification queues, user statistics & recent activities.
          </p>
        </div>

        <Link to="/admin/create-task" className="btn btn-primary">
          <PlusCircle size={18} /> Create & Assign Task
        </Link>
      </div>

      {/* Primary Metrics Grid (10 required counters) */}
      <div className="stats-grid">
        <StatCard title="Total Users" count={metrics.totalUsers} icon={Users} color="#6366f1" />
        <StatCard title="Active Users" count={metrics.activeUsers} icon={UserCheck} color="#06b6d4" />
        <StatCard title="Assigned Tasks" count={metrics.totalAssignedTasks} icon={ListTodo} color="#3b82f6" />
        <StatCard title="Pending" count={metrics.pendingTasks} icon={Clock} color="#94a3b8" />
        <StatCard title="In Progress" count={metrics.inProgressTasks} icon={PlayCircle} color="#f59e0b" />
        <StatCard title="Awaiting Review" count={metrics.awaitingReviewTasks} icon={Send} color="#a855f7" />
        <StatCard title="Completed" count={metrics.completedTasks} icon={CheckCircle2} color="#10b981" />
        <StatCard title="Rejected" count={metrics.rejectedTasks} icon={XCircle} color="#ef4444" />
        <StatCard title="Overdue" count={metrics.overdueTasks} icon={AlertTriangle} color="#dc2626" />
        <StatCard title="Overall Completion" count={`${metrics.completionPercentage}%`} icon={CheckCircle2} color="#34d399" />
      </div>

      {/* Critical Action Banner if Tasks Awaiting Review */}
      {metrics.awaitingReviewTasks > 0 && (
        <div className="alert-banner info" style={{ background: 'rgba(168, 85, 247, 0.15)', border: '1px solid rgba(168, 85, 247, 0.4)' }}>
          <Send size={24} color="#c084fc" style={{ flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: '800', fontSize: '1rem', color: '#fff' }}>
              Verification Needed: {metrics.awaitingReviewTasks} Task Submission(s) Awaiting Review!
            </div>
            <div style={{ fontSize: '0.85rem', color: '#cbd5e1', marginTop: '0.2rem' }}>
              Users have completed work and submitted proof for verification. Review submissions to Approve or Reject.
            </div>
          </div>
          <Link to="/admin/reviews" className="btn btn-primary btn-sm" style={{ background: '#a855f7' }}>
            Review Queue →
          </Link>
        </div>
      )}

      {/* Grid Layout: Submissions Awaiting Review & Overdue Tasks */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* Tasks Awaiting Review */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Send size={18} color="#a855f7" /> Tasks Awaiting Admin Verification
            </h3>
            <Link to="/admin/reviews" style={{ fontSize: '0.8rem', color: '#818cf8', fontWeight: '600' }}>
              View Queue
            </Link>
          </div>

          {awaitingReviewList.length === 0 ? (
            <div className="empty-state">No submissions currently awaiting review.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {awaitingReviewList.map((sub) => (
                <div
                  key={sub._id}
                  style={{
                    background: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '10px',
                    padding: '0.9rem 1.1rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#fff' }}>
                      {sub.taskId?.title}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.2rem' }}>
                      Submitted by: <strong style={{ color: '#fff' }}>{sub.userId?.name}</strong> • {new Date(sub.submittedAt).toLocaleTimeString()}
                    </div>
                  </div>
                  <Link to="/admin/reviews" className="btn btn-primary btn-sm" style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}>
                    Verify →
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Overdue Tasks Alert */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <AlertTriangle size={18} color="#ef4444" /> Overdue Tasks Alert
            </h3>
            <Link to="/admin/tasks?overdue=true" style={{ fontSize: '0.8rem', color: '#818cf8', fontWeight: '600' }}>
              View All
            </Link>
          </div>

          {overdueList.length === 0 ? (
            <div className="empty-state">No overdue tasks! 🎉</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {overdueList.map((t) => (
                <div
                  key={t._id}
                  style={{
                    background: '#0f172a',
                    border: '1px solid rgba(239, 68, 68, 0.4)',
                    borderRadius: '10px',
                    padding: '0.9rem 1.1rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#f87171' }}>{t.title}</div>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.2rem' }}>
                      Assigned to: {t.assignedTo?.name} • Due: {new Date(t.dueDate).toLocaleDateString()}
                    </div>
                  </div>
                  <StatusBadge status={t.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Grid Layout: Recently Assigned Tasks & Recent User Activity */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '1.5rem' }}>
        {/* Recently Assigned Tasks */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <ListTodo size={18} color="#6366f1" /> Recently Assigned Tasks
            </h3>
            <Link to="/admin/tasks" style={{ fontSize: '0.8rem', color: '#818cf8', fontWeight: '600' }}>
              All Tasks
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {recentlyAssigned.map((t) => (
              <Link
                key={t._id}
                to={`/admin/tasks/${t._id}`}
                style={{
                  background: '#0f172a',
                  border: '1px solid #1e293b',
                  borderRadius: '10px',
                  padding: '0.85rem 1rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#fff' }}>{t.title}</div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.2rem' }}>
                    Assigned to: {t.assignedTo?.name} • Priority: <PriorityBadge priority={t.priority} />
                  </div>
                </div>
                <StatusBadge status={t.status} />
              </Link>
            ))}
          </div>
        </div>

        {/* Recent User Activity Feed */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <ActivityIcon size={18} color="#06b6d4" /> Recent User Activity Log
            </h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '360px', overflowY: 'auto' }}>
            {recentActivities.map((act) => (
              <div
                key={act._id}
                style={{
                  fontSize: '0.85rem',
                  color: '#cbd5e1',
                  borderBottom: '1px solid #1e293b',
                  paddingBottom: '0.6rem',
                }}
              >
                <div style={{ fontWeight: '600', color: '#fff' }}>{act.description}</div>
                <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.2rem' }}>
                  {new Date(act.createdAt).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
