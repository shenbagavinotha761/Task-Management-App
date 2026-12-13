import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import StatCard from '../../components/StatCard';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { BarChart3, CheckCircle2, Clock, AlertTriangle, Users, Award, TrendingUp } from 'lucide-react';

const COLORS = ['#6366f1', '#06b6d4', '#f59e0b', '#10b981', '#ef4444', '#a855f7', '#ec4899'];

const AdminAnalytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await API.get('/admin/analytics');
        if (res.data.success) {
          setData(res.data);
        }
      } catch (err) {
        console.error('Fetch analytics error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) return <div className="spinner"></div>;
  if (!data) return null;

  const { summary, categoryStats, priorityStats, userProductivity } = data;

  const statusPieData = [
    { name: 'Completed', value: summary.completed, color: '#10b981' },
    { name: 'Pending', value: summary.pending, color: '#3b82f6' },
    { name: 'In Progress', value: summary.inProgress, color: '#f59e0b' },
    { name: 'Awaiting Review', value: summary.awaitingReview, color: '#a855f7' },
    { name: 'Rejected', value: summary.rejected, color: '#ef4444' },
    { name: 'Overdue', value: summary.overdue, color: '#dc2626' },
  ].filter((item) => item.value > 0);

  return (
    <div className="page-container">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#fff' }}>Analytics & Productivity Report</h1>
        <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
          Visual task metric trends, category distribution, user productivity rankings & completion velocity.
        </p>
      </div>

      {/* Analytics Summary Cards */}
      <div className="stats-grid">
        <StatCard title="Total Tasks" count={summary.totalTasks} icon={BarChart3} color="#6366f1" />
        <StatCard title="Completed" count={summary.completed} icon={CheckCircle2} color="#10b981" />
        <StatCard title="Avg Completion Time" count={`${summary.avgCompletionDays || 0} days`} icon={TrendingUp} color="#06b6d4" />
        <StatCard title="System Completion Rate" count={`${summary.overallCompletionRate}%`} icon={Award} color="#a855f7" />
      </div>

      {/* Visual Charts Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* Category Breakdown Bar Chart */}
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: '1rem' }}>
            <BarChart3 size={18} color="#6366f1" /> Task Distribution by Category
          </h3>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryStats}>
                <XAxis dataKey="category" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ background: '#111827', border: '1px solid #334155', borderRadius: '8px', color: '#fff' }}
                />
                <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Breakdown Pie Chart */}
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: '1rem' }}>
            <Award size={18} color="#10b981" /> System Task Status Distribution
          </h3>
          <div style={{ width: '100%', height: 280 }}>
            {statusPieData.length === 0 ? (
              <div className="empty-state">No status data to display</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {statusPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#111827', border: '1px solid #334155', borderRadius: '8px', color: '#fff' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '0.8rem', color: '#cbd5e1' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* User Productivity Table (Required feature #6) */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">
            <Users size={18} color="#06b6d4" /> Team Productivity & Completion Matrix
          </h3>
        </div>

        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Team Member</th>
                <th>Assigned Tasks</th>
                <th>Completed</th>
                <th>Pending / In Progress</th>
                <th>Rejected</th>
                <th>Overdue</th>
                <th>Completion %</th>
              </tr>
            </thead>
            <tbody>
              {userProductivity.map((u) => (
                <tr key={u.userId}>
                  <td>
                    <div style={{ fontWeight: '700', color: '#fff' }}>{u.name}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{u.email}</div>
                  </td>
                  <td><strong>{u.assigned}</strong></td>
                  <td style={{ color: '#34d399', fontWeight: '700' }}>{u.completed}</td>
                  <td style={{ color: '#f59e0b' }}>{u.pending}</td>
                  <td style={{ color: '#f87171' }}>{u.rejected}</td>
                  <td style={{ color: '#dc2626' }}>{u.overdue}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontWeight: '800', color: '#818cf8', width: '35px' }}>{u.completionRate}%</span>
                      <div className="progress-container" style={{ width: '80px', height: '6px' }}>
                        <div className="progress-fill" style={{ width: `${u.completionRate}%` }}></div>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;
