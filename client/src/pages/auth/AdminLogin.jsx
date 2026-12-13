import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { ShieldCheck, Mail, Lock, ShieldAlert, ArrowRight } from 'lucide-react';

const AdminLogin = () => {
  const [email, setEmail] = useState('admin@taskflow.com');
  const [password, setPassword] = useState('adminpassword123');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await login(email, password);
      if (res.user.role !== 'admin') {
        setError('Access Denied: Account is not authorized as Admin');
        return;
      }
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Admin authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page" style={{ background: 'radial-gradient(circle at top left, #311b92, #0b0f19)' }}>
      <div className="auth-card" style={{ border: '1px solid rgba(168, 85, 247, 0.4)' }}>
        <div className="auth-header">
          <div className="auth-logo" style={{ background: 'linear-gradient(135deg, #a855f7, #ec4899)' }}>
            <ShieldCheck size={28} />
          </div>
          <div className="role-tag admin" style={{ display: 'inline-block', marginBottom: '0.5rem' }}>
            ADMINISTRATOR PORTAL
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#fff' }}>Admin Sign In</h2>
          <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginTop: '0.25rem' }}>
            Access Taskflow management dashboard, review submissions, and analytics
          </p>
        </div>

        {error && (
          <div className="alert-banner danger" style={{ padding: '0.75rem 1rem', fontSize: '0.85rem' }}>
            <ShieldAlert size={18} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Admin Email</label>
            <div style={{ position: 'relative' }}>
              <input
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{ paddingLeft: '2.5rem' }}
              />
              <Mail size={18} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Admin Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ paddingLeft: '2.5rem' }}
              />
              <Lock size={18} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
            </div>
          </div>

          <button
            type="submit"
            className="btn"
            style={{
              width: '100%',
              padding: '0.85rem',
              marginTop: '0.5rem',
              background: 'linear-gradient(135deg, #a855f7, #7c3aed)',
              color: '#fff',
              boxShadow: '0 4px 14px rgba(168, 85, 247, 0.4)',
            }}
            disabled={submitting}
          >
            {submitting ? 'Authenticating Admin...' : 'Sign In to Admin Portal'} <ArrowRight size={18} />
          </button>
        </form>

        <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid #1e293b', textAlign: 'center' }}>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.3rem' }}>
            DEFAULT ADMIN CREDENTIALS:
          </div>
          <code style={{ fontSize: '0.8rem', color: '#c084fc', background: 'rgba(168, 85, 247, 0.1)', padding: '0.2rem 0.6rem', borderRadius: '4px' }}>
            admin@taskflow.com / adminpassword123
          </code>
        </div>

        <div style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.85rem' }}>
          Standard Team Member?{' '}
          <Link to="/login" style={{ color: '#818cf8', fontWeight: '600' }}>
            User Login →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
