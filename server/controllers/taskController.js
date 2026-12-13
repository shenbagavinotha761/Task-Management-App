const Task = require('../models/Task');
const Submission = require('../models/Submission');
const Activity = require('../models/Activity');
const Notification = require('../models/Notification');
const User = require('../models/User');
const checkAndUpdateOverdueTasks = require('../utils/updateOverdue');
const { isValidObjectId, isValidProgress } = require('../utils/taskValidation');

// @desc    Get tasks assigned to logged-in user with filters
// @route   GET /api/tasks/my
// @access  Private (User)
const getMyTasks = async (req, res) => {
  try {
    await checkAndUpdateOverdueTasks();

    const { search, status, priority, category, sortBy } = req.query;
    const query = { assignedTo: req.user._id };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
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

    let sortOption = { dueDate: 1 }; // Default sort by due date ascending
    if (sortBy === 'newest') sortOption = { createdAt: -1 };
    if (sortBy === 'oldest') sortOption = { createdAt: 1 };
    if (sortBy === 'dueDateDesc') sortOption = { dueDate: -1 };

    const tasks = await Task.find(query).populate('assignedBy', 'name email').sort(sortOption);

    // Calculate user dashboard summary metrics
    const totalAssigned = await Task.countDocuments({ assignedTo: req.user._id });
    const pendingCount = await Task.countDocuments({ assignedTo: req.user._id, status: 'ASSIGNED' });
    const inProgressCount = await Task.countDocuments({ assignedTo: req.user._id, status: 'IN_PROGRESS' });
    const awaitingReviewCount = await Task.countDocuments({ assignedTo: req.user._id, status: 'AWAITING_REVIEW' });
    const completedCount = await Task.countDocuments({ assignedTo: req.user._id, status: 'COMPLETED' });
    const rejectedCount = await Task.countDocuments({ assignedTo: req.user._id, status: 'REJECTED' });
    const overdueCount = await Task.countDocuments({ assignedTo: req.user._id, status: 'OVERDUE' });

    return res.json({
      success: true,
      tasks,
      summary: {
        totalAssigned,
        pendingCount,
        inProgressCount,
        awaitingReviewCount,
        completedCount,
        rejectedCount,
        overdueCount,
        completionRate: totalAssigned > 0 ? Math.round((completedCount / totalAssigned) * 100) : 0,
      },
    });
  } catch (error) {
    console.error('getMyTasks error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get detailed single task with submissions & activity timeline
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = async (req, res) => {
  try {
    await checkAndUpdateOverdueTasks();

    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email avatar')
      .populate('assignedBy', 'name email');

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    // Authorization check: User can only see assigned tasks, Admin can see all
    if (req.user.role !== 'admin' && task.assignedTo._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied: You are not assigned to this task' });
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
    console.error('getTaskById error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Start an assigned task (ASSIGNED -> IN_PROGRESS)
// @route   PUT /api/tasks/:id/start
// @access  Private (User)
const startTask = async (req, res) => {
  try {
    if (req.user.role !== 'user') {
      return res.status(403).json({ success: false, message: 'Only normal users can start tasks' });
    }
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid task ID' });
    }

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    if (task.assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to modify this task' });
    }

    if (task.status !== 'ASSIGNED' && task.status !== 'OVERDUE') {
      return res.status(400).json({ success: false, message: `Task cannot be started from status: ${task.status}` });
    }

    task.status = 'IN_PROGRESS';
    await task.save();

    // Log Activity
    await Activity.create({
      taskId: task._id,
      userId: req.user._id,
      action: 'TASK_STARTED',
      description: `Task "${task.title}" started by ${req.user.name}`,
    });

    return res.json({
      success: true,
      message: 'Task started successfully',
      task,
    });
  } catch (error) {
    console.error('startTask error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update task progress percentage and comments
// @route   PUT /api/tasks/:id/progress
// @access  Private (User)
const updateTaskProgress = async (req, res) => {
  try {
    const { progress, progressComment } = req.body;

    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid task ID' });
    }

    if (req.user.role !== 'user') {
      return res.status(403).json({ success: false, message: 'Only assigned users can update task progress' });
    }

    const allowedFields = ['progress', 'progressComment'];
    if (Object.keys(req.body).some((field) => !allowedFields.includes(field))) {
      return res.status(400).json({ success: false, message: 'Only progress and progressComment can be updated' });
    }

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    if (task.assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to modify this task' });
    }

    if (task.status === 'COMPLETED' || task.status === 'AWAITING_REVIEW') {
      return res.status(400).json({
        success: false,
        message: `Progress cannot be updated while task is ${task.status}`,
      });
    }

    if (!isValidProgress(progress)) {
      return res.status(400).json({ success: false, message: 'Progress must be a number between 0 and 100' });
    }

    if (progressComment !== undefined && typeof progressComment !== 'string') {
      return res.status(400).json({ success: false, message: 'Progress comment must be text' });
    }

    task.progress = progress;
    // Keep in progress (Rule: 100% does NOT make it COMPLETED)
    if (task.status === 'ASSIGNED') {
      task.status = 'IN_PROGRESS';
    }

    await task.save();

    // Log Activity
    await Activity.create({
      taskId: task._id,
      userId: req.user._id,
      action: 'PROGRESS_UPDATED',
      description: `Progress updated to ${progress}%${progressComment ? `: "${progressComment}"` : ''}`,
    });

    return res.json({
      success: true,
      message: 'Task progress updated successfully',
      task,
    });
  } catch (error) {
    console.error('updateTaskProgress error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Submit task for Admin review
// @route   POST /api/tasks/:id/submit
// @access  Private (User)
const submitTask = async (req, res) => {
  try {
    const { workSummary, completionNotes, additionalComments } = req.body;
    if (req.user.role !== 'user') {
      return res.status(403).json({ success: false, message: 'Only normal users can submit tasks' });
    }
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid task ID' });
    }

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    if (task.assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to submit this task' });
    }

    if (task.status === 'AWAITING_REVIEW') {
      return res.status(400).json({ success: false, message: 'Task is already awaiting review' });
    }

    if (task.status === 'COMPLETED') {
      return res.status(400).json({ success: false, message: 'Completed task cannot be submitted again' });
    }

    if (!workSummary) {
      return res.status(400).json({ success: false, message: 'Work summary is required for submission' });
    }

    // Attachment file path if uploaded
    let attachment = '';
    if (req.file) {
      attachment = `/uploads/${req.file.filename}`;
    }

    // Calculate submission count number
    const previousSubmissionsCount = await Submission.countDocuments({ taskId: task._id });
    const submissionNumber = previousSubmissionsCount + 1;

    // Create Submission record
    const submission = await Submission.create({
      taskId: task._id,
      userId: req.user._id,
      workSummary,
      completionNotes: completionNotes || '',
      attachment,
      additionalComments: additionalComments || '',
      submissionNumber,
      reviewStatus: 'PENDING',
    });

    // Update Task status to AWAITING_REVIEW
    task.status = 'AWAITING_REVIEW';
    if (task.progress < 100) {
      task.progress = 100; // Set visual progress to 100% on submit
    }
    await task.save();

    // Log Activity
    const actionText = submissionNumber > 1 ? 'TASK_RESUBMITTED' : 'SUBMITTED_FOR_REVIEW';
    await Activity.create({
      taskId: task._id,
      userId: req.user._id,
      action: actionText,
      description: `Submission #${submissionNumber} submitted for Admin review by ${req.user.name}`,
    });

    // Notify Admin users
    const adminUsers = await User.find({ role: 'admin' });
    for (const admin of adminUsers) {
      await Notification.create({
        userId: admin._id,
        title: submissionNumber > 1 ? 'Task Resubmitted for Review' : 'New Task Submission',
        message: `${req.user.name} submitted work for task "${task.title}" (Submission #${submissionNumber}).`,
        type: 'SUBMISSION_RECEIVED',
        relatedTaskId: task._id,
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Task submitted for Admin review successfully',
      submission,
      task,
    });
  } catch (error) {
    console.error('submitTask error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getMyTasks,
  getTaskById,
  startTask,
  updateTaskProgress,
  submitTask,
};
