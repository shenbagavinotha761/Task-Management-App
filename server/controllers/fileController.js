const fs = require('fs');
const path = require('path');
const Task = require('../models/Task');
const Submission = require('../models/Submission');

const uploadsDir = path.resolve(__dirname, '../uploads');
const attachmentFilenamePattern = /^attachment-\d+-(?:\d{1,10}|[a-f\d]{32})\.(?:jpe?g|png|gif|pdf|docx?|zip|txt)$/i;

const downloadAttachment = async (req, res) => {
  try {
    const { filename } = req.params;
    if (path.basename(filename) !== filename || !attachmentFilenamePattern.test(filename)) {
      return res.status(400).json({ success: false, message: 'Invalid attachment name' });
    }

    const storedPath = `/uploads/${filename}`;
    const [tasks, submissions] = await Promise.all([
      Task.find({ attachment: storedPath }).select('_id'),
      Submission.find({ attachment: storedPath }).select('taskId'),
    ]);

    const relatedTaskIds = [...new Set([
      ...tasks.map((task) => task._id.toString()),
      ...submissions.map((submission) => submission.taskId.toString()),
    ])];
    if (relatedTaskIds.length === 0) {
      return res.status(404).json({ success: false, message: 'Attachment not found' });
    }

    const relatedTasks = await Task.find({ _id: { $in: relatedTaskIds } }).select('_id assignedTo');
    if (relatedTasks.length !== relatedTaskIds.length) {
      return res.status(404).json({ success: false, message: 'Attachment not found' });
    }

    if (
      req.user.role !== 'admin' &&
      relatedTasks.some((task) => task.assignedTo.toString() !== req.user._id.toString())
    ) {
      return res.status(403).json({ success: false, message: 'You are not authorized to access this attachment' });
    }

    const filePath = path.resolve(uploadsDir, filename);
    const file = await fs.promises.stat(filePath).catch((error) => {
      if (error.code === 'ENOENT') return null;
      throw error;
    });
    if (!file || !file.isFile()) {
      return res.status(404).json({ success: false, message: 'Attachment not found' });
    }

    return res.download(filePath, filename, {
      headers: { 'X-Content-Type-Options': 'nosniff' },
    }, (error) => {
      if (error && !res.headersSent) {
        return res.status(error.code === 'ENOENT' ? 404 : 500).json({
          success: false,
          message: error.code === 'ENOENT' ? 'Attachment not found' : 'Unable to download attachment',
        });
      }
    });
  } catch (error) {
    console.error('downloadAttachment error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to download attachment' });
  }
};

module.exports = { downloadAttachment };
