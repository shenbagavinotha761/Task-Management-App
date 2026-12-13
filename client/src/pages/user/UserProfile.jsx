import React, { useState, useEffect, useContext } from 'react';
import API from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import StatCard from '../../components/StatCard';
import ProgressBar from '../../components/ProgressBar';
import { User, Mail, Lock, CheckCircle2, ListTodo, Clock, ShieldCheck } from 'lucide-react';

const UserProfile = () => {
  const { user, updateUser } = useContext(AuthContext);
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Form edit state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const fetchProfile = async () => {
    try {
      const res = await API.get('/user/profile');
      if (res.data.success) {
        setProfileData(res.data);
        setName(res.data.user.name);
        setEmail(res.data.user.email);
      }
    } catch (err) {
      console.error('Fetch profile error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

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
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
        updateUser(res.data.user);
        setCurrentPassword('');
        setNewPassword('');
        fetchProfile();
      }
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Update failed' });
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <div className="spinner"></div>;

  const stats = profileData?.stats || {};

  return (
    <div className="page-container">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#fff' }}>User Profile</h1>
        <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
          Personal account settings and performance statistics.
        </p>
      </div>

      {/* User Stats Grid */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
        <StatCard title="Assigned Tasks" count={stats.totalAssigned || 0} icon={ListTodo} color="#6366f1" />
        <StatCard title="Completed Tasks" count={stats.completedTasks || 0} icon={CheckCircle2} color="#10b981" />
        <StatCard title="Pending / In Progress" count={stats.pendingTasks || 0} icon={Clock} color="#f59e0b" />
        <StatCard title="Completion Rate" count={`${stats.completionRate || 0}%`} icon={ShieldCheck} color="#818cf8" />
      </div>

      <div className="card" style={{ maxWidth: '600px' }}>
        <h3 className="card-title" style={{ marginBottom: '1.25rem' }}>
          <User size={18} color="#6366f1" /> Edit Profile & Security
        </h3>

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
            <h4 style={{ fontSize: '0.9rem', color: '#fff', marginBottom: '0.75rem' }}>Change Password (Optional)</h4>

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
              <label className="form-label">New Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="Min 6 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} disabled={updating}>
            {updating ? 'Updating...' : 'Save Profile Changes'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UserProfile;
