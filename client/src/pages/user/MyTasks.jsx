import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../services/api';
import { StatusBadge, PriorityBadge } from '../../components/Badge';
import ProgressBar from '../../components/ProgressBar';
import { Search, Filter, ArrowUpDown, Calendar, LayoutGrid, List } from 'lucide-react';

const MyTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [priority, setPriority] = useState('ALL');
  const [category, setCategory] = useState('ALL');
  const [sortBy, setSortBy] = useState('dueDate');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table'

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await API.get('/tasks/my', {
        params: { search, status, priority, category, sortBy },
      });
      if (res.data.success) {
        setTasks(res.data.tasks);
      }
    } catch (err) {
      console.error('Fetch tasks error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [search, status, priority, category, sortBy]);

  return (
    <div className="page-container">
      <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#fff' }}>My Assigned Tasks</h1>
          <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
            View and manage tasks assigned specifically to you by Admin.
          </p>
        </div>

        {/* View Toggle */}
        <div style={{ display: 'flex', gap: '0.5rem', background: '#1e293b', padding: '0.25rem', borderRadius: '8px' }}>
          <button
            onClick={() => setViewMode('grid')}
            style={{
              padding: '0.4rem 0.8rem',
              borderRadius: '6px',
              background: viewMode === 'grid' ? '#6366f1' : 'transparent',
              color: '#fff',
              fontSize: '0.8rem',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem',
            }}
          >
            <LayoutGrid size={16} /> Grid
          </button>
          <button
            onClick={() => setViewMode('table')}
            style={{
              padding: '0.4rem 0.8rem',
              borderRadius: '6px',
              background: viewMode === 'table' ? '#6366f1' : 'transparent',
              color: '#fff',
              fontSize: '0.8rem',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem',
            }}
          >
            <List size={16} /> Table
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="card" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
        <div className="form-row">
          {/* Search */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                className="form-control"
                placeholder="Search tasks..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ paddingLeft: '2.5rem' }}
              />
              <Search size={18} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
            </div>
          </div>

          {/* Status Filter */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <select className="form-control" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="ALL">All Statuses</option>
              <option value="ASSIGNED">Assigned</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="AWAITING_REVIEW">Awaiting Review</option>
              <option value="COMPLETED">Completed</option>
              <option value="REJECTED">Rejected</option>
              <option value="OVERDUE">Overdue</option>
            </select>
          </div>

          {/* Priority Filter */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <select className="form-control" value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="ALL">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>
          </div>

          {/* Category Filter */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <select className="form-control" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="ALL">All Categories</option>
              <option value="College">College</option>
              <option value="Internship">Internship</option>
              <option value="Project">Project</option>
              <option value="Development">Development</option>
              <option value="Testing">Testing</option>
              <option value="Documentation">Documentation</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <select className="form-control" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="dueDate">Due Date (Earliest)</option>
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Task Content */}
      {loading ? (
        <div className="spinner"></div>
      ) : tasks.length === 0 ? (
        <div className="card empty-state">No matching tasks found.</div>
      ) : viewMode === 'grid' ? (
        /* Grid Cards View */
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
          {tasks.map((t) => (
            <div
              key={t._id}
              className="card"
              style={{
                marginBottom: 0,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                border: t.status === 'REJECTED' ? '1px solid rgba(239, 68, 68, 0.5)' : '1px solid #1e293b',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                  <StatusBadge status={t.status} />
                  <PriorityBadge priority={t.priority} />
                </div>

                <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: '#fff', marginBottom: '0.5rem' }}>
                  {t.title}
                </h3>
                <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {t.description}
                </p>
              </div>

              <div>
                <div style={{ marginBottom: '0.85rem' }}>
                  <ProgressBar progress={t.progress} isCompleted={t.status === 'COMPLETED'} />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: '#64748b', borderTop: '1px solid #1e293b', paddingTop: '0.75rem', marginTop: '0.5rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Calendar size={14} /> Due: {new Date(t.dueDate).toLocaleDateString()}
                  </span>
                  <Link to={`/tasks/${t._id}`} className="btn btn-outline btn-sm">
                    Open Details →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Table View */
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Task Title</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Progress</th>
                  <th>Due Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((t) => (
                  <tr key={t._id}>
                    <td>
                      <div style={{ fontWeight: '700', color: '#fff' }}>{t.title}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Assigned by {t.assignedBy?.name}</div>
                    </td>
                    <td>{t.category}</td>
                    <td><PriorityBadge priority={t.priority} /></td>
                    <td><StatusBadge status={t.status} /></td>
                    <td style={{ width: '140px' }}><ProgressBar progress={t.progress} isCompleted={t.status === 'COMPLETED'} /></td>
                    <td>{new Date(t.dueDate).toLocaleDateString()}</td>
                    <td>
                      <Link to={`/tasks/${t._id}`} className="btn btn-outline btn-sm">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyTasks;
