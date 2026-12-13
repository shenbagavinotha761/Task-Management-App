import React, { useState, useContext } from 'react';
import API from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { ShieldCheck, Mail, User, ShieldAlert } from 'lucide-react';

const AdminProfile = () => {
  const { user, updateUser } = useContext(AuthContext);

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleUpdate = async (e) => {
    e.preventDefault();
    setUpdating(true);
    setMessage({ type: '', text: '' });

    try {
      const res = await API.put('/user/profile', {
        name,
        email,
        currentPassword,
        newPassword,
      });

      if (res.data.success) {
        setMessage({ type: 'success', text: 'Admin profile updated successfully!' });
        updateUser(res.data.user);
        setCurrentPassword('');
        setNewPassword('');
      }
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Update failed' });
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: '650px' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#fff' }}>Admin Profile Settings</h1>
        <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
          Administrator details and password security settings.
        </p>
      </div>

      <div className="card" style={{ border: '1px solid rgba(168, 85, 247, 0.4)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', background: '#0f172a', padding: '1rem', borderRadius: '10px' }}>
          <div className="user-avatar" style={{ width: '48px', height: '48px', fontSize: '1.2rem', background: 'linear-gradient(135deg, #a855f7, #ec4899)' }}>
            {user?.name?.charAt(0)}
          </div>
          <div>
            <div style={{ fontWeight: '800', fontSize: '1.1rem', color: '#fff' }}>{user?.name}</div>
            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{user?.email}</div>
            <span className="role-tag admin" style={{ marginTop: '0.2rem', display: 'inline-block' }}>System Admin</span>
          </div>
        </div>

        {message.text && (
          <div className={`alert-banner ${message.type}`} style={{ padding: '0.75rem 1rem' }}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleUpdate}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-control"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div style={{ borderTop: '1px solid #1e293b', paddingTop: '1rem', marginTop: '1rem' }}>
            <h4 style={{ fontSize: '0.9rem', color: '#fff', marginBottom: '0.75rem' }}>Change Admin Password</h4>

            <div className="form-group">
              <label className="form-label">Current Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="Required only if changing password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">New Admin Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="Min 6 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn"
            style={{ width: '100%', marginTop: '0.5rem', background: '#a855f7', color: '#fff' }}
            disabled={updating}
          >
            {updating ? 'Saving...' : 'Update Admin Profile'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminProfile;
