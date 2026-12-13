import React from 'react';

const ProgressBar = ({ progress = 0, isCompleted = false }) => {
  const percent = Math.min(100, Math.max(0, progress));
  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.3rem' }}>
        <span>Progress</span>
        <span style={{ fontWeight: '700', color: isCompleted ? '#34d399' : '#fff' }}>{percent}%</span>
      </div>
      <div className="progress-container">
        <div
          className={`progress-fill ${isCompleted ? 'completed' : ''}`}
          style={{ width: `${percent}%` }}
        ></div>
      </div>
    </div>
  );
};

export default ProgressBar;
