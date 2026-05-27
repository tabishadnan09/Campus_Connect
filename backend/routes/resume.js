const express = require('express');
const path = require('path');
const fs = require('fs');
const Student = require('../models/Student');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { uploadSingle } = require('../middleware/upload');
const { normalizeStoredPath, resolveFilePath, getMimeType, fileExists } = require('../utils/filePaths');

const router = express.Router();

// All routes are protected
router.use(protect);

// Security middleware to validate file access
const validateFileAccess = (req, res, next) => {
  const studentId = req.params.studentId;
  
  // Validate studentId format
  if (!studentId || !studentId.match(/^[0-9a-fA-F]{24}$/)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid student ID format'
    });
  }
  
  // Rate limiting check (simple in-memory rate limiting)
  const clientId = req.ip + ':' + (req.user._id || 'anonymous');
  const now = Date.now();
  const windowStart = now - (60 * 1000); // 1 minute window
  
  if (!req.app.locals.rateLimits) {
    req.app.locals.rateLimits = {};
  }
  
  if (!req.app.locals.rateLimits[clientId]) {
    req.app.locals.rateLimits[clientId] = [];
  }
  
  // Clean old entries
  req.app.locals.rateLimits[clientId] = req.app.locals.rateLimits[clientId].filter(
    timestamp => timestamp > windowStart
  );
  
  // Check rate limit (max 10 requests per minute)
  if (req.app.locals.rateLimits[clientId].length >= 10) {
    return res.status(429).json({
      success: false,
      message: 'Too many requests. Please try again later.'
    });
  }
  
  req.app.locals.rateLimits[clientId].push(now);
  next();
};

// @route   GET /api/resume/download/:studentId
// @desc    Download student resume
// @access  Private (Admin, TNP, or Student themselves)
router.get('/download/:studentId', validateFileAccess, async (req, res) => {
  try {
    const studentId = req.params.studentId;
    const requestingUser = req.user;

    // Find the student
    const student = await Student.findById(studentId).populate('userId');
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Check authorization: Admin, TNP (same branch), or student themselves
    const isOwner = student.userId._id.toString() === requestingUser._id.toString();
    const isAdmin = requestingUser.role === 'admin';
    let isTNP = false;
    if (requestingUser.role === 'tnp') {
      const coordinator = await User.findById(requestingUser._id);
      isTNP =
        (student.assignedCoordinator &&
          student.assignedCoordinator.toString() === requestingUser._id.toString()) ||
        student.branch === coordinator?.branch;
    }

    if (!isOwner && !isAdmin && !isTNP) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to download this resume'
      });
    }

    if (!student.resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    if (!fileExists(student.resume)) {
      return res.status(404).json({
        success: false,
        message: 'Resume file not found on server'
      });
    }

    const absolutePath = resolveFilePath(student.resume);
    const filename = path.basename(absolutePath);
    const stat = fs.statSync(absolutePath);

    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(filename)}"`);
    res.setHeader('Content-Type', getMimeType(filename));
    res.setHeader('Content-Length', stat.size);

    const fileStream = fs.createReadStream(absolutePath);
    fileStream.on('error', (error) => {
      console.error('File stream error:', error);
      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          message: 'Error reading file'
        });
      }
    });
    fileStream.pipe(res);

  } catch (error) {
    console.error('Download resume error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   GET /api/resume/preview/:studentId
// @desc    Preview student resume (inline)
// @access  Private (Admin, TNP, or Student themselves)
router.get('/preview/:studentId', validateFileAccess, async (req, res) => {
  try {
    const studentId = req.params.studentId;
    const requestingUser = req.user;

    // Find the student
    const student = await Student.findById(studentId).populate('userId');
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Check authorization: Admin, TNP (same branch), or student themselves
    const isOwner = student.userId._id.toString() === requestingUser._id.toString();
    const isAdmin = requestingUser.role === 'admin';
    let isTNP = false;
    if (requestingUser.role === 'tnp') {
      const coordinator = await User.findById(requestingUser._id);
      isTNP =
        (student.assignedCoordinator &&
          student.assignedCoordinator.toString() === requestingUser._id.toString()) ||
        student.branch === coordinator?.branch;
    }

    if (!isOwner && !isAdmin && !isTNP) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to preview this resume'
      });
    }

    if (!student.resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    if (!fileExists(student.resume)) {
      return res.status(404).json({
        success: false,
        message: 'Resume file not found on server'
      });
    }

    const absolutePath = resolveFilePath(student.resume);
    const filename = path.basename(absolutePath);

    res.setHeader('Content-Type', getMimeType(filename));
    res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(filename)}"`);

    const fileStream = fs.createReadStream(absolutePath);
    fileStream.on('error', (error) => {
      console.error('File stream error:', error);
      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          message: 'Error reading file'
        });
      }
    });
    fileStream.pipe(res);

  } catch (error) {
    console.error('Preview resume error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   GET /api/resume/my-resume
// @desc    Get current student's resume info
// @access  Private (Student only)
router.get('/my-resume', async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({
        success: false,
        message: 'Only students can access their resume'
      });
    }

    const student = await Student.findOne({ userId: req.user._id });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    res.json({
      success: true,
      data: {
        hasResume: !!student.resume,
        resumePath: student.resume,
        resumeData: student.resumeData,
        filename: student.resume ? path.basename(student.resume) : null
      }
    });

  } catch (error) {
    console.error('Get resume info error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   POST /api/resume/upload
// @desc    Upload or update resume (for existing students)
// @access  Private (Student only)
router.post('/upload', uploadSingle('resume'), async (req, res) => {
  try {
    // Only students can upload their own resume
    if (req.user.role !== 'student') {
      return res.status(403).json({
        success: false,
        message: 'Only students can upload resumes'
      });
    }

    // Find student profile
    const student = await Student.findOne({ userId: req.user._id });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    const oldPath = student.resume ? resolveFilePath(student.resume) : null;
    if (oldPath && fs.existsSync(oldPath)) {
      fs.unlinkSync(oldPath);
    }

    student.resume = normalizeStoredPath(req.file.path);
    await student.save();

    res.status(200).json({
      success: true,
      message: 'Resume uploaded successfully',
      data: {
        resume: req.file.path,
        filename: req.file.filename,
        originalName: req.file.originalname
      }
    });

  } catch (error) {
    console.error('Upload resume error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   DELETE /api/resume/:studentId
// @desc    Delete student resume
// @access  Private (Admin or Student themselves)
router.delete('/:studentId', async (req, res) => {
  try {
    const studentId = req.params.studentId;
    const requestingUser = req.user;

    // Find the student
    const student = await Student.findById(studentId).populate('userId');
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Check authorization: Admin or student themselves
    const isOwner = student.userId._id.toString() === requestingUser._id.toString();
    const isAdmin = requestingUser.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to delete this resume'
      });
    }

    // Check if resume exists
    if (!student.resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    const absolutePath = student.resume ? resolveFilePath(student.resume) : null;
    if (absolutePath && fs.existsSync(absolutePath)) {
      fs.unlinkSync(absolutePath);
    }

    // Remove resume reference from database
    student.resume = undefined;
    await student.save();

    res.json({
      success: true,
      message: 'Resume deleted successfully'
    });

  } catch (error) {
    console.error('Delete resume error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;
