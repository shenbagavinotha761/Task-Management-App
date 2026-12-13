import React, { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { NotificationContext } from '../context/NotificationContext';
import { Bell, LogOut, CheckCheck, ExternalLink, Shield, User } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

const Navbar = () => {
  const { user, logout, isAdmin } = useContext(AuthContext);
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useContext(NotificationContext);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="nav-left">
        <h2 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          SMART TASKFLOW
        </h2>
      </div>

      <div className="nav-right">
        {/* Notifications Dropdown */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowNotifDropdown(!showNotifDropdown)}
            style={{
              position: 'relative',
              background: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#94a3b8',
              transition: 'all 0.2s ease',
            }}
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '-4px',
                  right: '-4px',
                  background: '#ef4444',
                  color: '#fff',
                  borderRadius: '50%',
                  width: '18px',
                  height: '18px',
                  fontSize: '0.7rem',
                  fontWeight: '800',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 0 10px rgba(239, 68, 68, 0.6)',
                }}
              >
                {unreadCount}
              </span>
            )}
          </button>

          {/* Dropdown Menu */}
          {showNotifDropdown && (
            <div
              style={{
                position: 'absolute',
                top: '50px',
                right: '0',
                width: '340px',
                background: '#111827',
                border: '1px solid #334155',
                borderRadius: '12px',
                boxShadow: '0 10px 25px rgba(0,0,0,0.6)',
                zIndex: 100,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  padding: '0.85rem 1rem',
                  borderBottom: '1px solid #1e293b',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: '#0f172a',
                }}
              >
                <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#fff' }}>
                  Notifications ({unreadCount})
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    style={{ fontSize: '0.75rem', color: '#818cf8', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.2rem' }}
                  >
                    <CheckCheck size={14} /> Mark all read
                  </button>
                )}
              </div>

              <div style={{ maxHeight: '320px', overflowY: 'auto' }}>
                {notifications.length === 0 ? (
                  <div style={{ padding: '1.5rem', textAlign: 'center', color: '#64748b', fontSize: '0.85rem' }}>
                    No notifications
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n._id}
                      onClick={() => {
                        if (!n.isRead) markAsRead(n._id);
                        if (n.relatedTaskId) {
                          navigate(isAdmin ? `/admin/tasks/${n.relatedTaskId}` : `/tasks/${n.relatedTaskId}`);
                          setShowNotifDropdown(false);
                        }
                      }}
                      style={{
                        padding: '0.85rem 1rem',
                        borderBottom: '1px solid #1e293b',
                        background: n.isRead ? 'transparent' : 'rgba(99, 102, 241, 0.08)',
                        cursor: 'pointer',
                        transition: 'background 0.2s',
                      }}
                    >
                      <div style={{ fontWeight: '700', fontSize: '0.85rem', color: n.isRead ? '#cbd5e1' : '#fff', marginBottom: '0.2rem' }}>
                        {n.title}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#94a3b8', lineHeight: '1.3' }}>
                        {n.message}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '0.3rem' }}>
                        {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <Link
                to={isAdmin ? '/admin/notifications' : '/notifications'}
                onClick={() => setShowNotifDropdown(false)}
                style={{
                  display: 'block',
                  textAlign: 'center',
                  padding: '0.6rem',
                  background: '#0f172a',
                  fontSize: '0.8rem',
                  fontWeight: '600',
                  color: '#818cf8',
                  borderTop: '1px solid #1e293b',
                }}
              >
                View all notifications
              </Link>
            </div>
          )}
        </div>

        {/* User Info Chip */}
        {user && (
          <div className="user-chip">
            <div className="user-avatar">{user.name.charAt(0).toUpperCase()}</div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#fff' }}>{user.name}</span>
              <span className={`role-tag ${user.role}`}>{user.role}</span>
            </div>
          </div>
        )}

        {/* Logout */}
        <button className="btn btn-outline btn-sm" onClick={handleLogout} title="Logout">
          <LogOut size={16} /> Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
