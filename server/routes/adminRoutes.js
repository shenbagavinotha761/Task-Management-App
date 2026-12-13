const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../utils/upload');

// Apply Protect & AdminOnly to all admin routes
router.use(protect, adminOnly);

// Tasks management
router.post('/tasks', upload.single('attachment'), createTask);
router.get('/tasks', getAllTasks);
router.get('/tasks/:id', getAdminTaskById);
router.put('/tasks/:id', upload.single('attachment'), updateTask);
router.delete('/tasks/:id', deleteTask);

// Submissions review
router.get('/submissions', getSubmissions);
router.get('/submissions/:id', getSubmissionById);
router.put('/submissions/:id/approve', approveSubmission);
router.put('/submissions/:id/reject', rejectSubmission);

// User management
router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);
router.put('/users/:id/status', updateUserStatus);

// Dashboard & Analytics
router.get('/dashboard', getAdminDashboard);
router.get('/analytics', getAdminAnalytics);

module.exports = router;
