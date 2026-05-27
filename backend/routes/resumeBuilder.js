const express = require('express');
const { body, validationResult } = require('express-validator');
const Student = require('../models/Student');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes are protected and student-only
router.use(protect);
router.use(authorize('student'));

// @route   GET /api/resume-builder
// @desc    Get student's resume builder data
// @access  Private (Student)
router.get('/', async (req, res) => {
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
        resumeData: student.resumeData || {},
        hasResume: !!student.resume,
        resumeUrl: student.resume ? `/api/resume/preview/${student._id}` : null,
        downloadUrl: student.resume ? `/api/resume/download/${student._id}` : null
      }
    });
  } catch (error) {
    console.error('Get resume builder data error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   PUT /api/resume-builder
// @desc    Update student's resume builder data
// @access  Private (Student)
router.put('/', [
  body('fullName').optional().notEmpty().withMessage('Full name is required'),
  body('email').optional().isEmail().withMessage('Please enter a valid email'),
  body('mobile').optional().matches(/^[6-9]\d{9}$/).withMessage('Please enter a valid 10-digit mobile number'),
  body('careerObjective').optional().isLength({ max: 500 }).withMessage('Career objective too long'),
  body('education').optional().isArray().withMessage('Education must be an array'),
  body('skills').optional().isArray().withMessage('Skills must be an array'),
  body('projects').optional().isArray().withMessage('Projects must be an array'),
  body('internships').optional().isArray().withMessage('Internships must be an array'),
  body('certifications').optional().isArray().withMessage('Certifications must be an array'),
  body('achievements').optional().isArray().withMessage('Achievements must be an array'),
  body('languages').optional().isArray().withMessage('Languages must be an array'),
  body('hobbies').optional().isArray().withMessage('Hobbies must be an array')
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

    // Update resume data
    student.resumeData = {
      ...student.resumeData,
      ...req.body,
      updatedAt: new Date()
    };

    await student.save();

    res.json({
      success: true,
      data: {
        resumeData: student.resumeData,
        message: 'Resume data updated successfully'
      }
    });
  } catch (error) {
    console.error('Update resume builder data error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   POST /api/resume-builder/generate-pdf
// @desc    Generate PDF from resume data
// @access  Private (Student)
router.post('/generate-pdf', async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user._id });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    if (!student.resumeData) {
      return res.status(400).json({
        success: false,
        message: 'No resume data found. Please create your resume first.'
      });
    }

    // For now, return a message that PDF generation is not implemented
    // In a real implementation, you would use a library like puppeteer or jsPDF
    res.status(501).json({
      success: false,
      message: 'PDF generation not implemented yet. This would require a PDF generation library.'
    });
  } catch (error) {
    console.error('Generate PDF error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   DELETE /api/resume-builder
// @desc    Clear student's resume builder data
// @access  Private (Student)
router.delete('/', async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user._id });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    // Clear resume data
    student.resumeData = undefined;
    await student.save();

    res.json({
      success: true,
      message: 'Resume data cleared successfully'
    });
  } catch (error) {
    console.error('Clear resume builder data error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   GET /api/resume-builder/templates
// @desc    Get available resume templates
// @access  Private (Student)
router.get('/templates', async (req, res) => {
  try {
    // Return available resume templates
    const templates = [
      {
        id: 'modern',
        name: 'Modern Professional',
        description: 'Clean and modern design suitable for tech professionals',
        preview: '/templates/modern-preview.png'
      },
      {
        id: 'classic',
        name: 'Classic Professional',
        description: 'Traditional resume format suitable for all industries',
        preview: '/templates/classic-preview.png'
      },
      {
        id: 'creative',
        name: 'Creative Design',
        description: 'Modern design for creative professionals',
        preview: '/templates/creative-preview.png'
      },
      {
        id: 'minimal',
        name: 'Minimal Clean',
        description: 'Simple and clean design with minimal elements',
        preview: '/templates/minimal-preview.png'
      }
    ];

    res.json({
      success: true,
      data: {
        templates
      }
    });
  } catch (error) {
    console.error('Get templates error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;
