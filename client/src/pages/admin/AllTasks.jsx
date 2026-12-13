import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import API from '../../services/api';
import { StatusBadge, PriorityBadge } from '../../components/Badge';
import ProgressBar from '../../components/ProgressBar';
import Modal from '../../components/Modal';
import { Search, Filter, Trash2, Edit3, Eye, PlusCircle, AlertTriangle } from 'lucide-react';

const AllTasks = () => {
  const [searchParams] = useSearchParams();

  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState(searchParams.get('status') || 'ALL');
  const [selectedPriority, setSelectedPriority] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [isOverdueOnly, setIsOverdueOnly] = useState(searchParams.get('overdue') === 'true');
  const [sortBy, setSortBy] = useState('newest');

  // Modal State
  const [deleteTaskId, setDeleteTaskId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchUsers = async () => {
    try {
      const res = await API.get('/admin/users');
      if (res.data.success) setUsers(res.data.users);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await API.get('/admin/tasks', {
        params: {
          search,
          user: selectedUser,
          status: selectedStatus,
          priority: selectedPriority,
          category: selectedCategory,
          overdue: isOverdueOnly ? 'true' : 'false',
          sortBy,
        },
      });
      if (res.data.success) {
        setTasks(res.data.tasks);
      }
    } catch (err) {
      console.error('Fetch admin tasks error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [search, selectedUser, selectedStatus, selectedPriority, selectedCategory, isOverdueOnly, sortBy]);

  const handleDeleteTask = async () => {
    if (!deleteTaskId) return;
    setDeleting(true);
    try {
      const res = await API.delete(`/admin/tasks/${deleteTaskId}`);
      if (res.data.success) {
        setDeleteTaskId(null);
        fetchTasks();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting task');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="page-container">
      <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#fff' }}>Task Monitoring Table</h1>
          <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
            Monitor, filter, and track all assigned tasks across the system.
          </p>
        </div>

        <Link to="/admin/create-task" className="btn btn-primary">
          <PlusCircle size={18} /> Assign New Task
        </Link>
      </div>

      {/* Filters Bar */}
      <div className="card" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
        <div className="form-row">
          {/* Search */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                className="form-control"
                placeholder="Search title or description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ paddingLeft: '2.5rem' }}
              />
              <Search size={18} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
            </div>
          </div>

          {/* User Filter */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <select className="form-control" value={selectedUser} onChange={(e) => setSelectedUser(e.target.value)}>
              <option value="ALL">All Users</option>
              {users.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <select className="form-control" value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)}>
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
            <select className="form-control" value={selectedPriority} onChange={(e) => setSelectedPriority(e.target.value)}>
              <option value="ALL">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>
          </div>

          {/* Category Filter */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <select className="form-control" value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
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

          {/* Overdue Checkbox */}
          <div className="form-group" style={{ marginBottom: 0, display: 'flex', alignItems: 'center' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: '#fff', fontSize: '0.85rem' }}>
              <input
                type="checkbox"
                checked={isOverdueOnly}
                onChange={(e) => setIsOverdueOnly(e.target.checked)}
                style={{ width: '16px', height: '16px', accentColor: '#ef4444' }}
              />
              Overdue Only
            </label>
          </div>
        </div>
      </div>

      {/* Task Table */}
      {loading ? (
        <div className="spinner"></div>
      ) : tasks.length === 0 ? (
        <div className="card empty-state">No matching tasks found in system.</div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Task Title</th>
                  <th>Assigned User</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Due Date</th>
                  <th>Progress</th>
                  <th>Last Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((t) => (
                  <tr key={t._id}>
                    <td>
                      <div style={{ fontWeight: '700', color: '#fff' }}>{t.title}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Category: {t.category}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: '600', color: '#cbd5e1' }}>{t.assignedTo?.name || 'Unassigned'}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{t.assignedTo?.email}</div>
                    </td>
                    <td><PriorityBadge priority={t.priority} /></td>
                    <td><StatusBadge status={t.status} /></td>
                    <td>{new Date(t.dueDate).toLocaleDateString()}</td>
                    <td style={{ width: '130px' }}>
                      <ProgressBar progress={t.progress} isCompleted={t.status === 'COMPLETED'} />
                    </td>
                    <td>{new Date(t.updatedAt).toLocaleDateString()}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <Link to={`/admin/tasks/${t._id}`} className="btn btn-outline btn-sm" title="View Details">
                          <Eye size={14} />
                        </Link>
                        <button
                          onClick={() => setDeleteTaskId(t._id)}
                          className="btn btn-danger btn-sm"
                          title="Delete Task"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteTaskId}
        onClose={() => setDeleteTaskId(null)}
        title="Confirm Task Deletion"
        footer={
          <>
            <button onClick={() => setDeleteTaskId(null)} className="btn btn-outline btn-sm">
              Cancel
            </button>
            <button onClick={handleDeleteTask} className="btn btn-danger btn-sm" disabled={deleting}>
              {deleting ? 'Deleting...' : 'Delete Task'}
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: '#f87171' }}>
          <AlertTriangle size={32} />
          <div>
            <strong>Are you sure you want to delete this task?</strong>
            <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '0.2rem' }}>
              This will permanently delete the task, its work submissions, and activity history.
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AllTasks;
