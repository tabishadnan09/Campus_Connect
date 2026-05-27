const express = require('express');
const { body, validationResult } = require('express-validator');
const Student = require('../models/Student');
const User = require('../models/User');
const PlacementDrive = require('../models/PlacementDrive');
const Announcement = require('../models/Announcement');
const { protect, authorize } = require('../middleware/auth');
const { uploadMultiple, getFileInfo } = require('../middleware/upload');
const coordinatorService = require('../services/coordinatorService');
const emailService = require('../services/emailService');

const router = express.Router();

// Verify student belongs to logged-in coordinator's department
const verifyStudentBelongsToCoordinator = async (userId, coordinatorId, coordinatorBranch) => {
  const student = await Student.findOne({ userId });
  if (!student) return { valid: false, student: null };

  const belongs =
    (student.assignedCoordinator && student.assignedCoordinator.toString() === coordinatorId.toString()) ||
    student.branch === coordinatorBranch;

  return { valid: belongs, student };
};

// All routes are protected and TnP-only
router.use(protect);
router.use(authorize('tnp'));

// @route   GET /api/tnp/dashboard
// @desc    Get TnP dashboard statistics
// @access  Private (TnP)
router.get('/dashboard', async (req, res) => {
  try {
    // Get TNP coordinator's branch
    const tnpCoordinator = await User.findById(req.user._id);
    if (!tnpCoordinator || tnpCoordinator.role !== 'tnp') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access'
      });
    }

    const coordinatorBranch = tnpCoordinator.branch;
    const coordinatorFilter = coordinatorService.getCoordinatorStudentFilter(req.user._id, coordinatorBranch);

    // Get department-specific statistics
    const totalStudents = await Student.countDocuments(coordinatorFilter);
    const placedStudents = await Student.countDocuments({
      ...coordinatorFilter,
      isPlaced: true
    });
    
    // Get pending approvals for this coordinator only
    const pendingApprovalUserIds = await User.find({
      role: 'student',
      isApproved: false,
      status: { $ne: 'rejected' }
    }).distinct('_id');
    
    const pendingApprovals = await Student.countDocuments({
      ...coordinatorFilter,
      userId: { $in: pendingApprovalUserIds }
    });

    // Get placement drive statistics
    const totalDrives = await PlacementDrive.countDocuments();
    const activeDrives = await PlacementDrive.countDocuments({ 
      status: { $in: ['registration_open', 'in_progress'] },
      isActive: true
    });
    const completedDrives = await PlacementDrive.countDocuments({ status: 'completed' });

    // Get current month applications for this branch
    const currentMonth = new Date();
    currentMonth.setDate(1);
    const monthlyApplications = await Student.aggregate([
      { $match: coordinatorFilter },
      { $unwind: '$applications' },
      { $match: { 'applications.appliedDate': { $gte: currentMonth } } },
      { $count: 'total' }
    ]);

    // Get recent drives
    const recentDrivesRaw = await PlacementDrive.find()
      .sort({ createdAt: -1 })
      .limit(5);

    // Manually populate user data
    const recentDrives = [];
    for (const drive of recentDrivesRaw) {
      if (drive.createdBy) {
        const user = await User.findById(drive.createdBy).select('email');
        recentDrives.push({
          ...drive.toObject(),
          createdBy: user
        });
      } else {
        recentDrives.push(drive);
      }
    }

    // Get pending approval students for this coordinator only
    const pendingStudentsRaw = await Student.find({
      ...coordinatorFilter,
      userId: { $in: pendingApprovalUserIds }
    })
    .sort({ createdAt: -1 })
    .limit(5);

    // Manually populate user data
    const pendingStudents = [];
    for (const student of pendingStudentsRaw) {
      const user = await User.findById(student.userId).select('email createdAt');
      pendingStudents.push({
        student: student,
        user: user
      });
    }

    res.json({
      success: true,
      data: {
        coordinator: {
          name: tnpCoordinator.name,
          branch: coordinatorBranch,
          department: tnpCoordinator.department || coordinatorService.getDepartmentName(coordinatorBranch),
          email: tnpCoordinator.email
        },
        overview: {
          totalStudents,
          placedStudents,
          pendingApprovals,
          placementRate: totalStudents > 0 ? ((placedStudents / totalStudents) * 100).toFixed(2) : 0
        },
        drives: {
          total: totalDrives,
          active: activeDrives,
          completed: completedDrives
        },
        monthlyApplications: monthlyApplications[0]?.total || 0,
        recentDrives,
        pendingStudents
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

// @route   GET /api/tnp/students
// @desc    Get all students for TNP coordinator's branch
// @access  Private (TnP)
router.get('/students', async (req, res) => {
  try {
    // Get TNP coordinator's branch
    const tnpCoordinator = await User.findById(req.user._id);
    if (!tnpCoordinator || tnpCoordinator.role !== 'tnp') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access'
      });
    }

    const coordinatorBranch = tnpCoordinator.branch;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const search = req.query.search;
    const skip = (page - 1) * limit;

    // Build query for coordinator's department students
    let query = coordinatorService.getCoordinatorStudentFilter(req.user._id, coordinatorBranch);
    
    // Add search functionality
    if (search) {
      query = {
        $and: [
          query,
          {
            $or: [
              { fullName: { $regex: search, $options: 'i' } },
              { studentId: { $regex: search, $options: 'i' } }
            ]
          }
        ]
      };
    }

    const students = await Student.find(query)
      .populate('userId', 'email isActive isApproved createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Add resume information to each student
    const studentsWithResume = students.map(student => ({
      ...student.toObject(),
      hasResume: !!student.resume,
      resumeUrl: student.resume ? `/api/resume/preview/${student._id}` : null,
      downloadUrl: student.resume ? `/api/resume/download/${student._id}` : null
    }));

    const total = await Student.countDocuments(query);

    res.json({
      success: true,
      data: {
        students: studentsWithResume,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get TNP students error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   GET /api/tnp/students/pending
// @desc    Get pending student approvals for coordinator's department
// @access  Private (TnP)
router.get('/students/pending', async (req, res) => {
  try {
    const tnpCoordinator = await User.findById(req.user._id);
    if (!tnpCoordinator || tnpCoordinator.role !== 'tnp') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access'
      });
    }

    const coordinatorBranch = tnpCoordinator.branch;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const program = req.query.program;
    const skip = (page - 1) * limit;

    const pendingUserIds = await User.find({
      role: 'student',
      isApproved: false,
      status: { $ne: 'rejected' }
    }).distinct('_id');

    const coordinatorFilter = coordinatorService.getCoordinatorStudentFilter(req.user._id, coordinatorBranch);

    let studentQuery = {
      ...coordinatorFilter,
      userId: { $in: pendingUserIds }
    };

    if (program) {
      studentQuery.program = program;
    }

    const total = await Student.countDocuments(studentQuery);

    const students = await Student.find(studentQuery)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const pendingStudents = [];
    for (const student of students) {
      const user = await User.findById(student.userId).select('-password');
      if (user) {
        pendingStudents.push({
          user: user.getPublicProfile(),
          student: {
            ...student.toObject(),
            hasResume: !!student.resume,
            resumeUrl: student.resume ? `/api/resume/preview/${student._id}` : null,
            downloadUrl: student.resume ? `/api/resume/download/${student._id}` : null
          }
        });
      }
    }

    // Program counts scoped to this coordinator
    const basePendingQuery = {
      ...coordinatorFilter,
      userId: { $in: pendingUserIds }
    };

    const btechPendingIds = await Student.find({ ...basePendingQuery, program: 'btech' }).distinct('userId');
    const mbaPendingIds = await Student.find({ ...basePendingQuery, program: 'mba' }).distinct('userId');

    res.json({
      success: true,
      data: {
        pendingStudents,
        students: pendingStudents,
        program: program || 'all',
        counts: {
          btech: btechPendingIds.length,
          mba: mbaPendingIds.length,
          total
        },
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get pending students error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   PUT /api/tnp/students/:studentId/approve
// @desc    Approve student registration
// @access  Private (TnP)
router.put('/students/:studentId/approve', async (req, res) => {
  try {
    const tnpCoordinator = await User.findById(req.user._id);
    const user = await User.findById(req.params.studentId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.role !== 'student') {
      return res.status(400).json({
        success: false,
        message: 'Only students can be approved'
      });
    }

    if (user.isApproved) {
      return res.status(400).json({
        success: false,
        message: 'Student already approved'
      });
    }

    const { valid, student } = await verifyStudentBelongsToCoordinator(
      user._id,
      req.user._id,
      tnpCoordinator.branch
    );

    if (!valid) {
      return res.status(403).json({
        success: false,
        message: 'This student is not assigned to your department'
      });
    }

    // Approve the student
    user.isApproved = true;
    user.status = 'approved';
    user.approvedAt = new Date();
    user.approvedBy = req.user._id;
    await user.save();

    // Send approval email
    let emailSent = false;
    const emailResult = await emailService.sendStudentApprovalEmail(
      user.email,
      student ? student.fullName : user.email
    );
    emailSent = emailResult.success;
    if (!emailSent) {
      console.warn(`⚠️  Approval email failed for ${user.email}: ${emailResult.error}`);
    }

    console.log(`✅ Student ${user.email} approved by ${tnpCoordinator.email} | emailSent=${emailSent}`);

    res.json({
      success: true,
      message: emailSent
        ? 'Student approved successfully. Approval email sent.'
        : 'Student approved successfully. (Email could not be delivered – check server email config.)',
      data: {
        user: user.getPublicProfile(),
        student,
        emailSent
      }
    });
  } catch (error) {
    console.error('Approve student error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   PUT /api/tnp/students/:studentId/reject
// @desc    Reject student registration
// @access  Private (TnP)
router.put('/students/:studentId/reject', [
  body('reason').notEmpty().withMessage('Rejection reason is required')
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

    const user = await User.findById(req.params.studentId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.role !== 'student') {
      return res.status(400).json({
        success: false,
        message: 'Only students can be rejected'
      });
    }

    const { reason } = req.body;

    const tnpCoordinator = await User.findById(req.user._id);
    const { valid, student } = await verifyStudentBelongsToCoordinator(
      user._id,
      req.user._id,
      tnpCoordinator.branch
    );

    if (!valid) {
      return res.status(403).json({
        success: false,
        message: 'This student is not assigned to your department'
      });
    }

    user.status = 'rejected';
    user.isApproved = false;
    user.rejectionReason = reason;
    await user.save();

    // Send rejection email after updating status
    let rejectEmailSent = false;
    const rejectEmailResult = await emailService.sendStudentRejectionEmail(
      user.email,
      student ? student.fullName : user.email,
      reason
    );
    rejectEmailSent = rejectEmailResult.success;
    if (!rejectEmailSent) {
      console.warn(`⚠️  Rejection email failed for ${user.email}: ${rejectEmailResult.error}`);
    }

    console.log(`❌ Student ${user.email} rejected by coordinator | emailSent=${rejectEmailSent}`);

    res.json({
      success: true,
      message: rejectEmailSent
        ? 'Student rejected. Rejection email sent.'
        : 'Student rejected. (Email could not be delivered – check server email config.)',
      data: { emailSent: rejectEmailSent }
    });
  } catch (error) {
    console.error('Reject student error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   GET /api/tnp/placement-drives
// @desc    Get all placement drives
// @access  Private (TnP)
router.get('/placement-drives', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const status = req.query.status;
    const skip = (page - 1) * limit;

    let query = {};
    if (status) query.status = status;

    const drives = await PlacementDrive.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Manually populate user data
    const drivesWithUsers = [];
    for (const drive of drives) {
      if (drive.createdBy) {
        const user = await User.findById(drive.createdBy).select('email');
        drivesWithUsers.push({
          ...drive.toObject(),
          createdBy: user
        });
      } else {
        drivesWithUsers.push(drive);
      }
    }

    const total = await PlacementDrive.countDocuments(query);

    res.json({
      success: true,
      data: {
        drives: drivesWithUsers,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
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

// @route   POST /api/tnp/placement-drives
// @desc    Create new placement drive
// @access  Private (TnP)
router.post('/placement-drives', [
  body('title').notEmpty().withMessage('Drive title is required'),
  body('company.name').notEmpty().withMessage('Company name is required'),
  body('jobDetails.designation').notEmpty().withMessage('Designation is required'),
  body('compensation.ctc').isNumeric().withMessage('CTC must be a number'),
  body('schedule.registrationDeadline').isISO8601().withMessage('Valid registration deadline is required'),
  body('contactPerson.email').isEmail().withMessage('Valid contact email is required'),
  body('contactPerson.name').notEmpty().withMessage('Contact person name is required')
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

    const driveData = {
      ...req.body,
      createdBy: req.user._id,
      status: 'draft'
    };

    const drive = new PlacementDrive(driveData);
    await drive.save();

    // TODO: Send notifications to eligible students

    res.status(201).json({
      success: true,
      message: 'Placement drive created successfully',
      data: drive
    });
  } catch (error) {
    console.error('Create placement drive error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   PUT /api/tnp/placement-drives/:driveId
// @desc    Update placement drive
// @access  Private (TnP)
router.put('/placement-drives/:driveId', async (req, res) => {
  try {
    const drive = await PlacementDrive.findById(req.params.driveId);
    if (!drive) {
      return res.status(404).json({
        success: false,
        message: 'Placement drive not found'
      });
    }

    const updatedDrive = await PlacementDrive.findByIdAndUpdate(
      req.params.driveId,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    // Manually populate user data
    let driveWithUser = updatedDrive;
    if (updatedDrive.createdBy) {
      const user = await User.findById(updatedDrive.createdBy).select('email');
      driveWithUser = {
        ...updatedDrive.toObject(),
        createdBy: user
      };
    }

    res.json({
      success: true,
      message: 'Placement drive updated successfully',
      data: driveWithUser
    });
  } catch (error) {
    console.error('Update placement drive error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   PUT /api/tnp/placement-drives/:driveId/publish
// @desc    Publish placement drive
// @access  Private (TnP)
router.put('/placement-drives/:driveId/publish', async (req, res) => {
  try {
    const drive = await PlacementDrive.findById(req.params.driveId);
    if (!drive) {
      return res.status(404).json({
        success: false,
        message: 'Placement drive not found'
      });
    }

    drive.status = 'registration_open';
    await drive.save();

    // Get eligible students and send notifications
    const eligibleStudents = await Student.find({
      program: { $in: drive.eligibility.programs },
      isActive: true
    });

    const studentEmails = [];
    for (const student of eligibleStudents) {
      const eligibility = student.checkEligibility(drive.eligibility);
      if (eligibility.eligible) {
        const user = await User.findById(student.userId);
        if (user && user.isApproved) {
          studentEmails.push(user.email);
        }
      }
    }

    // Send email notifications
    if (studentEmails.length > 0) {
      await emailService.sendPlacementDriveNotification(studentEmails, drive);
    }

    res.json({
      success: true,
      message: 'Placement drive published successfully',
      data: {
        notifiedStudents: studentEmails.length
      }
    });
  } catch (error) {
    console.error('Publish placement drive error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   GET /api/tnp/placement-drives/:driveId/applications
// @desc    Get applications for a placement drive
// @access  Private (TnP)
router.get('/placement-drives/:driveId/applications', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const status = req.query.status;
    const skip = (page - 1) * limit;

    // Build query
    let matchQuery = { 'applications.placementDrive': req.params.driveId };
    if (status) {
      matchQuery['applications.status'] = status;
    }

    const students = await Student.find(matchQuery)
      .sort({ 'applications.appliedDate': -1 })
      .skip(skip)
      .limit(limit);

    // Manually populate user data
    const studentsWithUsers = [];
    for (const student of students) {
      const user = await User.findById(student.userId).select('email');
      studentsWithUsers.push({
        student: student,
        user: user
      });
    }

    // Filter applications for this drive
    const applications = studentsWithUsers.map(item => {
      const student = item.student;
      const user = item.user;
      const application = student.applications.find(
        app => app.placementDrive.toString() === req.params.driveId
      );
      return {
        student: student,
        application: application,
        user: user
      };
    });

    const total = await Student.countDocuments(matchQuery);

    res.json({
      success: true,
      data: {
        applications,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get drive applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   PUT /api/tnp/applications/:applicationId/status
// @desc    Update application status
// @access  Private (TnP)
router.put('/applications/:applicationId/status', [
  body('status').isIn(['applied', 'shortlisted', 'rejected', 'placed']).withMessage('Invalid status'),
  body('remarks').optional().isString()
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

    const { status, remarks } = req.body;

    // Find the student with this application
    const student = await Student.findOne({ 'applications._id': req.params.applicationId });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    // Find the specific application
    const application = student.applications.id(req.params.applicationId);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    // Update application status
    application.status = status;
    if (remarks) application.remarks = remarks;

    // If student is placed, update placement details
    if (status === 'placed') {
      student.isPlaced = true;
      student.placedDate = new Date();
      
      // Get drive details for company info
      const drive = await PlacementDrive.findById(application.placementDrive);
      if (drive) {
        student.placedCompany = drive.company.name;
        student.placedPackage = drive.compensation.ctc;
      }
    }

    await student.save();

    // Send email notification to student
    const user = await User.findById(student.userId);
    if (user) {
      const drive = await PlacementDrive.findById(application.placementDrive);
      if (drive) {
        await emailService.sendApplicationStatusEmail(
          user.email,
          student.fullName,
          status,
          drive.company.name
        );
      }
    }

    res.json({
      success: true,
      message: 'Application status updated successfully',
      data: {
        application: application
      }
    });
  } catch (error) {
    console.error('Update application status error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   GET /api/tnp/reports/placement
// @desc    Generate placement report
// @access  Private (TnP)
router.get('/reports/placement', async (req, res) => {
  try {
    const year = req.query.year || new Date().getFullYear();
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31);

    const placedStudents = await Student.find({
      isPlaced: true,
      placedDate: { $gte: startDate, $lte: endDate }
    })
    .sort({ placedDate: -1 });

    // Manually populate user data
    const studentsWithUsers = [];
    for (const student of placedStudents) {
      const user = await User.findById(student.userId).select('email');
      studentsWithUsers.push({
        ...student.toObject(),
        userId: user
      });
    }

    res.json({
      success: true,
      data: {
        year,
        totalPlaced: placedStudents.length,
        students: studentsWithUsers
      }
    });
  } catch (error) {
    console.error('Generate placement report error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;
