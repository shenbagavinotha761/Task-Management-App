const express = require('express');
const router = express.Router();
const { getMyTasks, getTaskById, startTask, updateTaskProgress, submitTask } = require('../controllers/taskController');
const { protect } = require('../middleware/auth');
const upload = require('../utils/upload');

router.get('/my', protect, getMyTasks);
router.get('/:id', protect, getTaskById);
router.put('/:id/start', protect, startTask);
router.put('/:id/progress', protect, updateTaskProgress);
router.post('/:id/submit', protect, upload.single('attachment'), submitTask);

module.exports = router;
