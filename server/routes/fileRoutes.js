const express = require('express');
const router = express.Router();
const { downloadAttachment } = require('../controllers/fileController');
const { protect } = require('../middleware/auth');

router.get('/:filename', protect, downloadAttachment);

module.exports = router;
