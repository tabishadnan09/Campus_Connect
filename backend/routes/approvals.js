const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Student = require('../models/Student');
const { sendApprovalEmail } = require('../config/email');
const emailService = require('../services/emailService');
const coordinatorService = require('../services/coordinatorService');

const router = express.Router();

// All routes require authentication and TnP role
router.use(protect);
router.use(authorize('tnp', 'admin'));

// @route   GET /api/approvals/pending
// @desc    Get pending student approvals (separated by program)
// @access  Private (TnP, Admin)
router.get('/pending', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const program = req.query.program;
    const skip = (page - 1) * limit;

    const pendingUserIds = await User.find({
      role: 'student',
      isApproved: false,
      status: { $ne: 'rejected' }
    }).distinct('_id');

    let studentQuery = { userId: { $in: pendingUserIds } };

    // TNP coordinators only see their department's students
    if (req.user.role === 'tnp') {
      const coordinator = await User.findById(req.user._id);
      studentQuery = {
        ...studentQuery,
        ...coordinatorService.getCoordinatorStudentFilter(req.user._id, coordinator.branch)
      };
    }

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

    const baseQuery = { userId: { $in: pendingUserIds } };
    if (req.user.role === 'tnp') {
      const coordinator = await User.findById(req.user._id);
      Object.assign(baseQuery, coordinatorService.getCoordinatorStudentFilter(req.user._id, coordinator.branch));
    }

    const btechPendingIds = await Student.find({ ...baseQuery, program: 'btech' }).distinct('userId');
    const mbaPendingIds = await Student.find({ ...baseQuery, program: 'mba' }).distinct('userId');

    res.json({
      success: true,
      data: {
        pendingStudents,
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
    console.error('Get pending approvals error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   POST /api/approvals/approve/:userId
// @desc    Approve a student
// @access  Private (TnP, Admin)
router.post('/approve/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    // Find user
    const user = await User.findById(userId);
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
        message: 'Student is already approved'
      });
    }

    // TNP coordinators can only approve their department's students
    if (req.user.role === 'tnp') {
      const coordinator = await User.findById(req.user._id);
      const student = await Student.findOne({ userId: user._id });
      const belongs =
        student &&
        ((student.assignedCoordinator && student.assignedCoordinator.toString() === req.user._id.toString()) ||
          student.branch === coordinator.branch);

      if (!belongs) {
        return res.status(403).json({
          success: false,
          message: 'This student is not assigned to your department'
        });
      }
    }

    // Approve the user
    user.isApproved = true;
    user.status = 'approved';
    user.approvedAt = new Date();
    user.approvedBy = req.user._id;
    await user.save();

    // Get student details
    const student = await Student.findOne({ userId: user._id });

    // Send approval email
    let emailResult = { success: false };
    if (student) {
      emailResult = await sendApprovalEmail(user.email, student.fullName);
    }

    res.json({
      success: true,
      message: 'Student approved successfully',
      data: {
        user: user.getPublicProfile(),
        student,
        emailSent: emailResult.success
      }
    });

    console.log(`✅ Student ${user.email} approved by ${req.user.email}`);
    if (emailResult.success) {
      console.log(`📧 Approval email sent to ${user.email}`);
    } else {
      console.log(`❌ Failed to send email: ${emailResult.error}`);
    }

  } catch (error) {
    console.error('Approve student error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   POST /api/approvals/reject/:userId
// @desc    Reject a student
// @access  Private (TnP, Admin)
router.post('/reject/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { reason } = req.body;

    // Find user
    const user = await User.findById(userId);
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

    if (user.isApproved) {
      return res.status(400).json({
        success: false,
        message: 'Cannot reject an approved student'
      });
    }

    // TNP coordinators can only reject their department's students
    const student = await Student.findOne({ userId: user._id });
    if (req.user.role === 'tnp') {
      const coordinator = await User.findById(req.user._id);
      const belongs =
        student &&
        ((student.assignedCoordinator && student.assignedCoordinator.toString() === req.user._id.toString()) ||
          student.branch === coordinator.branch);

      if (!belongs) {
        return res.status(403).json({
          success: false,
          message: 'This student is not assigned to your department'
        });
      }
    }

    // Send rejection email
    if (student) {
      await emailService.sendStudentRejectionEmail(
        user.email,
        student.fullName,
        reason || 'Registration rejected by TNP Coordinator'
      );
    }

    user.status = 'rejected';
    user.isApproved = false;
    user.rejectionReason = reason || 'Registration rejected by TNP Coordinator';
    await user.save();

    res.json({
      success: true,
      message: 'Student rejected successfully'
    });

    console.log(`❌ Student ${user.email} rejected by ${req.user.email}`);
    if (reason) {
      console.log(`Reason: ${reason}`);
    }

  } catch (error) {
    console.error('Reject student error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   GET /api/approvals/stats
// @desc    Get approval statistics
// @access  Private (TnP, Admin)
router.get('/stats', async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const approvedStudents = await User.countDocuments({ role: 'student', status: 'approved' });
    const pendingStudents = await User.countDocuments({ role: 'student', status: 'pending' });
    const rejectedStudents = await User.countDocuments({ role: 'student', status: 'rejected' });

    res.json({
      success: true,
      data: {
        totalStudents,
        approvedStudents,
        pendingStudents,
        rejectedStudents,
        approvalRate: totalStudents > 0 ? Math.round((approvedStudents / totalStudents) * 100) : 0
      }
    });
  } catch (error) {
    console.error('Get approval stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;
