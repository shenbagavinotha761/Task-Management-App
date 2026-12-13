const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const allowedMimeTypes = {
  '.jpg': ['image/jpeg'],
  '.jpeg': ['image/jpeg'],
  '.png': ['image/png'],
  '.gif': ['image/gif'],
  '.pdf': ['application/pdf'],
  '.doc': ['application/msword'],
  '.docx': ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  '.zip': ['application/zip', 'application/x-zip-compressed'],
  '.txt': ['text/plain'],
};

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, uploadsDir);
  },
  filename(req, file, cb) {
    const extension = path.extname(file.originalname).toLowerCase();
    const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(16).toString('hex')}`;
    cb(null, `${file.fieldname}-${uniqueSuffix}${extension}`);
  },
});

function checkFileType(file, cb) {
  const extension = path.extname(file.originalname).toLowerCase();
  const supportedMimeTypes = allowedMimeTypes[extension];

  if (supportedMimeTypes && supportedMimeTypes.includes(file.mimetype)) {
    return cb(null, true);
  }

  const error = new Error('Unsupported file type. Use an allowed image, document, or ZIP file.');
  error.status = 400;
  return cb(error);
}

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024, files: 1, fields: 20, parts: 21, fieldSize: 1024 * 1024 },
  fileFilter: checkFileType,
});

const hasExpectedContent = async (file) => {
  const extension = path.extname(file.originalname).toLowerCase();
  const buffer = Buffer.alloc(extension === '.txt' ? 4096 : 8);
  const handle = await fs.promises.open(file.path, 'r');
  let bytesRead;
  try {
    ({ bytesRead } = await handle.read(buffer, 0, buffer.length, 0));
  } finally {
    await handle.close();
  }

  const header = buffer.subarray(0, bytesRead);
  if (header.length === 0) return false;

  switch (extension) {
    case '.jpg':
    case '.jpeg':
      return header.length >= 3 && header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
    case '.png':
      return header.length >= 8 && header.equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    case '.gif':
      return header.subarray(0, 6).toString('ascii') === 'GIF87a' || header.subarray(0, 6).toString('ascii') === 'GIF89a';
    case '.pdf':
      return header.subarray(0, 5).toString('ascii') === '%PDF-';
    case '.doc':
      return header.equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]));
    case '.docx':
    case '.zip':
      return header[0] === 0x50 && header[1] === 0x4b && [0x03, 0x05, 0x07].includes(header[2]) && [0x04, 0x06, 0x08].includes(header[3]);
    case '.txt':
      return !header.some((byte) => byte === 0 || (byte < 0x20 && ![0x09, 0x0a, 0x0c, 0x0d].includes(byte)));
    default:
      return false;
  }
};

const uploadAttachment = (req, res, next) => {
  upload.single('attachment')(req, res, async (error) => {
    if (error) {
      if (error instanceof multer.MulterError) {
        const message = error.code === 'LIMIT_FILE_SIZE'
          ? 'Attachment exceeds the 10 MB size limit'
          : 'Invalid file upload';
        return res.status(400).json({ success: false, message });
      }
      if (error.status === 400) {
        return res.status(400).json({ success: false, message: error.message });
      }
      return next(error);
    }

    if (!req.file) return next();

    try {
      if (!(await hasExpectedContent(req.file))) {
        await fs.promises.unlink(req.file.path);
        return res.status(400).json({ success: false, message: 'File contents do not match the declared file type' });
      }
      return next();
    } catch (validationError) {
      try {
        await fs.promises.unlink(req.file.path);
      } catch (cleanupError) {
        if (cleanupError.code !== 'ENOENT') {
          console.error('Uploaded file cleanup failed:', cleanupError.message);
        }
      }
      console.error('Attachment validation failed:', validationError.message);
      return res.status(500).json({ success: false, message: 'Unable to validate uploaded file' });
    }
  });
};

module.exports = uploadAttachment;
