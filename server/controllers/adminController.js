const Task = require('../models/Task');
const User = require('../models/User');
const Submission = require('../models/Submission');
const Activity = require('../models/Activity');
const Notification = require('../models/Notification');
const checkAndUpdateOverdueTasks = require('../utils/updateOverdue');
const { isValidObjectId, isValidProgress, isValidTaskStatus } = require('../utils/taskValidation');


const createTask = async (req, res) => {
  try {
    const { title, description, category, priority, assignedTo, startDate, dueDate, requirements, expectedOutput } = req.body;

    if (!title || !description || !assignedTo || !dueDate) {
      return res.status(400).json({ success: false, message: 'Please provide title, description, assigned user, and due date' });
    }

    if (!isValidObjectId(assignedTo)) {
      return res.status(400).json({ success: false, message: 'Invalid assigned user ID' });
    }

    const assignedUser = await User.findById(assignedTo);
    if (!assignedUser) {
      return res.status(404).json({ success: false, message: 'Assigned User not found' });
    }
    if (assignedUser.role !== 'user') {
      return res.status(400).json({ success: false, message: 'Tasks can only be assigned to normal user accounts' });
    }
    if (assignedUser.status !== 'active') {
      return res.status(400).json({ success: false, message: 'Tasks can only be assigned to active user accounts' });
    }

    let attachment = '';
    if (req.file) {
      attachment = `/uploads/${req.file.filename}`;
    }

    const task = await Task.create({
      title,
      description,
      category: category || 'Project',
      priority: priority || 'Medium',
      assignedTo,
      assignedBy: req.user._id,
      startDate: startDate || Date.now(),
      dueDate,
      requirements: requirements || '',
      expectedOutput: expectedOutput || '',
      attachment,
      status: 'ASSIGNED',
      progress: 0,
    });

    // Log Activity
    await Activity.create({
      taskId: task._id,
      userId: req.user._id,
      action: 'TASK_CREATED',
      description: `Task "${task.title}" created and assigned to ${assignedUser.name}`,
    });

    // Send Notification to User
    await Notification.create({
      userId: assignedUser._id,
      title: 'New Task Assigned',
      message: `You have been assigned a new task: "${task.title}". Due date: ${new Date(task.dueDate).toLocaleDateString()}`,
      type: 'TASK_ASSIGNED',
      relatedTaskId: task._id,
    });

    return res.status(201).json({
      success: true,
      message: 'Task created and assigned successfully',
      task,
    });
  } catch (error) {
    console.error('createTask error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all tasks with full filtering & search
// @route   GET /api/admin/tasks
// @access  Private (Admin)
const getAllTasks = async (req, res) => {
  try {
    await checkAndUpdateOverdueTasks();

    const { search, user, status, priority, category, overdue, sortBy } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    if (user && user !== 'ALL') {
      query.assignedTo = user;
    }

    if (status && status !== 'ALL') {
      query.status = status;
    }

    if (priority && priority !== 'ALL') {
      query.priority = priority;
    }

    if (category && category !== 'ALL') {
      query.category = category;
    }

    if (overdue === 'true') {
      query.dueDate = { $lt: new Date() };
      query.status = { $ne: 'COMPLETED' };
    }

    let sortOption = { createdAt: -1 }; // Default newest first
    if (sortBy === 'oldest') sortOption = { createdAt: 1 };
    if (sortBy === 'dueDate') sortOption = { dueDate: 1 };
    if (sortBy === 'priority') sortOption = { priority: -1 };

    const tasks = await Task.find(query)
      .populate('assignedTo', 'name email avatar status')
      .populate('assignedBy', 'name email')
      .sort(sortOption);

    return res.json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    console.error('getAllTasks error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Admin single task detail
// @route   GET /api/admin/tasks/:id
// @access  Private (Admin)
const getAdminTaskById = async (req, res) => {
  try {
    await checkAndUpdateOverdueTasks();

    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email avatar')
      .populate('assignedBy', 'name email');

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const submissions = await Submission.find({ taskId: task._id })
      .populate('userId', 'name email')
      .populate('reviewedBy', 'name email')
      .sort({ submittedAt: -1 });

    const activities = await Activity.find({ taskId: task._id })
      .populate('userId', 'name email role')
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      task,
      submissions,
      activities,
    });
  } catch (error) {
    console.error('getAdminTaskById error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update task details
// @route   PUT /api/admin/tasks/:id
// @access  Private (Admin)
const updateTask = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid task ID' });
    }

    if (req.body.status !== undefined && !isValidTaskStatus(req.body.status)) {
      return res.status(400).json({ success: false, message: 'Invalid task status' });
    }

    if (req.body.progress !== undefined && !isValidProgress(req.body.progress)) {
      return res.status(400).json({ success: false, message: 'Progress must be a number between 0 and 100' });
    }

    if (req.body.assignedTo !== undefined && !isValidObjectId(req.body.assignedTo)) {
      return res.status(400).json({ success: false, message: 'Invalid assigned user ID' });
    }

    const dateFields = ['startDate', 'dueDate'];
    const parsedDates = {};
    for (const field of dateFields) {
      if (req.body[field] !== undefined) {
        const date = new Date(req.body[field]);
        if (typeof req.body[field] !== 'string' || Number.isNaN(date.getTime())) {
          return res.status(400).json({ success: false, message: `Invalid ${field}` });
        }
        parsedDates[field] = date;
      }
    }

    if (req.body.assignedTo !== undefined) {
      const assignedUser = await User.findOne({
        _id: req.body.assignedTo,
        role: 'user',
        status: 'active',
      });
      if (!assignedUser) {
        return res.status(400).json({ success: false, message: 'Assigned user must be an active user account' });
      }
    }

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const fieldsToUpdate = ['title', 'description', 'category', 'priority', 'assignedTo', 'startDate', 'dueDate', 'requirements', 'expectedOutput', 'status', 'progress'];
    fieldsToUpdate.forEach((field) => {
      if (req.body[field] !== undefined) {
        task[field] = parsedDates[field] || req.body[field];
      }
    });

    const nextStatus = req.body.status !== undefined ? req.body.status : task.status;
    const nextProgress = req.body.progress !== undefined ? req.body.progress : task.progress;
    if (nextStatus === 'COMPLETED' && nextProgress !== 100) {
      return res.status(400).json({ success: false, message: 'Completed tasks must have 100% progress' });
    }
    if (nextStatus === 'COMPLETED' && task.status !== 'COMPLETED') {
      task.completedAt = new Date();
    } else if (nextStatus !== 'COMPLETED' && task.status === 'COMPLETED') {
      task.completedAt = null;
    }

    const nextStartDate = parsedDates.startDate || task.startDate;
    const nextDueDate = parsedDates.dueDate || task.dueDate;
    if (nextStartDate && nextDueDate && nextStartDate > nextDueDate) {
      return res.status(400).json({ success: false, message: 'Start date must be on or before due date' });
    }

    if (req.file) {
      task.attachment = `/uploads/${req.file.filename}`;
    }

    await task.save();

    await Activity.create({
      taskId: task._id,
      userId: req.user._id,
      action: 'TASK_UPDATED',
      description: `Task "${task.title}" updated by Admin ${req.user.name}`,
    });

    return res.json({
      success: true,
      message: 'Task updated successfully',
      task,
    });
  } catch (error) {
    console.error('updateTask error:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: 'Unable to update task' });
  }
};

// @desc    Delete Task
// @route   DELETE /api/admin/tasks/:id
// @access  Private (Admin)
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    await Task.findByIdAndDelete(req.params.id);
    await Submission.deleteMany({ taskId: req.params.id });
    await Activity.deleteMany({ taskId: req.params.id });

    return res.json({ success: true, message: 'Task and related history deleted successfully' });
  } catch (error) {
    console.error('deleteTask error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get submissions list (filtered by reviewStatus e.g. PENDING / Awaiting Review)
// @route   GET /api/admin/submissions
// @access  Private (Admin)
const getSubmissions = async (req, res) => {
  try {
    const { status } = req.query;
    const query = {};

    if (status && status !== 'ALL') {
      query.reviewStatus = status;
    }

    const submissions = await Submission.find(query)
      .populate({
        path: 'taskId',
        select: 'title category priority status progress dueDate description',
      })
      .populate('userId', 'name email avatar')
      .populate('reviewedBy', 'name email')
      .sort({ submittedAt: -1 });

    return res.json({
      success: true,
      submissions,
    });
  } catch (error) {
    console.error('getSubmissions error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single submission detail
// @route   GET /api/admin/submissions/:id
// @access  Private (Admin)
const getSubmissionById = async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id)
      .populate({
        path: 'taskId',
        populate: { path: 'assignedTo', select: 'name email' },
      })
      .populate('userId', 'name email avatar')
      .populate('reviewedBy', 'name email');

    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found' });
    }

    // Also fetch full submission history for this task
    const submissionHistory = await Submission.find({ taskId: submission.taskId._id })
      .populate('userId', 'name email')
      .populate('reviewedBy', 'name email')
      .sort({ submittedAt: -1 });

    return res.json({
      success: true,
      submission,
      submissionHistory,
    });
  } catch (error) {
    console.error('getSubmissionById error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Approve Task Submission -> Changes status to COMPLETED
// @route   PUT /api/admin/submissions/:id/approve
// @access  Private (Admin)
const approveSubmission = async (req, res) => {
  try {
    const { adminComment } = req.body;
    if (adminComment !== undefined && typeof adminComment !== 'string') {
      return res.status(400).json({ success: false, message: 'Admin comment must be text' });
    }

    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid submission ID' });
    }

    const submission = await Submission.findById(req.params.id);

    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found' });
    }

    const task = await Task.findById(submission.taskId);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const taskCanBeReviewed = task.status === 'AWAITING_REVIEW' || task.status === 'OVERDUE';
    if (submission.reviewStatus !== 'PENDING' || !taskCanBeReviewed) {
      return res.status(409).json({ success: false, message: 'Only pending submissions for tasks in a reviewable state can be approved' });
    }

    const reviewedSubmission = await Submission.findOneAndUpdate(
      { _id: submission._id, reviewStatus: 'PENDING' },
      {
        $set: {
          reviewStatus: 'APPROVED',
          adminComment: adminComment || 'Work approved by Admin.',
          reviewedBy: req.user._id,
          reviewedAt: Date.now(),
        },
      },
      { new: true, runValidators: true }
    );
    if (!reviewedSubmission) {
      return res.status(409).json({ success: false, message: 'Submission has already been reviewed' });
    }

    // Update Task status to COMPLETED
    task.status = 'COMPLETED';
    task.progress = 100;
    task.completedAt = Date.now();
    await task.save();

    // Log Activity
    await Activity.create({
      taskId: task._id,
      userId: req.user._id,
      action: 'SUBMISSION_APPROVED',
      description: `Submission #${reviewedSubmission.submissionNumber} APPROVED by Admin ${req.user.name}. Task marked as COMPLETED.`,
    });

    // Notify assigned User
    await Notification.create({
      userId: task.assignedTo,
      title: 'Task Submission Approved! 🎉',
      message: `Your work for task "${task.title}" was approved by Admin! Task status is now COMPLETED. Feedback: "${reviewedSubmission.adminComment}"`,
      type: 'TASK_APPROVED',
      relatedTaskId: task._id,
    });

    return res.json({
      success: true,
      message: 'Submission approved and task marked as COMPLETED',
      submission: reviewedSubmission,
      task,
    });
  } catch (error) {
    console.error('approveSubmission error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Reject Task Submission -> Changes status to REJECTED / IN_PROGRESS with rejection reason
// @route   PUT /api/admin/submissions/:id/reject
// @access  Private (Admin)
const rejectSubmission = async (req, res) => {
  try {
    const { adminComment } = req.body;

    if (typeof adminComment !== 'string' || !adminComment.trim()) {
      return res.status(400).json({ success: false, message: 'Rejection reason is required as text' });
    }

    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid submission ID' });
    }

    const submission = await Submission.findById(req.params.id);
    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found' });
    }

    const task = await Task.findById(submission.taskId);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const taskCanBeReviewed = task.status === 'AWAITING_REVIEW' || task.status === 'OVERDUE';
    if (submission.reviewStatus !== 'PENDING' || !taskCanBeReviewed) {
      return res.status(409).json({ success: false, message: 'Only pending submissions for tasks in a reviewable state can be rejected' });
    }

    const rejectionReason = adminComment.trim();
    const reviewedSubmission = await Submission.findOneAndUpdate(
      { _id: submission._id, reviewStatus: 'PENDING' },
      {
        $set: {
          reviewStatus: 'REJECTED',
          adminComment: rejectionReason,
          reviewedBy: req.user._id,
          reviewedAt: Date.now(),
        },
      },
      { new: true, runValidators: true }
    );
    if (!reviewedSubmission) {
      return res.status(409).json({ success: false, message: 'Submission has already been reviewed' });
    }

    // Update Task status to REJECTED (returns to In Progress status workflow)
    task.status = 'REJECTED';
    await task.save();

    // Log Activity
    await Activity.create({
      taskId: task._id,
      userId: req.user._id,
      action: 'SUBMISSION_REJECTED',
      description: `Submission #${reviewedSubmission.submissionNumber} REJECTED by Admin ${req.user.name}. Reason: "${rejectionReason}"`,
    });

    // Notify assigned User
    await Notification.create({
      userId: task.assignedTo,
      title: 'Task Submission Needs Revision ⚠️',
      message: `Your submission for task "${task.title}" needs revision. Rejection Reason: "${rejectionReason}". Please fix and resubmit.`,
      type: 'TASK_REJECTED',
      relatedTaskId: task._id,
    });

    return res.json({
      success: true,
      message: 'Submission rejected and sent back for revision',
      submission: reviewedSubmission,
      task,
    });
  } catch (error) {
    console.error('rejectSubmission error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all users with task statistics
// @route   GET /api/admin/users
// @access  Private (Admin)
const getAllUsers = async (req, res) => {
  try {
    const { search, status } = req.query;
    const query = { role: 'user' };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    if (status && status !== 'ALL') {
      query.status = status;
    }

    const users = await User.find(query).select('-password').sort({ createdAt: -1 });

    const userStats = await Promise.all(
      users.map(async (u) => {
        const assignedTasks = await Task.countDocuments({ assignedTo: u._id });
        const completedTasks = await Task.countDocuments({ assignedTo: u._id, status: 'COMPLETED' });
        const pendingTasks = await Task.countDocuments({
          assignedTo: u._id,
          status: { $in: ['ASSIGNED', 'IN_PROGRESS', 'REJECTED'] },
        });
        const awaitingReview = await Task.countDocuments({ assignedTo: u._id, status: 'AWAITING_REVIEW' });
        const overdueTasks = await Task.countDocuments({ assignedTo: u._id, status: 'OVERDUE' });
        const completionRate = assignedTasks > 0 ? Math.round((completedTasks / assignedTasks) * 100) : 0;

        return {
          ...u.toObject(),
          stats: {
            assignedTasks,
            completedTasks,
            pendingTasks,
            awaitingReview,
            overdueTasks,
            completionRate,
          },
        };
      })
    );

    return res.json({
      success: true,
      count: userStats.length,
      users: userStats,
    });
  } catch (error) {
    console.error('getAllUsers error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user by id with task history
// @route   GET /api/admin/users/:id
// @access  Private (Admin)
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const tasks = await Task.find({ assignedTo: user._id }).sort({ createdAt: -1 });
    const assignedTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === 'COMPLETED').length;
    const pendingTasks = tasks.filter((t) => ['ASSIGNED', 'IN_PROGRESS', 'REJECTED'].includes(t.status)).length;
    const awaitingReview = tasks.filter((t) => t.status === 'AWAITING_REVIEW').length;
    const overdueTasks = tasks.filter((t) => t.status === 'OVERDUE').length;
    const completionRate = assignedTasks > 0 ? Math.round((completedTasks / assignedTasks) * 100) : 0;

    return res.json({
      success: true,
      user,
      stats: {
        assignedTasks,
        completedTasks,
        pendingTasks,
        awaitingReview,
        overdueTasks,
        completionRate,
      },
      tasks,
    });
  } catch (error) {
    console.error('getUserById error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user status (activate / deactivate)
// @route   PUT /api/admin/users/:id/status
// @access  Private (Admin)
const updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['active', 'inactive'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be active or inactive' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.status = status;
    await user.save();

    return res.json({
      success: true,
      message: `User account is now ${status}`,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    });
  } catch (error) {
    console.error('updateUserStatus error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Admin Dashboard summary & overview lists
// @route   GET /api/admin/dashboard
// @access  Private (Admin)
const getAdminDashboard = async (req, res) => {
  try {
    await checkAndUpdateOverdueTasks();

    const totalUsers = await User.countDocuments({ role: 'user' });
    const activeUsers = await User.countDocuments({ role: 'user', status: 'active' });

    const totalAssignedTasks = await Task.countDocuments();
    const pendingTasks = await Task.countDocuments({ status: 'ASSIGNED' });
    const inProgressTasks = await Task.countDocuments({ status: 'IN_PROGRESS' });
    const awaitingReviewTasks = await Task.countDocuments({ status: 'AWAITING_REVIEW' });
    const completedTasks = await Task.countDocuments({ status: 'COMPLETED' });
    const rejectedTasks = await Task.countDocuments({ status: 'REJECTED' });
    const overdueTasks = await Task.countDocuments({ status: 'OVERDUE' });

    const completionPercentage = totalAssignedTasks > 0 ? Math.round((completedTasks / totalAssignedTasks) * 100) : 0;

    // Overdue tasks list
    const overdueList = await Task.find({ status: 'OVERDUE' })
      .populate('assignedTo', 'name email avatar')
      .sort({ dueDate: 1 })
      .limit(5);

    // Tasks awaiting review list
    const awaitingReviewList = await Submission.find({ reviewStatus: 'PENDING' })
      .populate('taskId', 'title category priority status dueDate')
      .populate('userId', 'name email avatar')
      .sort({ submittedAt: -1 })
      .limit(5);

    // Recently assigned tasks
    const recentlyAssigned = await Task.find()
      .populate('assignedTo', 'name email avatar')
      .sort({ createdAt: -1 })
      .limit(5);

    // Recent activity log
    const recentActivities = await Activity.find()
      .populate('userId', 'name role')
      .populate('taskId', 'title')
      .sort({ createdAt: -1 })
      .limit(10);

    return res.json({
      success: true,
      metrics: {
        totalUsers,
        activeUsers,
        totalAssignedTasks,
        pendingTasks,
        inProgressTasks,
        awaitingReviewTasks,
        completedTasks,
        rejectedTasks,
        overdueTasks,
        completionPercentage,
      },
      overdueList,
      awaitingReviewList,
      recentlyAssigned,
      recentActivities,
    });
  } catch (error) {
    console.error('getAdminDashboard error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Admin Analytics data for charts
// @route   GET /api/admin/analytics
// @access  Private (Admin)
const getAdminAnalytics = async (req, res) => {
  try {
    await checkAndUpdateOverdueTasks();

    const totalTasks = await Task.countDocuments();
    const completed = await Task.countDocuments({ status: 'COMPLETED' });
    const pending = await Task.countDocuments({ status: 'ASSIGNED' });
    const inProgress = await Task.countDocuments({ status: 'IN_PROGRESS' });
    const awaitingReview = await Task.countDocuments({ status: 'AWAITING_REVIEW' });
    const rejected = await Task.countDocuments({ status: 'REJECTED' });
    const overdue = await Task.countDocuments({ status: 'OVERDUE' });

    // Category distribution
    const categories = ['College', 'Internship', 'Project', 'Development', 'Testing', 'Documentation', 'Other'];
    const categoryStats = await Promise.all(
      categories.map(async (cat) => {
        const count = await Task.countDocuments({ category: cat });
        return { category: cat, count };
      })
    );

    // Priority distribution
    const priorities = ['Low', 'Medium', 'High', 'Critical'];
    const priorityStats = await Promise.all(
      priorities.map(async (prio) => {
        const count = await Task.countDocuments({ priority: prio });
        return { priority: prio, count };
      })
    );

    // User productivity stats table
    const users = await User.find({ role: 'user' }).select('name email status');
    const userProductivity = await Promise.all(
      users.map(async (u) => {
        const assigned = await Task.countDocuments({ assignedTo: u._id });
        const comp = await Task.countDocuments({ assignedTo: u._id, status: 'COMPLETED' });
        const pend = await Task.countDocuments({ assignedTo: u._id, status: { $in: ['ASSIGNED', 'IN_PROGRESS'] } });
        const rej = await Task.countDocuments({ assignedTo: u._id, status: 'REJECTED' });
        const over = await Task.countDocuments({ assignedTo: u._id, status: 'OVERDUE' });
        const rate = assigned > 0 ? Math.round((comp / assigned) * 100) : 0;

        return {
          userId: u._id,
          name: u.name,
          email: u.email,
          assigned,
          completed: comp,
          pending: pend,
          rejected: rej,
          overdue: over,
          completionRate: rate,
        };
      })
    );

    // Average task completion time (in days)
    const completedTaskDocs = await Task.find({ status: 'COMPLETED', completedAt: { $ne: null } });
    let avgCompletionDays = 0;
    if (completedTaskDocs.length > 0) {
      const totalDays = completedTaskDocs.reduce((acc, t) => {
        const start = new Date(t.startDate || t.createdAt);
        const end = new Date(t.completedAt);
        const diffDays = Math.max(0.1, (end - start) / (1000 * 60 * 60 * 24));
        return acc + diffDays;
      }, 0);
      avgCompletionDays = (totalDays / completedTaskDocs.length).toFixed(1);
    }

    return res.json({
      success: true,
      summary: {
        totalTasks,
        completed,
        pending,
        inProgress,
        awaitingReview,
        rejected,
        overdue,
        avgCompletionDays,
        overallCompletionRate: totalTasks > 0 ? Math.round((completed / totalTasks) * 100) : 0,
      },
      categoryStats,
      priorityStats,
      userProductivity,
    });
  } catch (error) {
    console.error('getAdminAnalytics error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createTask,
  getAllTasks,
  getAdminTaskById,
  updateTask,
  deleteTask,
  getSubmissions,
  getSubmissionById,
  approveSubmission,
  rejectSubmission,
  getAllUsers,
  getUserById,
  updateUserStatus,
  getAdminDashboard,
  getAdminAnalytics,
};
