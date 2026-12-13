import React from 'react';
import { Clock, CheckCircle2, XCircle, Send, Play, Edit3, PlusCircle } from 'lucide-react';

const ActivityTimeline = ({ activities = [] }) => {
  if (!activities || activities.length === 0) {
    return <div style={{ color: '#64748b', fontSize: '0.9rem', fontStyle: 'italic' }}>No activity logged yet.</div>;
  }
  
  const getActionIcon = (action) => {
    switch (action) {
      case 'TASK_CREATED':
        return <PlusCircle size={16} color="#6366f1" />;
      case 'TASK_STARTED':
        return <Play size={16} color="#06b6d4" />;
      case 'PROGRESS_UPDATED':
        return <Edit3 size={16} color="#f59e0b" />;
      case 'SUBMITTED_FOR_REVIEW':
      case 'TASK_RESUBMITTED':
        return <Send size={16} color="#a855f7" />;
      case 'SUBMISSION_APPROVED':
        return <CheckCircle2 size={16} color="#10b981" />;
      case 'SUBMISSION_REJECTED':
        return <XCircle size={16} color="#ef4444" />;
      default:
        return <Clock size={16} color="#94a3b8" />;
    }
  };

  return (
    <div className="timeline">
      {activities.map((act) => (
        <div key={act._id || Math.random()} className="timeline-item">
          <div className="timeline-dot" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {getActionIcon(act.action)}
          </div>
          <div className="timeline-content">
            <div className="timeline-title">{act.description}</div>
            <div className="timeline-time">
              {act.userId?.name ? `by ${act.userId.name}` : ''} • {new Date(act.createdAt).toLocaleString()}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ActivityTimeline;
