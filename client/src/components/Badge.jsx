import React from 'react';

export const StatusBadge = ({ status }) => {
  let label = status;
  if (status === 'ASSIGNED') label = 'Assigned';
  if (status === 'IN_PROGRESS') label = 'In Progress';
  if (status === 'AWAITING_REVIEW') label = 'Awaiting Review';
  if (status === 'COMPLETED') label = 'Completed';
  if (status === 'REJECTED') label = 'Rejected';
  if (status === 'OVERDUE') label = 'Overdue';

  return <span className={`status-badge ${status}`}>{label}</span>;
};

export const PriorityBadge = ({ priority }) => {
  return <span className={`priority-badge ${priority}`}>{priority}</span>;
};
