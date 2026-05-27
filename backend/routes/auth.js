const express = require('express');
const { body, validationResult } = require('express-validator');
const router = express.Router();

// Import controllers
const {
  register,
  login,
  getMe,
  logout
} = require('../controllers/authController');

// Import middleware
const { protect } = require('../middleware/auth');
const { uploadRegistrationFields } = require('../middleware/upload');

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', uploadRegistrationFields, [
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('fullName').notEmpty().withMessage('Full name is required'),
  body('dateOfBirth').notEmpty().withMessage('Date of birth is required'),
  body('mobileNumber').matches(/^[6-9]\d{9}$/).withMessage('Please enter a valid 10-digit mobile number'),
  body('studentId').notEmpty().withMessage('Student ID is required'),
  body('program').isIn(['btech', 'mba']).withMessage('Program must be btech or mba'),
  body('branch').optional().notEmpty().withMessage('Branch is required'),
  body('mbaYear').optional().isIn(['1', '2']).withMessage('MBA year must be 1 or 2'),
  body('tenthPercentage').isFloat({ min: 0, max: 100 }).withMessage('10th percentage must be between 0 and 100'),
  body('twelfthPercentage').optional().isFloat({ min: 0, max: 100 }).withMessage('12th percentage must be between 0 and 100'),
  body('diplomaPercentage').optional().isFloat({ min: 0, max: 100 }).withMessage('Diploma percentage must be between 0 and 100'),
  body('currentYear').isInt({ min: 1, max: 4 }).withMessage('Current year must be between 1 and 4'),
  body('currentSemester').isInt({ min: 1, max: 8 }).withMessage('Current semester must be between 1 and 8'),
  body('role').optional().isIn(['student', 'admin', 'tnp']).withMessage('Invalid role')
], register);

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', [
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('password').notEmpty().withMessage('Password is required')
], login);

// @route   GET /api/auth/me
// @desc    Get current logged in user
// @access  Private
router.get('/me', protect, getMe);

// @route   POST /api/auth/logout
// @desc    Logout user
// @access  Private
router.post('/logout', protect, logout);

module.exports = router;
