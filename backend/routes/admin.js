const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Student = require('../models/Student');
const { protect, authorize } = require('../middleware/auth');
const { getFileInfo } = require('../middleware/upload');
const coordinatorService = require('../services/coordinatorService');

const router = express.Router();

// Official TNP Coordinator Email IDs
const OFFICIAL_COORDINATOR_EMAILS = [
  'akhil.anjikar@jitnagpur.edu.in',
  'bhushan.rajani@jitnagpur.edu.in',
  'bhushan.deshmukh@jitnagpur.edu.in',
  'rahul.joge@jitnagpur.edu.in',
  'jay.gedam@jitnagpur.edu.in',
  'vikram.dhongre@jitnagpur.edu.in'
];

// All routes are protected and admin-only
router.use(protect);
router.use(authorize('admin'));

// Format student + linked user for admin views
const formatStudentForAdmin = (student) => {
  const studentObj = student.toObject ? student.toObject() : student;
  const user = studentObj.userId;

  return {
    ...studentObj,
    userId: user,
    email: user?.email || null,
    isApproved: user?.isApproved ?? false,
    approvalStatus: user?.status || 'pending',
    isActive: user?.isActive ?? true,
    registrationDate: user?.createdAt || studentObj.createdAt,
    courseType: studentObj.courseType || (studentObj.program === 'mba' ? 'MBA' : 'BTECH'),
    hasResume: !!studentObj.resume,
    hasTenthMarksheet: !!studentObj.tenthMarksheet,
    hasTwelfthMarksheet: !!studentObj.twelfthMarksheet,
    hasDiplomaMarksheet: !!studentObj.diplomaMarksheet,
    hasInternshipLetter: !!studentObj.internshipOfferLetter
  };
};

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard statistics
// @access  Private (Admin)
router.get('/dashboard', async (req, res) => {
  try {
    // Get total counts
    const totalStudents = await Student.countDocuments();
    const placedStudents = await Student.countDocuments({ isPlaced: true });
    const totalUsers = await User.countDocuments();
    const pendingApprovals = await User.countDocuments({ role: 'student', isApproved: false });

    // Get students by program
    const btechStudents = await Student.countDocuments({ program: 'btech' });
    const mbaStudents = await Student.countDocuments({ program: 'mba' });

    // Get students by branch (B.Tech)
    const branchStats = await Student.aggregate([
      { $match: { program: 'btech' } },
      { $group: { _id: '$branch', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Get placement statistics by year
    const placementByYear = await Student.aggregate([
      { $match: { isPlaced: true } },
      {
        $group: {
          _id: { $year: '$placedDate' },
          count: { $sum: 1 },
          avgPackage: { $avg: '$placedPackage' }
        }
      },
      { $sort: { _id: -1 } }
    ]);

    // Get all coordinators with department info
    const coordinators = await coordinatorService.getAllCoordinators();

    // Get department-wise statistics
    const departmentStats = await Promise.all(
      Object.keys(coordinatorService.BRANCH_COORDINATOR_MAPPING).map(async (branch) => {
        const totalStudents = await Student.countDocuments({ branch });
        const placedStudents = await Student.countDocuments({ branch, isPlaced: true });
        const pendingApprovals = await Student.aggregate([
          { $match: { branch } },
          { $lookup: { from: 'users', localField: 'userId', foreignField: '_id', as: 'user' } },
          { $unwind: '$user' },
          { $match: { 'user.isApproved': false } },
          { $count: 'total' }
        ]);

        return {
          branch,
          department: coordinatorService.getDepartmentName(branch),
          totalStudents,
          placedStudents,
          pendingApprovals: pendingApprovals[0]?.total || 0,
          placementRate: totalStudents > 0 ? ((placedStudents / totalStudents) * 100).toFixed(2) : 0,
          coordinator: coordinators.find(c => c.branch === branch)
        };
      })
    );

    const totalTnPOfficers = await User.countDocuments({ role: 'tnp' });
    const approvedStudents = await User.countDocuments({ role: 'student', isApproved: true });

    const recentStudentsRaw = await Student.find()
      .populate('userId', 'email isActive isApproved status createdAt')
      .sort({ createdAt: -1 })
      .limit(10);

    const recentStudents = recentStudentsRaw.map(formatStudentForAdmin);

    const recentUsers = await User.find({ role: 'student' })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('email role createdAt isApproved status');

    res.json({
      success: true,
      data: {
        stats: {
          totalUsers,
          totalStudents,
          totalTnPOfficers,
          placedStudents,
          pendingApprovals,
          approvedStudents,
          placementRate: totalStudents > 0 ? ((placedStudents / totalStudents) * 100).toFixed(2) : 0,
          activeDrives: 0
        },
        overview: {
          totalStudents,
          placedStudents,
          totalUsers,
          pendingApprovals,
          placementRate: totalStudents > 0 ? ((placedStudents / totalStudents) * 100).toFixed(2) : 0
        },
        programStats: {
          btech: btechStudents,
          mba: mbaStudents
        },
        branchStats,
        departmentStats,
        placementByYear,
        coordinators,
        recentUsers,
        recentStudents
      }
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   GET /api/admin/users
// @desc    Get all users with pagination
// @access  Private (Admin)
router.get('/users', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const role = req.query.role;
    const search = req.query.search;

    // Build query
    let query = {};
    if (role) query.role = role;
    if (search) {
      query.$or = [
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (page - 1) * limit;

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   GET /api/admin/students
// @desc    Get all students with pagination and filters
// @access  Private (Admin)
router.get('/students', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const fetchAll = req.query.all === 'true';
    const limit = fetchAll ? 1000 : Math.min(parseInt(req.query.limit) || 50, 500);
    const program = req.query.program;
    const branch = req.query.branch;
    const year = req.query.year;
    const isPlaced = req.query.isPlaced;
    const approvalStatus = req.query.approvalStatus;
    const search = req.query.search;

    let query = {};
    if (program) query.program = program;
    if (branch) query.branch = branch;
    if (year) query.currentYear = parseInt(year);
    if (isPlaced !== undefined) query.isPlaced = isPlaced === 'true';
    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { studentId: { $regex: search, $options: 'i' } },
        { mobileNumber: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (page - 1) * limit;

    let studentQuery = Student.find(query)
      .populate('userId', 'email isActive isApproved status createdAt')
      .sort({ createdAt: -1 });

    if (!fetchAll) {
      studentQuery = studentQuery.skip(skip).limit(limit);
    }

    const studentsRaw = await studentQuery;
    let students = studentsRaw.map(formatStudentForAdmin);

    if (approvalStatus) {
      students = students.filter((s) => s.approvalStatus === approvalStatus);
    }

    const total = await Student.countDocuments(query);
    const btechCount = await Student.countDocuments({ program: 'btech' });
    const mbaCount = await Student.countDocuments({ program: 'mba' });
    const pendingCount = await User.countDocuments({ role: 'student', isApproved: false });
    const approvedCount = await User.countDocuments({ role: 'student', isApproved: true });

    res.json({
      success: true,
      data: {
        students,
        counts: {
          total,
          btech: btechCount,
          mba: mbaCount,
          pending: pendingCount,
          approved: approvedCount
        },
        pagination: {
          page,
          limit: fetchAll ? total : limit,
          total,
          pages: fetchAll ? 1 : Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   PUT /api/admin/users/:userId/block
// @desc    Block/unblock user
// @access  Private (Admin)
router.put('/users/:userId/block', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.json({
      success: true,
      message: `User ${user.isActive ? 'unblocked' : 'blocked'} successfully`,
      data: {
        user: user.getPublicProfile()
      }
    });
  } catch (error) {
    console.error('Block user error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   DELETE /api/admin/users/:userId
// @desc    Delete user
// @access  Private (Admin)
router.delete('/users/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Don't allow admin to delete themselves
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete your own account'
      });
    }

    // If user is student, delete student profile too
    if (user.role === 'student') {
      await Student.findOneAndDelete({ userId: user._id });
    }

    await User.findByIdAndDelete(user._id);

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   POST /api/admin/users
// @desc    Create new user (TnP Officer)
// @access  Private (Admin)
router.post('/users', [
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').isIn(['tnp', 'admin']).withMessage('Role must be tnp or admin')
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

    const { email, password, role, name, branch } = req.body;

    // Validate TNP coordinator email
    if (role === 'tnp') {
      if (!OFFICIAL_COORDINATOR_EMAILS.includes(email.toLowerCase())) {
        return res.status(400).json({
          success: false,
          message: 'Only official jitnagpur.edu.in coordinator emails are allowed for TNP role'
        });
      }
      if (!name) {
        return res.status(400).json({
          success: false,
          message: 'Name is required for TNP coordinators'
        });
      }
      if (!branch) {
        return res.status(400).json({
          success: false,
          message: 'Branch is required for TNP coordinators'
        });
      }
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Create user
    const user = new User({
      email,
      password,
      role,
      name,
      branch,
      isApproved: true // Admin-created users are auto-approved
    });

    await user.save();

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: {
        user: user.getPublicProfile()
      }
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   GET /api/admin/statistics/placement
// @desc    Get detailed placement statistics
// @access  Private (Admin)
router.get('/statistics/placement', async (req, res) => {
  try {
    // Overall statistics
    const totalStudents = await Student.countDocuments();
    const placedStudents = await Student.countDocuments({ isPlaced: true });
    const unplacedStudents = totalStudents - placedStudents;

    // Program-wise placement
    const programWise = await Student.aggregate([
      {
        $group: {
          _id: '$program',
          total: { $sum: 1 },
          placed: {
            $sum: { $cond: ['$isPlaced', 1, 0] }
          }
        }
      }
    ]);

    // Branch-wise placement (B.Tech only)
    const branchWise = await Student.aggregate([
      { $match: { program: 'btech' } },
      {
        $group: {
          _id: '$branch',
          total: { $sum: 1 },
          placed: {
            $sum: { $cond: ['$isPlaced', 1, 0] }
          },
          avgPackage: {
            $avg: { $cond: ['$isPlaced', '$placedPackage', null] }
          }
        }
      },
      { $sort: { placed: -1 } }
    ]);

    // Company-wise placement
    const companyWise = await Student.aggregate([
      { $match: { isPlaced: true } },
      {
        $group: {
          _id: '$placedCompany',
          count: { $sum: 1 },
          avgPackage: { $avg: '$placedPackage' }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // Package distribution
    const packageDistribution = await Student.aggregate([
      { $match: { isPlaced: true, placedPackage: { $exists: true } } },
      {
        $bucket: {
          groupBy: '$placedPackage',
          boundaries: [0, 3, 5, 8, 12, 20, 50],
          default: '50+',
          output: {
            count: { $sum: 1 }
          }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          total: totalStudents,
          placed: placedStudents,
          unplaced: unplacedStudents,
          placementRate: totalStudents > 0 ? ((placedStudents / totalStudents) * 100).toFixed(2) : 0
        },
        programWise,
        branchWise,
        companyWise,
        packageDistribution
      }
    });
  } catch (error) {
    console.error('Get placement statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   GET /api/admin/activity-logs
// @desc    Get user activity logs
// @access  Private (Admin)
router.get('/activity-logs', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Get recent user activities
    const users = await User.find()
      .select('email role lastLogin createdAt')
      .sort({ lastLogin: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments();

    res.json({
      success: true,
      data: {
        activities: users.map(user => ({
          user: user.email,
          role: user.role,
          lastLogin: user.lastLogin,
          createdAt: user.createdAt,
          status: user.lastLogin ? 'Active' : 'Never logged in'
        })),
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get activity logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;
