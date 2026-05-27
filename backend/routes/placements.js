const express = require('express');
const PlacementDrive = require('../models/PlacementDrive');
const { protect, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/placements/drives
// @desc    Get public placement drives
// @access  Public
router.get('/drives', optionalAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Get active placement drives with registration open
    const drives = await PlacementDrive.find({
      status: 'registration_open',
      isActive: true,
      'schedule.registrationDeadline': { $gt: new Date() }
    })
    .select('-statistics -createdBy')
    .sort({ 'schedule.registrationDeadline': 1 })
    .skip(skip)
    .limit(limit);

    const total = await PlacementDrive.countDocuments({
      status: 'registration_open',
      isActive: true,
      'schedule.registrationDeadline': { $gt: new Date() }
    });

    res.json({
      success: true,
      data: {
        drives,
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

// @route   GET /api/placements/drives/:id
// @desc    Get single placement drive details
// @access  Public
router.get('/drives/:id', optionalAuth, async (req, res) => {
  try {
    const drive = await PlacementDrive.findById(req.params.id)
      .select('-statistics -createdBy');

    if (!drive) {
      return res.status(404).json({
        success: false,
        message: 'Placement drive not found'
      });
    }

    // Only show active drives or if user is authenticated
    if (!drive.isActive && !req.user) {
      return res.status(404).json({
        success: false,
        message: 'Placement drive not available'
      });
    }

    res.json({
      success: true,
      data: drive
    });
  } catch (error) {
    console.error('Get placement drive error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   GET /api/placements/statistics
// @desc    Get public placement statistics
// @access  Public
router.get('/statistics', async (req, res) => {
  try {
    const Student = require('../models/Student');
    
    // Get overall statistics
    const totalStudents = await Student.countDocuments();
    const placedStudents = await Student.countDocuments({ isPlaced: true });
    const placementRate = totalStudents > 0 ? ((placedStudents / totalStudents) * 100).toFixed(2) : 0;

    // Get current year statistics
    const currentYear = new Date().getFullYear();
    const currentYearPlacements = await Student.countDocuments({
      isPlaced: true,
      placedDate: {
        $gte: new Date(currentYear, 0, 1),
        $lte: new Date(currentYear, 11, 31)
      }
    });

    // Get top recruiting companies
    const topCompanies = await Student.aggregate([
      { $match: { isPlaced: true, placedCompany: { $exists: true, $ne: null } } },
      {
        $group: {
          _id: '$placedCompany',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // Get package distribution
    const packageStats = await Student.aggregate([
      { $match: { isPlaced: true, placedPackage: { $exists: true } } },
      {
        $group: {
          _id: null,
          avgPackage: { $avg: '$placedPackage' },
          maxPackage: { $max: '$placedPackage' },
          minPackage: { $min: '$placedPackage' }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          totalStudents,
          placedStudents,
          placementRate: parseFloat(placementRate),
          currentYearPlacements
        },
        topCompanies,
        packageStats: packageStats[0] || {
          avgPackage: 0,
          maxPackage: 0,
          minPackage: 0
        }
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

module.exports = router;
