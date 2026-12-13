import React, { useContext } from 'react';
import { NotificationContext } from '../../context/NotificationContext';
import { Bell, CheckCheck, Clock, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AdminNotifications = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useContext(NotificationContext);
  const navigate = useNavigate();

  return (
    <div className="page-container">
      <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#fff' }}>Admin Notifications</h1>
          <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
            System notifications regarding user submissions, overdue tasks, and work resubmissions.
          </p>
        </div>

        {unreadCount > 0 && (
          <button onClick={markAllAsRead} className="btn btn-outline btn-sm">
            <CheckCheck size={16} /> Mark All Read
          </button>
        )}
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {notifications.length === 0 ? (
          <div className="empty-state">No notifications found.</div>
        ) : (
          <div>
            {notifications.map((n) => (
              <div
                key={n._id}
                style={{
                  padding: '1.25rem',
                  borderBottom: '1px solid #1e293b',
                  background: n.isRead ? 'transparent' : 'rgba(168, 85, 247, 0.08)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
                    <Bell size={16} color={n.isRead ? '#64748b' : '#c084fc'} />
                    <span style={{ fontWeight: '700', fontSize: '0.95rem', color: '#fff' }}>{n.title}</span>
                    {!n.isRead && (
                      <span style={{ background: '#a855f7', color: '#fff', fontSize: '0.65rem', padding: '0.1rem 0.4rem', borderRadius: '10px', fontWeight: '800' }}>
                        NEW
                      </span>
                    )}
                  </div>
                  <p style={{ fontSize: '0.85rem', color: '#cbd5e1', lineHeight: '1.4' }}>{n.message}</p>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Clock size={12} /> {new Date(n.createdAt).toLocaleString()}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  {!n.isRead && (
                    <button onClick={() => markAsRead(n._id)} className="btn btn-outline btn-sm">
                      Mark Read
                    </button>
                  )}
                  {n.relatedTaskId && (
                    <button
                      onClick={() => {
                        if (!n.isRead) markAsRead(n._id);
                        navigate('/admin/reviews');
                      }}
                      className="btn btn-primary btn-sm"
                      style={{ background: '#a855f7' }}
                    >
                      Review Queue <ExternalLink size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminNotifications;
