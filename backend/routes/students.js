const express = require('express');
const { body, validationResult } = require('express-validator');
const Student = require('../models/Student');
const User = require('../models/User');
const { protect, authorize, getStudentProfile } = require('../middleware/auth');
const { uploadSingle, uploadMultiple, getFileInfo } = require('../middleware/upload');

const router = express.Router();

// All routes are protected
router.use(protect);

// @route   GET /api/students/profile
// @desc    Get student profile
// @access  Private (Student)
router.get('/profile', authorize('student'), getStudentProfile, async (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        user: req.user.getPublicProfile(),
        student: req.student.toObject ? req.student.toObject() : req.student
      }
    });
  } catch (error) {
    console.error('Get student profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   PUT /api/students/profile
// @desc    Update student profile
// @access  Private (Student)
router.put('/profile', authorize('student'), [
  body('fullName').optional().notEmpty().withMessage('Full name cannot be empty'),
  body('mobileNumber').optional().matches(/^[6-9]\d{9}$/).withMessage('Please enter a valid 10-digit mobile number'),
  body('tenthPercentage').optional().isFloat({ min: 0, max: 100 }).withMessage('10th percentage must be between 0 and 100'),
  body('twelfthPercentage').optional().isFloat({ min: 0, max: 100 }).withMessage('12th percentage must be between 0 and 100'),
  body('currentCGPA').optional().isFloat({ min: 0, max: 10 }).withMessage('CGPA must be between 0 and 10'),
  body('activeBacklogs').optional().isInt({ min: 0 }).withMessage('Active backlogs must be non-negative')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const student = await Student.findOne({ userId: req.user._id });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    // Update allowed fields
    const allowedUpdates = [
      'fullName', 'mobileNumber', 'tenthPercentage', 'twelfthPercentage',
      'currentCGPA', 'activeBacklogs', 'clearedBacklogs', 'skills', 'projects',
      'address', 'linkedin', 'github', 'portfolio', 'internshipDetails'
    ];

    const updates = {};
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const updatedStudent = await Student.findByIdAndUpdate(
      student._id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedStudent
    });
  } catch (error) {
    console.error('Update student profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   POST /api/students/upload/resume
// @desc    Upload resume
// @access  Private (Student)
router.post('/upload/resume', authorize('student'), uploadSingle('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const student = await Student.findOne({ userId: req.user._id });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    // Update resume path
    student.resume = req.file.path;
    await student.save();

    res.json({
      success: true,
      message: 'Resume uploaded successfully',
      data: {
        resume: getFileInfo(req.file)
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

// @route   POST /api/students/upload/internship-offer
// @desc    Upload internship offer letter
// @access  Private (Student)
router.post('/upload/internship-offer', authorize('student'), uploadSingle('internshipOfferLetter'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const student = await Student.findOne({ userId: req.user._id });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    // Update internship offer letter path
    student.internshipOfferLetter = req.file.path;
    student.internshipDone = true;
    await student.save();

    res.json({
      success: true,
      message: 'Internship offer letter uploaded successfully',
      data: {
        internshipOfferLetter: getFileInfo(req.file)
      }
    });
  } catch (error) {
    console.error('Upload internship offer error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   PUT /api/students/resume-data
// @desc    Save resume builder data
// @access  Private (Student)
router.put('/resume-data', authorize('student'), async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user._id });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    // Update resume data
    student.resumeData = req.body;
    await student.save();

    res.json({
      success: true,
      message: 'Resume data saved successfully',
      data: student.resumeData
    });
  } catch (error) {
    console.error('Save resume data error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   GET /api/students/resume-data
// @desc    Get resume builder data
// @access  Private (Student)
router.get('/resume-data', authorize('student'), async (req, res) => {
  try {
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
        resumeData: student.resumeData || {}
      }
    });
  } catch (error) {
    console.error('Get resume data error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   GET /api/students/placement-drives
// @desc    Get available placement drives
// @access  Private (Student)
router.get('/placement-drives', authorize('student'), async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user._id });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    const PlacementDrive = require('../models/PlacementDrive');
    const drives = await PlacementDrive.find({
      status: 'registration_open',
      isActive: true,
      'schedule.registrationDeadline': { $gt: new Date() }
    }).sort({ 'schedule.registrationDeadline': 1 });

    // Filter drives based on student eligibility
    const eligibleDrives = drives.filter(drive => {
      const eligibility = student.checkEligibility(drive.eligibility);
      return eligibility.eligible;
    });

    res.json({
      success: true,
      data: {
        drives: eligibleDrives,
        total: eligibleDrives.length
      }
    });
  } catch (error) {
    console.error('Get placement drives error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   POST /api/students/apply/:driveId
// @desc    Apply for placement drive
// @access  Private (Student)
router.post('/apply/:driveId', authorize('student'), async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user._id });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    const PlacementDrive = require('../models/PlacementDrive');
    const drive = await PlacementDrive.findById(req.params.driveId);
    
    if (!drive) {
      return res.status(404).json({
        success: false,
        message: 'Placement drive not found'
      });
    }

    // Check if registration is open
    if (!drive.isRegistrationOpen()) {
      return res.status(400).json({
        success: false,
        message: 'Registration is closed for this drive'
      });
    }

    // Check eligibility
    const eligibility = student.checkEligibility(drive.eligibility);
    if (!eligibility.eligible) {
      return res.status(400).json({
        success: false,
        message: eligibility.reason || 'Not eligible for this drive'
      });
    }

    // Check if already applied
    const alreadyApplied = student.applications.some(
      app => app.placementDrive.toString() === drive._id.toString()
    );

    if (alreadyApplied) {
      return res.status(400).json({
        success: false,
        message: 'Already applied for this drive'
      });
    }

    // Add application
    student.applications.push({
      placementDrive: drive._id,
      appliedDate: new Date(),
      status: 'applied'
    });

    await student.save();

    // Update drive statistics
    await drive.updateStatistics();

    res.json({
      success: true,
      message: 'Applied successfully',
      data: {
        applicationId: student.applications[student.applications.length - 1]._id
      }
    });
  } catch (error) {
    console.error('Apply for drive error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   GET /api/students/applications
// @desc    Get student applications
// @access  Private (Student)
router.get('/applications', authorize('student'), async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user._id })
      .populate({
        path: 'applications.placementDrive',
        populate: {
          path: 'createdBy',
          select: 'email'
        }
      });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    res.json({
      success: true,
      data: {
        applications: student.applications,
        total: student.applications.length
      }
    });
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   GET /api/students/announcements
// @desc    Get student announcements
// @access  Private (Student)
router.get('/announcements', authorize('student'), async (req, res) => {
  try {
    const Announcement = require('../models/Announcement');
    const announcements = await Announcement.find({
      isActive: true,
      targetAudience: { $in: ['all', 'student'] },
      $or: [
        { expiryDate: { $exists: false } },
        { expiryDate: null },
        { expiryDate: { $gt: new Date() } }
      ]
    })
      .populate('createdBy', 'email name role')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({
      success: true,
      data: {
        announcements,
        total: announcements.length
      }
    });
  } catch (error) {
    console.error('Get announcements error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;
