const User = require('../models/User');
const Task = require('../models/Task');
const bcrypt = require('bcryptjs');

// @desc    Get user profile with task metrics
// @route   GET /api/user/profile
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId).select('-password');

    const totalAssigned = await Task.countDocuments({ assignedTo: userId });
    const completedTasks = await Task.countDocuments({ assignedTo: userId, status: 'COMPLETED' });
    const pendingTasks = await Task.countDocuments({
      assignedTo: userId,
      status: { $in: ['ASSIGNED', 'IN_PROGRESS', 'REJECTED'] },
    });
    const awaitingReview = await Task.countDocuments({ assignedTo: userId, status: 'AWAITING_REVIEW' });
    const overdueTasks = await Task.countDocuments({ assignedTo: userId, status: 'OVERDUE' });

    const completionRate = totalAssigned > 0 ? Math.round((completedTasks / totalAssigned) * 100) : 0;

    return res.json({
      success: true,
      user,
      stats: {
        totalAssigned,
        completedTasks,
        pendingTasks,
        awaitingReview,
        overdueTasks,
        completionRate,
      },
    });
  } catch (error) {
    console.error('getUserProfile error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/user/profile
// @access  Private
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('+password');

    if (req.body.name) user.name = req.body.name;
    if (req.body.email) user.email = req.body.email;

    if (req.body.currentPassword && req.body.newPassword) {
      const isMatch = await user.matchPassword(req.body.currentPassword);
      if (!isMatch) {
        return res.status(400).json({ success: false, message: 'Current password is incorrect' });
      }
      user.password = req.body.newPassword;
    }

    const updatedUser = await user.save();

    return res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        status: updatedUser.status,
      },
    });
  } catch (error) {
    console.error('updateUserProfile error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getUserProfile,
  updateUserProfile,
};
