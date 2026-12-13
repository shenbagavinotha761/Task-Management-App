import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, Home } from 'lucide-react';

const Unauthorized = () => {
  return (
    <div className="auth-page">
      <div className="auth-card" style={{ textAlign: 'center', border: '1px solid rgba(239, 68, 68, 0.4)' }}>
        <ShieldAlert size={48} color="#ef4444" style={{ margin: '0 auto 1rem' }} />
        <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#f87171' }}>403 - Access Denied</h1>
        <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginTop: '0.5rem', marginBottom: '1.5rem' }}>
          You do not have the required role or permissions to access this page.
        </p>
        <Link to="/login" className="btn btn-primary" style={{ display: 'inline-flex' }}>
          <Home size={18} /> Return to Login
        </Link>
      </div>
    </div>
  );
};

export default Unauthorized;
