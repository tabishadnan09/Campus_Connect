const path = require('path');
const fs = require('fs');

const BACKEND_ROOT = path.join(__dirname, '..');
const UPLOADS_ROOT = path.join(BACKEND_ROOT, 'uploads');

const DOCUMENT_FIELDS = [
  'resume',
  'tenthMarksheet',
  'twelfthMarksheet',
  'diplomaMarksheet',
  'internshipOfferLetter'
];

/**
 * Store relative web-accessible path: uploads/marksheets/file.pdf
 */
const normalizeStoredPath = (filePath) => {
  if (!filePath) return null;

  const normalized = String(filePath).replace(/\\/g, '/');
  const uploadsIndex = normalized.toLowerCase().indexOf('uploads/');

  if (uploadsIndex !== -1) {
    return normalized.slice(uploadsIndex);
  }

  if (normalized.startsWith('uploads/')) {
    return normalized;
  }

  return `uploads/documents/${path.basename(normalized)}`;
};

/**
 * Resolve stored path to absolute filesystem path for reading
 */
const resolveFilePath = (storedPath) => {
  if (!storedPath) return null;

  const normalized = String(storedPath).replace(/\\/g, '/');

  if (path.isAbsolute(storedPath)) {
    return storedPath;
  }

  if (/^[A-Za-z]:\//.test(normalized)) {
    return storedPath.replace(/\//g, path.sep);
  }

  if (normalized.startsWith('uploads/')) {
    return path.join(BACKEND_ROOT, normalized);
  }

  return path.join(UPLOADS_ROOT, normalized);
};

const getMimeType = (filename) => {
  const ext = path.extname(filename).toLowerCase();
  const mimeTypes = {
    '.pdf': 'application/pdf',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.doc': 'application/msword',
    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  };
  return mimeTypes[ext] || 'application/octet-stream';
};

const getPublicFileUrl = (storedPath) => {
  const normalized = normalizeStoredPath(storedPath);
  if (!normalized) return null;
  return `/${normalized}`;
};

const fileExists = (storedPath) => {
  const absolute = resolveFilePath(storedPath);
  return absolute ? fs.existsSync(absolute) : false;
};

// Normalize existing DB paths (absolute Windows paths → uploads/...)
const normalizeStudentFilePathsInDb = async () => {
  try {
    const Student = require('../models/Student');
    const students = await Student.find({
      $or: DOCUMENT_FIELDS.map((field) => ({
        [field]: { $exists: true, $ne: null, $ne: '' }
      }))
    });

    let updated = 0;
    for (const student of students) {
      let changed = false;
      for (const field of DOCUMENT_FIELDS) {
        if (student[field]) {
          const normalized = normalizeStoredPath(student[field]);
          if (normalized && normalized !== student[field]) {
            student[field] = normalized;
            changed = true;
          }
        }
      }
      if (changed) {
        await student.save();
        updated++;
      }
    }

    if (updated > 0) {
      console.log(`✅ Normalized file paths for ${updated} student record(s)`);
    }
    return updated;
  } catch (error) {
    console.error('Error normalizing student file paths:', error);
    return 0;
  }
};

module.exports = {
  BACKEND_ROOT,
  UPLOADS_ROOT,
  DOCUMENT_FIELDS,
  normalizeStoredPath,
  resolveFilePath,
  getMimeType,
  getPublicFileUrl,
  fileExists,
  normalizeStudentFilePathsInDb
};
