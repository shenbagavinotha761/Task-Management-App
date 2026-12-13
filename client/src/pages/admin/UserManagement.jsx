import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import Modal from '../../components/Modal';
import { Search, User, ShieldCheck, UserX, UserCheck, Eye, ListTodo } from 'lucide-react';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Selected User Modal
  const [selectedUser, setSelectedUser] = useState(null);
  const [userTasks, setUserTasks] = useState([]);
  const [loadingModal, setLoadingModal] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await API.get('/admin/users', {
        params: { search, status: statusFilter },
      });
      if (res.data.success) {
        setUsers(res.data.users);
      }
    } catch (err) {
      console.error('Fetch users error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search, statusFilter]);

  const handleToggleStatus = async (userObj) => {
    const newStatus = userObj.status === 'active' ? 'inactive' : 'active';
    try {
      const res = await API.put(`/admin/users/${userObj._id}/status`, { status: newStatus });
      if (res.data.success) {
        fetchUsers();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating status');
    }
  };

  const openUserDetailModal = async (u) => {
    setSelectedUser(u);
    setLoadingModal(true);
    try {
      const res = await API.get(`/admin/users/${u._id}`);
      if (res.data.success) {
        setUserTasks(res.data.tasks || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingModal(false);
    }
  };

  return (
    <div className="page-container">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#fff' }}>User Management</h1>
        <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
          Manage team members, activate/deactivate accounts, and inspect user completion rates.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="card" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
        <div className="form-row">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                className="form-control"
                placeholder="Search user name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ paddingLeft: '2.5rem' }}
              />
              <Search size={18} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <select className="form-control" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="ALL">All Account Statuses</option>
              <option value="active">Active Accounts</option>
              <option value="inactive">Inactive Accounts</option>
            </select>
          </div>
        </div>
      </div>

      {/* User Table */}
      {loading ? (
        <div className="spinner"></div>
      ) : users.length === 0 ? (
        <div className="card empty-state">No users found.</div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Joined Date</th>
                  <th>Assigned Tasks</th>
                  <th>Completed Tasks</th>
                  <th>Pending Tasks</th>
                  <th>Completion Rate</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const stats = u.stats || {};
                  const isActive = u.status === 'active';

                  return (
                    <tr key={u._id}>
                      <td style={{ fontWeight: '700', color: '#fff' }}>{u.name}</td>
                      <td style={{ color: '#cbd5e1' }}>{u.email}</td>
                      <td>
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '0.2rem 0.6rem',
                            borderRadius: '12px',
                            fontSize: '0.75rem',
                            fontWeight: '700',
                            textTransform: 'uppercase',
                            background: isActive ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                            color: isActive ? '#34d399' : '#f87171',
                            border: `1px solid ${isActive ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
                          }}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td><strong>{stats.assignedTasks || 0}</strong></td>
                      <td style={{ color: '#34d399', fontWeight: '700' }}>{stats.completedTasks || 0}</td>
                      <td style={{ color: '#f59e0b' }}>{stats.pendingTasks || 0}</td>
                      <td>
                        <div style={{ fontWeight: '800', color: '#818cf8' }}>{stats.completionRate || 0}%</div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          <button
                            onClick={() => openUserDetailModal(u)}
                            className="btn btn-outline btn-sm"
                            title="View User Task History"
                          >
                            <Eye size={14} /> View
                          </button>
                          <button
                            onClick={() => handleToggleStatus(u)}
                            className={`btn btn-sm ${isActive ? 'btn-danger' : 'btn-success'}`}
                          >
                            {isActive ? <UserX size={14} /> : <UserCheck size={14} />}
                            {isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* User Details Modal */}
      {selectedUser && (
        <Modal
          isOpen={!!selectedUser}
          onClose={() => setSelectedUser(null)}
          title={`User Profile: ${selectedUser.name}`}
        >
          <div style={{ marginBottom: '1.25rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', background: '#0f172a', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
              <div>Email: <strong style={{ color: '#fff' }}>{selectedUser.email}</strong></div>
              <div>Status: <strong style={{ color: selectedUser.status === 'active' ? '#34d399' : '#f87171' }}>{selectedUser.status}</strong></div>
              <div>Joined: {new Date(selectedUser.createdAt).toLocaleDateString()}</div>
              <div>Completion Rate: <strong style={{ color: '#818cf8' }}>{selectedUser.stats?.completionRate || 0}%</strong></div>
            </div>

            <h4 style={{ fontSize: '0.9rem', fontWeight: '700', color: '#fff', marginBottom: '0.5rem' }}>
              Tasks Assigned to {selectedUser.name} ({userTasks.length}):
            </h4>

            {loadingModal ? (
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Loading user tasks...</div>
            ) : userTasks.length === 0 ? (
              <div style={{ fontSize: '0.85rem', color: '#64748b' }}>No tasks assigned yet.</div>
            ) : (
              <div style={{ maxHeight: '250px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {userTasks.map((t) => (
                  <div key={t._id} style={{ background: '#1e293b', padding: '0.75rem', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: '600', color: '#fff', fontSize: '0.85rem' }}>{t.title}</div>
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Due: {new Date(t.dueDate).toLocaleDateString()}</div>
                    </div>
                    <span className={`status-badge ${t.status}`}>{t.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};

export default UserManagement;
