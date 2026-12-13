import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { LogIn, Mail, Lock, ShieldAlert, ArrowRight, UserCheck } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
      if (res.user.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillSampleUser = (sampleEmail) => {
    setEmail(sampleEmail);
    setPassword('userpassword123');
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">
            <UserCheck size={28} />
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#fff' }}>User Login</h2>
          <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginTop: '0.25rem' }}>
            Sign in to access your assigned tasks & submissions
          </p>
        </div>

        {error && (
          <div className="alert-banner danger" style={{ padding: '0.75rem 1rem', fontSize: '0.85rem' }}>
            <ShieldAlert size={18} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <input
                type="email"
                className="form-control"
                placeholder="name@taskflow.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{ paddingLeft: '2.5rem' }}
              />
              <Mail size={18} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type="password"
                className="form-control"
                placeholder="••••••••"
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
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.85rem', marginTop: '0.5rem' }}
            disabled={submitting}
          >
            {submitting ? 'Signing in...' : 'Sign In as User'} <ArrowRight size={18} />
          </button>
        </form>

        {/* Quick Demo Pre-fill helper buttons */}
        <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid #1e293b' }}>
          <div style={{ fontSize: '0.75rem', color: '#64748b', textAlign: 'center', marginBottom: '0.5rem', fontWeight: '600' }}>
            DEMO ACCOUNTS (CLICK TO AUTO-FILL)
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem' }}>
            <button
              onClick={() => fillSampleUser('lakshmi@taskflow.com')}
              className="btn btn-outline btn-sm"
              style={{ fontSize: '0.75rem', justifyContent: 'center' }}
            >
              Lakshmi
            </button>
            <button
              onClick={() => fillSampleUser('alex@taskflow.com')}
              className="btn btn-outline btn-sm"
              style={{ fontSize: '0.75rem', justifyContent: 'center' }}
            >
              Alex
            </button>
            <button
              onClick={() => fillSampleUser('priya@taskflow.com')}
              className="btn btn-outline btn-sm"
              style={{ fontSize: '0.75rem', justifyContent: 'center' }}
            >
              Priya
            </button>
            <button
              onClick={() => fillSampleUser('rahul@taskflow.com')}
              className="btn btn-outline btn-sm"
              style={{ fontSize: '0.75rem', justifyContent: 'center' }}
            >
              Rahul
            </button>
          </div>
        </div>

        <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.85rem', color: '#94a3b8' }}>
          Don't have a user account?{' '}
          <Link to="/register" style={{ color: '#818cf8', fontWeight: '600' }}>
            Register here
          </Link>
        </div>

        <div style={{ marginTop: '0.75rem', textAlign: 'center', fontSize: '0.85rem' }}>
          Are you an Admin?{' '}
          <Link to="/admin/login" style={{ color: '#a855f7', fontWeight: '700' }}>
            Admin Portal Login →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
