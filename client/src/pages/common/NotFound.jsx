import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Home } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="auth-page">
      <div className="auth-card" style={{ textAlign: 'center' }}>
        <AlertCircle size={48} color="#ef4444" style={{ margin: '0 auto 1rem' }} />
        <h1 style={{ fontSize: '2rem', fontWeight: '800', color: '#fff' }}>404 - Page Not Found</h1>
        <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginTop: '0.5rem', marginBottom: '1.5rem' }}>
          The requested page or route does not exist in SMART TASKFLOW.
        </p>
        <Link to="/login" className="btn btn-primary" style={{ display: 'inline-flex' }}>
          <Home size={18} /> Return to Login / Dashboard
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
