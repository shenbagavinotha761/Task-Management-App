import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import API from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import StatCard from '../../components/StatCard';
import { StatusBadge, PriorityBadge } from '../../components/Badge';
import ProgressBar from '../../components/ProgressBar';
import {
  ListTodo,
  Clock,
  PlayCircle,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  Calendar,
  Sparkles,
} from 'lucide-react';

const UserDashboard = () => {
  const { user } = useContext(AuthContext);
  const [data, setData] = useState({ tasks: [], summary: {} });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await API.get('/tasks/my');
        if (res.data.success) {
          setData(res.data);
        }
      } catch (err) {
        console.error('Fetch dashboard error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <div className="spinner"></div>;

  const { summary, tasks } = data;
  const completionRate = summary.completionRate || 0;

  // Filter today's tasks & upcoming deadlines
  const now = new Date();
  const upcomingTasks = tasks
    .filter((t) => t.status !== 'COMPLETED')
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5);

  const rejectedTasks = tasks.filter((t) => t.status === 'REJECTED');

  return (
    <div className="page-container">
      {/* Header Greeting */}
      <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#fff' }}>
            Welcome back, {user?.name}! 👋
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            Here is your personal task assignment & work verification overview.
          </p>
        </div>

        <Link to="/my-tasks" className="btn btn-primary">
          <ListTodo size={18} /> View All My Tasks
        </Link>
      </div>

      {/* Rejection Alert Banner if any task needs revision */}
      {rejectedTasks.length > 0 && (
        <div className="alert-banner danger">
          <AlertTriangle size={24} style={{ flexShrink: 0 }} />
          <div>
            <div style={{ fontWeight: '700', fontSize: '0.95rem' }}>
              Action Required: You have {rejectedTasks.length} task(s) needing revision!
            </div>
            <div style={{ fontSize: '0.85rem', marginTop: '0.2rem' }}>
              Admin rejected previous submission. Please check rejection feedback, fix the work, and submit again.
            </div>
            <div style={{ marginTop: '0.5rem' }}>
              <Link to={`/tasks/${rejectedTasks[0]._id}`} className="btn btn-danger btn-sm">
                Open Task needing revision →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Personal Progress Bar Indicator */}
      <div className="card" style={{ background: 'linear-gradient(135deg, #111827, #1e1b4b)', border: '1px solid rgba(99, 102, 241, 0.3)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <div style={{ fontWeight: '700', fontSize: '1rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles size={20} color="#818cf8" />
            Overall Task Completion Rate
          </div>
          <div style={{ fontSize: '1.25rem', fontWeight: '800', color: '#818cf8' }}>
            {completionRate}%
          </div>
        </div>
        <ProgressBar progress={completionRate} isCompleted={completionRate === 100} />
      </div>

      {/* Summary Stat Cards */}
      <div className="stats-grid">
        <StatCard title="Assigned Tasks" count={summary.totalAssigned || 0} icon={ListTodo} color="#6366f1" />
        <StatCard title="Pending" count={summary.pendingCount || 0} icon={Clock} color="#3b82f6" />
        <StatCard title="In Progress" count={summary.inProgressCount || 0} icon={PlayCircle} color="#f59e0b" />
        <StatCard title="Awaiting Review" count={summary.awaitingReviewCount || 0} icon={Clock} color="#a855f7" />
        <StatCard title="Completed" count={summary.completedCount || 0} icon={CheckCircle2} color="#10b981" />
        <StatCard title="Rejected / Fixes" count={summary.rejectedCount || 0} icon={XCircle} color="#ef4444" />
        <StatCard title="Overdue Tasks" count={summary.overdueCount || 0} icon={AlertTriangle} color="#dc2626" />
      </div>

      {/* Grid: Upcoming Deadlines & Recent Assigned Tasks */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
        {/* Upcoming Deadlines */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Calendar size={18} color="#06b6d4" /> Upcoming Deadlines
            </h3>
            <Link to="/my-tasks" style={{ fontSize: '0.8rem', color: '#818cf8', fontWeight: '600' }}>
              View All
            </Link>
          </div>

          {upcomingTasks.length === 0 ? (
            <div className="empty-state">No pending deadlines 🎉</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {upcomingTasks.map((t) => (
                <Link
                  key={t._id}
                  to={`/tasks/${t._id}`}
                  style={{
                    background: '#0f172a',
                    border: '1px solid #1e293b',
                    borderRadius: '10px',
                    padding: '0.85rem 1rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#fff' }}>{t.title}</div>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.2rem' }}>
                      Category: {t.category} • Due: {new Date(t.dueDate).toLocaleDateString()}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <StatusBadge status={t.status} />
                    <ArrowRight size={16} color="#64748b" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recently Assigned Tasks */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <ListTodo size={18} color="#a855f7" /> Recently Assigned Tasks
            </h3>
          </div>

          {tasks.length === 0 ? (
            <div className="empty-state">No tasks assigned to you yet.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {tasks.slice(0, 5).map((t) => (
                <Link
                  key={t._id}
                  to={`/tasks/${t._id}`}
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
                      Progress: {t.progress}% • Priority: <PriorityBadge priority={t.priority} />
                    </div>
                  </div>
                  <StatusBadge status={t.status} />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
