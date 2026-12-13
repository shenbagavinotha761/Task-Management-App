import React from 'react';

const StatCard = ({ title, count, icon: Icon, color = '#6366f1', subText }) => {
  return (
    <div className="stat-card">
      <div className="stat-info">
        <h4>{title}</h4>
        <div className="stat-number">{count}</div>
        {subText && <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.3rem' }}>{subText}</div>}
      </div>
      <div
        className="stat-icon-wrapper"
        style={{
          background: `${color}18`,
          color: color,
          border: `1px solid ${color}33`,
        }}
      >
        <Icon size={24} />
      </div>
    </div>
  );
};

export default StatCard;
