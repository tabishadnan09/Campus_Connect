const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const Student = require('../models/Student');
const User = require('../models/User');
const Announcement = require('../models/Announcement');

const router = express.Router();

const { DOCUMENT_FIELDS } = require('../utils/filePaths');

// Helper function to calculate profile completion
const calculateProfileCompletion = (student) => {
  if (!student) return 0;

  const baseFields = [
    'fullName', 'dateOfBirth', 'mobileNumber', 'studentId',
    'tenthPercentage', 'currentYear', 'currentSemester', 'program'
  ];

  const programFields = student.program === 'btech'
    ? ['branch', 'tenthMarksheet']
    : ['mbaYear', 'twelfthPercentage', 'tenthMarksheet', 'twelfthMarksheet'];

  const academicFields = [];
  if (student.twelfthPercentage) academicFields.push('twelfthPercentage');
  if (student.diplomaPercentage) academicFields.push('diplomaPercentage');
  if (student.currentCGPA) academicFields.push('currentCGPA');
  if (student.resume) academicFields.push('resume');

  const allFields = [...baseFields, ...programFields, ...academicFields];

  let completed = 0;
  allFields.forEach((field) => {
    const val = student[field];
    if (val !== undefined && val !== null && val !== '') completed++;
  });

  return Math.round((completed / allFields.length) * 100);
};

const buildDocumentsMeta = (student) => {
  const docs = {};
  DOCUMENT_FIELDS.forEach((field) => {
    docs[field] = {
      uploaded: !!student[field],
      field
    };
  });
  return docs;
};

// All routes are protected
router.use(protect);

// @route   GET /api/dashboard/student
// @desc    Get student dashboard data
// @access  Private (Student)
router.get('/student', authorize('student'), async (req, res) => {
  try {
    console.log('🔍 Student dashboard API called for user:', req.user.email);
    
    // Get real student data from database
    const student = await Student.findOne({ userId: req.user._id });
    
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }
    
    // Calculate real stats from student data
    const stats = {
      profileCompletion: calculateProfileCompletion(student),
      appliedDrives: student.applications ? student.applications.length : 0,
      shortlistedApplications: student.applications ? 
        student.applications.filter(app => app.status === 'shortlisted').length : 0,
      placedStatus: student.isPlaced || false
    };

    // Get real recent applications
    const recentApplications = student.applications ? 
      student.applications.slice(-5).reverse() : [];

    // Get real available drives (would fetch from PlacementDrive model)
    const availableDrives = []; // TODO: Implement when PlacementDrive model is ready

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
      .limit(10);

    const user = await User.findById(req.user._id).select('-password');

    console.log('✅ Student dashboard data loaded successfully');

    res.json({
      success: true,
      data: {
        user: user.getPublicProfile(),
        profile: student.toObject(),
        documents: buildDocumentsMeta(student),
        stats,
        recentApplications,
        availableDrives,
        announcements
      }
    });
    
  } catch (error) {
    console.error('Student dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   GET /api/dashboard/admin
// @desc    Get admin dashboard data
// @access  Private (Admin)
router.get('/admin', authorize('admin'), async (req, res) => {
  try {
    console.log('🔍 Admin dashboard API called');
    
    // Get real counts from database
    const totalUsers = await User.countDocuments();
    const totalStudents = await Student.countDocuments();
    const approvedStudents = await User.countDocuments({ role: 'student', status: 'approved' });
    const placedStudents = await Student.countDocuments({ isPlaced: true });
    const pendingApprovals = await User.countDocuments({ role: 'student', status: 'pending' });

    const stats = {
      totalUsers,
      totalStudents,
      approvedStudents,
      placedStudents,
      pendingApprovals
    };

    // Get real recent data
    const recentUsers = await User.find().sort({ createdAt: -1 }).limit(5);
    const recentStudents = await Student.find().sort({ createdAt: -1 }).limit(5);

    console.log('✅ Admin dashboard data loaded successfully');

    res.json({
      success: true,
      data: {
        stats,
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

// @route   GET /api/dashboard/tnp
// @desc    Get TnP dashboard data with comprehensive real statistics
// @access  Private (TnP)
router.get('/tnp', authorize('tnp'), async (req, res) => {
  try {
    console.log('🔍 TNP dashboard API called');
    
    // Core student statistics - using real database queries
    const totalStudents = await Student.countDocuments();
    const approvedStudents = await User.countDocuments({ role: 'student', status: 'approved' });
    const placedStudents = await Student.countDocuments({ isPlaced: true });
    const activeBacklogs = await Student.countDocuments({ activeBacklogs: { $gt: 0 } });
    const pendingApprovals = await User.countDocuments({ role: 'student', status: 'pending' });

    // Program-wise statistics - real data
    const btechStudents = await Student.countDocuments({ program: 'btech' });
    const mbaStudents = await Student.countDocuments({ program: 'mba' });

    // Branch-wise statistics for B.Tech - real data
    const branchStats = await Student.aggregate([
      { $match: { program: 'btech' } },
      { $group: { _id: '$branch', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Academic performance - real data
    const avgCGPA = await Student.aggregate([
      { $match: { currentCGPA: { $exists: true, $ne: null } } },
      { $group: { _id: null, avgCGPA: { $avg: '$currentCGPA' } } }
    ]);

    // Year-wise distribution - real data
    const yearDistribution = await Student.aggregate([
      { $group: { _id: '$currentYear', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    const stats = {
      totalStudents,
      approvedStudents,
      placedStudents,
      activeBacklogs,
      pendingApprovals,
      placementRate: totalStudents > 0 ? Math.round((placedStudents / totalStudents) * 100) : 0,
      programBreakdown: {
        btech: btechStudents,
        mba: mbaStudents
      },
      branchStats,
      avgCGPA: avgCGPA.length > 0 ? avgCGPA[0].avgCGPA.toFixed(2) : 0,
      yearDistribution
    };

    console.log('✅ TNP dashboard data loaded successfully');

    res.json({
      success: true,
      data: {
        stats,
        recentStudents: await Student.find().sort({ createdAt: -1 }).limit(10)
      }
    });
  } catch (error) {
    console.error('TnP dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;
