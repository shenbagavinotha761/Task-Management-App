const TASK_STATUSES = ['ASSIGNED', 'IN_PROGRESS', 'AWAITING_REVIEW', 'COMPLETED', 'REJECTED', 'OVERDUE'];

const isValidObjectId = (value) => typeof value === 'string' && /^[a-f\d]{24}$/i.test(value);

const isValidTaskStatus = (value) => TASK_STATUSES.includes(value);

const isValidProgress = (value) => typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100;

module.exports = {
  isValidObjectId,
  isValidProgress,
  isValidTaskStatus,
};
