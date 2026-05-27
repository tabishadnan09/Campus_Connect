const express = require('express');
const fs = require('fs');
const path = require('path');
const Student = require('../models/Student');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const coordinatorService = require('../services/coordinatorService');
const {
  DOCUMENT_FIELDS,
  resolveFilePath,
  getMimeType,
  fileExists
} = require('../utils/filePaths');

const router = express.Router();

router.use(protect);

const canAccessStudentFiles = async (requestingUser, student) => {
  if (!student) return false;

  const isOwner = student.userId.toString() === requestingUser._id.toString();
  if (isOwner) return true;

  if (requestingUser.role === 'admin') return true;

  if (requestingUser.role === 'tnp') {
    const coordinator = await User.findById(requestingUser._id);
    if (!coordinator) return false;

    return (
      (student.assignedCoordinator &&
        student.assignedCoordinator.toString() === requestingUser._id.toString()) ||
      student.branch === coordinator.branch
    );
  }

  return false;
};

const streamFile = (absolutePath, filename, inline, res) => {
  const contentType = getMimeType(filename);
  const stat = fs.statSync(absolutePath);

  res.setHeader('Content-Type', contentType);
  res.setHeader('Content-Length', stat.size);
  res.setHeader(
    'Content-Disposition',
    `${inline ? 'inline' : 'attachment'}; filename="${encodeURIComponent(filename)}"`
  );

  const fileStream = fs.createReadStream(absolutePath);
  fileStream.on('error', (error) => {
    console.error('File stream error:', error);
    if (!res.headersSent) {
      res.status(500).json({ success: false, message: 'Error reading file' });
    }
  });
  fileStream.pipe(res);
};

// @route   GET /api/files/student/:studentId/:field
// @desc    View student document inline (PDF/images)
// @access  Private
router.get('/student/:studentId/:field', async (req, res) => {
  try {
    const { studentId, field } = req.params;

    if (!DOCUMENT_FIELDS.includes(field)) {
      return res.status(400).json({ success: false, message: 'Invalid document field' });
    }

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    if (!(await canAccessStudentFiles(req.user, student))) {
      return res.status(403).json({ success: false, message: 'Unauthorized to view this file' });
    }

    const storedPath = student[field];
    if (!storedPath) {
      return res.status(404).json({ success: false, message: 'File not uploaded' });
    }

    const absolutePath = resolveFilePath(storedPath);
    if (!fileExists(storedPath)) {
      return res.status(404).json({ success: false, message: 'File not found on server' });
    }

    streamFile(absolutePath, path.basename(absolutePath), true, res);
  } catch (error) {
    console.error('View file error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// @route   GET /api/files/student/:studentId/:field/download
// @desc    Download student document
// @access  Private
router.get('/student/:studentId/:field/download', async (req, res) => {
  try {
    const { studentId, field } = req.params;

    if (!DOCUMENT_FIELDS.includes(field)) {
      return res.status(400).json({ success: false, message: 'Invalid document field' });
    }

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    if (!(await canAccessStudentFiles(req.user, student))) {
      return res.status(403).json({ success: false, message: 'Unauthorized to download this file' });
    }

    const storedPath = student[field];
    if (!storedPath) {
      return res.status(404).json({ success: false, message: 'File not uploaded' });
    }

    const absolutePath = resolveFilePath(storedPath);
    if (!fileExists(storedPath)) {
      return res.status(404).json({ success: false, message: 'File not found on server' });
    }

    streamFile(absolutePath, path.basename(absolutePath), false, res);
  } catch (error) {
    console.error('Download file error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

module.exports = router;
