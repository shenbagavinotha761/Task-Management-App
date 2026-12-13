const Task = require('../models/Task');
const Notification = require('../models/Notification');

const checkAndUpdateOverdueTasks = async () => {
  try {
    const now = new Date();
    const overdueTasks = await Task.find({
      dueDate: { $lt: now },
      status: { $nin: ['COMPLETED', 'OVERDUE'] },
    });

    for (const task of overdueTasks) {
      task.status = 'OVERDUE';
      await task.save();

      // Create notification for assigned user
      await Notification.create({
        userId: task.assignedTo,
        title: 'Task Overdue Notice',
        message: `Task "${task.title}" has passed its due date (${new Date(task.dueDate).toLocaleDateString()}). Please submit ASAP.`,
        type: 'TASK_OVERDUE',
        relatedTaskId: task._id,
      });
    }
  } catch (err) {
    console.error('Error updating overdue tasks:', err.message);
  }
};

module.exports = checkAndUpdateOverdueTasks;
