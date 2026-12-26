const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const { UPLOAD_DIR, MAX_UPLOAD_BYTES, USE_POSTGRES } = require('../config');

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'text/csv',
  'text/plain',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/msword'
]);

const ALLOWED_EXTENSIONS = new Set([
  '.pdf',
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.csv',
  '.txt',
  '.xlsx',
  '.docx',
  '.doc'
]);

function generateStoredName(originalName) {
  const ext = path.extname(originalName || '').toLowerCase();
  const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : '.bin';
  const token = crypto.randomBytes(16).toString('hex');
  return `${Date.now()}-${token}${safeExt}`;
}

// On Vercel/Postgres, store private documents in memory → Postgres BYTEA so zero files are lost on cold starts.
// On local SQLite dev, store directly on local disk.
const storage = USE_POSTGRES
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: (req, file, cb) => {
        cb(null, UPLOAD_DIR);
      },
      filename: (req, file, cb) => {
        cb(null, generateStoredName(file.originalname));
      }
    });

function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext) || !ALLOWED_MIME_TYPES.has(file.mimetype)) {
    return cb(
      new Error('Unsupported file type. Allowed: PDF, JPG, PNG, WEBP, CSV, TXT, DOC, DOCX, XLSX.')
    );
  }
  cb(null, true);
}

const uploadDocument = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_UPLOAD_BYTES,
    files: 1
  }
});

module.exports = { uploadDocument, generateStoredName };
