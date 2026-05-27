const User = require('../models/User');
const Student = require('../models/Student');
const jwt = require('jsonwebtoken');
const coordinatorService = require('../services/coordinatorService');
const { normalizeStoredPath } = require('../utils/filePaths');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};

// Parse and normalize student fields from multipart/form-data
const parseStudentRegistrationData = (body) => {
  const data = { ...body };

  const numericFields = [
    'tenthPercentage', 'twelfthPercentage', 'diplomaPercentage',
    'currentYear', 'currentSemester', 'currentCGPA'
  ];
  numericFields.forEach((field) => {
    if (data[field] !== undefined && data[field] !== '' && data[field] !== null) {
      data[field] = Number(data[field]);
    } else if (data[field] === '') {
      delete data[field];
    }
  });

  if (data.internshipDone !== undefined) {
    data.internshipDone = data.internshipDone === true || data.internshipDone === 'true';
  }

  if (data.dateOfBirth) {
    data.dateOfBirth = new Date(data.dateOfBirth);
  }

  if (data.studentId) {
    data.studentId = String(data.studentId).toUpperCase().trim();
  }

  if (data.branch) {
    data.branch = String(data.branch).toUpperCase().trim();
  }

  return data;
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  let createdUser = null;

  try {
    const { email, password, role, confirmPassword, ...rawStudentData } = req.body;
    const studentData = parseStudentRegistrationData(rawStudentData);
    const userRole = role || 'student';

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Create user
    const user = new User({
      email,
      password,
      role: userRole,
      isApproved: false,
      status: 'pending'
    });

    await user.save();
    createdUser = user;

    let student = null;

    // If student, create student profile
    if (user.role === 'student') {
      // Set courseType based on program
      if (studentData.program) {
        studentData.courseType = studentData.program === 'btech' ? 'BTECH' : 'MBA';
      }
      
      // For MBA students, set branch to MBA
      if (studentData.program === 'mba') {
        studentData.branch = 'MBA';
      }
      
      // Handle file uploads — store relative paths (uploads/marksheets/...)
      if (req.files) {
        if (req.files.tenthMarksheet?.[0]) {
          studentData.tenthMarksheet = normalizeStoredPath(req.files.tenthMarksheet[0].path);
        }
        if (req.files.twelfthMarksheet?.[0]) {
          studentData.twelfthMarksheet = normalizeStoredPath(req.files.twelfthMarksheet[0].path);
        }
        if (req.files.diplomaMarksheet?.[0]) {
          studentData.diplomaMarksheet = normalizeStoredPath(req.files.diplomaMarksheet[0].path);
        }
        if (req.files.resume?.[0]) {
          studentData.resume = normalizeStoredPath(req.files.resume[0].path);
        }
        if (req.files.internshipOfferLetter?.[0]) {
          studentData.internshipOfferLetter = normalizeStoredPath(req.files.internshipOfferLetter[0].path);
        }
      }
      
      // Handle optional academic fields - remove if empty
      if (!studentData.twelfthPercentage) {
        delete studentData.twelfthPercentage;
      }
      if (!studentData.diplomaPercentage) {
        delete studentData.diplomaPercentage;
      }
      
      // Validate marksheet requirements based on program
      if (studentData.program === 'btech') {
        // For B.Tech: 10th is mandatory, either 12th or Diploma is required
        if (!studentData.tenthMarksheet) {
          return res.status(400).json({
            success: false,
            message: '10th marksheet is required for B.Tech students'
          });
        }
        
        // Check conditional logic: if no 12th percentage, must have diploma
        if (!studentData.twelfthPercentage && !studentData.diplomaPercentage) {
          return res.status(400).json({
            success: false,
            message: 'Either 12th or Diploma percentage is required for B.Tech students'
          });
        }
        
        // If 12th percentage is provided, 12th marksheet should be uploaded
        if (studentData.twelfthPercentage && !studentData.twelfthMarksheet) {
          return res.status(400).json({
            success: false,
            message: '12th marksheet is required when 12th percentage is provided'
          });
        }
        
        // If diploma percentage is provided, diploma marksheet should be uploaded
        if (studentData.diplomaPercentage && !studentData.diplomaMarksheet) {
          return res.status(400).json({
            success: false,
            message: 'Diploma marksheet is required when diploma percentage is provided'
          });
        }
      } else if (studentData.program === 'mba') {
        // For MBA: 10th and 12th marksheets are mandatory
        if (!studentData.tenthMarksheet) {
          return res.status(400).json({
            success: false,
            message: '10th marksheet is required for MBA students'
          });
        }
        
        if (!studentData.twelfthMarksheet) {
          return res.status(400).json({
            success: false,
            message: '12th marksheet is required for MBA students'
          });
        }
      }
      
      // Route student to appropriate coordinator
      const assignedCoordinator = await coordinatorService.routeStudentToCoordinator(
        studentData.branch,
        studentData.program
      );

      if (!assignedCoordinator) {
        await User.findByIdAndDelete(user._id);
        createdUser = null;
        return res.status(400).json({
          success: false,
          message: `No TNP coordinator found for branch ${studentData.branch}. Please contact the admin.`
        });
      }
      
      student = new Student({
        userId: user._id,
        ...studentData,
        assignedCoordinator: assignedCoordinator._id
      });
      await student.save();

      console.log(`✅ Student registered: ${student.fullName} (${student.branch}) → Coordinator: ${assignedCoordinator.name || assignedCoordinator.email}`);
    }

    res.status(201).json({
      success: true,
      data: {
        user: user.getPublicProfile(),
        student: user.role === 'student' ? student : null
      },
      message: user.role === 'student'
        ? 'Registration successful! Please wait for TNP Coordinator approval.'
        : 'Registration successful!'
    });

  } catch (error) {
    console.error('Registration error:', error);

    // Roll back user if student profile creation failed
    if (createdUser) {
      await Student.findOneAndDelete({ userId: createdUser._id });
      await User.findByIdAndDelete(createdUser._id);
    }

    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0] || 'field';
      return res.status(400).json({
        success: false,
        message: `A student with this ${field} already exists`
      });
    }

    res.status(500).json({
      success: false,
      message: error.message || 'Registration failed'
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log('🔐 Login attempt for:', email);

    // Validate email & password
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    // Check for user
    const user = await User.findOne({ email });
    if (!user) {
      console.log('❌ User not found:', email);
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    console.log('✅ User found:', user.email, 'Role:', user.role, 'Active:', user.isActive, 'Approved:', user.isApproved);

    // Check if password matches
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if user is active and approved
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Your account has been deactivated'
      });
    }

    if (!user.isApproved) {
      if (user.role === 'student') {
        if (user.status === 'pending') {
          return res.status(401).json({
            success: false,
            message: 'You have not been approved by your coordinator yet.'
          });
        } else if (user.status === 'rejected') {
          return res.status(401).json({
            success: false,
            message: 'Your registration has been rejected by the coordinator.'
          });
        } else {
          return res.status(401).json({
            success: false,
            message: 'Your account is pending approval'
          });
        }
      } else {
        return res.status(401).json({
          success: false,
          message: 'Your account is pending approval'
        });
      }
    }

    // Update last login
    await user.updateLastLogin();

    // Get student data if applicable
    let studentData = null;
    if (user.role === 'student') {
      const student = await Student.findOne({ userId: user._id });
      studentData = student ? student.toObject() : null;
    }

    // Generate token
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      data: {
        token,
        user: user.getPublicProfile(),
        student: studentData
      },
      message: 'Login successful!'
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Login failed'
    });
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    let studentData = null;
    if (user.role === 'student') {
      const student = await Student.findOne({ userId: user._id });
      studentData = student ? student.toObject() : null;
    }

    res.status(200).json({
      success: true,
      data: {
        user: user.getPublicProfile(),
        student: studentData
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to get user data'
    });
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
exports.logout = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Logout failed'
    });
  }
};
