const express = require('express');
const { body, validationResult } = require('express-validator');
const path = require('path');
const fs = require('fs');
const Announcement = require('../models/Announcement');
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const { uploadMultiple, getFileInfo } = require('../middleware/upload');
const { resolveFilePath, normalizeStoredPath } = require('../utils/filePaths');

const router = express.Router();

const parseTargetAudience = (value) => {
  if (!value) return ['all', 'student'];
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [value];
    } catch {
      return [value];
    }
  }
  return ['all', 'student'];
};

const buildActiveAnnouncementQuery = (audienceRoles = ['all', 'student']) => ({
  isActive: true,
  $or: [
    { expiryDate: { $exists: false } },
    { expiryDate: null },
    { expiryDate: { $gt: new Date() } }
  ],
  targetAudience: { $in: audienceRoles }
});

// @route   GET /api/announcements
// @desc    Get announcements (public + students)
// @access  Public
router.get('/', optionalAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);
    const type = req.query.type;
    const skip = (page - 1) * limit;

    const audienceRoles = req.user
      ? ['all', req.user.role, 'student']
      : ['all', 'student'];

    const query = buildActiveAnnouncementQuery(audienceRoles);
    if (type) query.type = type;

    const announcements = await Announcement.find(query)
      .populate('createdBy', 'email name role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Announcement.countDocuments(query);

    res.json({
      success: true,
      data: {
        announcements,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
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

// @route   GET /api/announcements/admin/all
// @desc    Get all announcements for admin management (MUST be before /:id)
// @access  Private (Admin, TnP)
router.get('/admin/all', protect, authorize('admin', 'tnp'), async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const status = req.query.status;
    const type = req.query.type;
    const skip = (page - 1) * limit;

    let query = {};
    if (status === 'active') query.isActive = true;
    if (status === 'inactive') query.isActive = false;
    if (type) query.type = type;

    const announcements = await Announcement.find(query)
      .populate('createdBy', 'email role name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Announcement.countDocuments(query);

    res.json({
      success: true,
      data: {
        announcements,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get all announcements error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   GET /api/announcements/:id/attachment/:index
// @desc    Download announcement attachment
// @access  Public (active announcements)
router.get('/:id/attachment/:index', optionalAuth, async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement || !announcement.isValid()) {
      return res.status(404).json({ success: false, message: 'Announcement not found' });
    }

    const index = parseInt(req.params.index, 10);
    const attachment = announcement.attachments?.[index];
    if (!attachment?.path) {
      return res.status(404).json({ success: false, message: 'Attachment not found' });
    }

    const absolutePath = resolveFilePath(attachment.path);
    if (!fs.existsSync(absolutePath)) {
      return res.status(404).json({ success: false, message: 'File not found on server' });
    }

    const filename = attachment.originalName || attachment.filename || path.basename(absolutePath);
    res.download(absolutePath, filename);
  } catch (error) {
    console.error('Download attachment error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// @route   GET /api/announcements/:id
// @desc    Get single announcement
// @access  Public
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id)
      .populate('createdBy', 'email name role');

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found'
      });
    }

    if (!announcement.isValid()) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not available'
      });
    }

    const audience = announcement.targetAudience || [];
    const allowed =
      audience.includes('all') ||
      audience.includes('student') ||
      (req.user && audience.includes(req.user.role));

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    await announcement.incrementViews();

    res.json({
      success: true,
      data: announcement
    });
  } catch (error) {
    console.error('Get announcement error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// All routes below require authentication
router.use(protect);

// @route   POST /api/announcements
// @desc    Create announcement
// @access  Private (Admin, TnP)
router.post('/', authorize('admin', 'tnp'), uploadMultiple('attachments', 5), async (req, res) => {
  try {
    const { title, description, type, priority, expiryDate } = req.body;
    const targetAudience = parseTargetAudience(req.body.targetAudience);

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: 'Title and description are required'
      });
    }

    const attachments = [];
    if (req.files && req.files.length > 0) {
      req.files.forEach((file) => {
        const info = getFileInfo(file);
        attachments.push({
          filename: info.filename,
          originalName: info.originalName,
          path: normalizeStoredPath(info.path),
          size: info.size,
          mimeType: info.mimeType
        });
      });
    }

    const announcement = new Announcement({
      title,
      description,
      type: type || 'general',
      priority: priority || 'medium',
      targetAudience,
      expiryDate: expiryDate ? new Date(expiryDate) : undefined,
      attachments,
      isActive: true,
      createdBy: req.user._id
    });

    await announcement.save();

    const populatedAnnouncement = await Announcement.findById(announcement._id)
      .populate('createdBy', 'email name role');

    res.status(201).json({
      success: true,
      message: 'Announcement published successfully',
      data: populatedAnnouncement
    });
  } catch (error) {
    console.error('Create announcement error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Internal server error'
    });
  }
});

// @route   PUT /api/announcements/:id
router.put('/:id', authorize('admin', 'tnp'), async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found'
      });
    }

    if (req.user.role !== 'admin' && announcement.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only edit your own announcements.'
      });
    }

    const updates = { ...req.body };
    if (updates.targetAudience) {
      updates.targetAudience = parseTargetAudience(updates.targetAudience);
    }
    if (updates.expiryDate) {
      updates.expiryDate = new Date(updates.expiryDate);
    }

    const updatedAnnouncement = await Announcement.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).populate('createdBy', 'email name role');

    res.json({
      success: true,
      message: 'Announcement updated successfully',
      data: updatedAnnouncement
    });
  } catch (error) {
    console.error('Update announcement error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   DELETE /api/announcements/:id
router.delete('/:id', authorize('admin', 'tnp'), async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found'
      });
    }

    if (req.user.role !== 'admin' && announcement.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    await Announcement.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Announcement deleted successfully'
    });
  } catch (error) {
    console.error('Delete announcement error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   PUT /api/announcements/:id/toggle
router.put('/:id/toggle', authorize('admin', 'tnp'), async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found'
      });
    }

    announcement.isActive = !announcement.isActive;
    await announcement.save();

    res.json({
      success: true,
      message: `Announcement ${announcement.isActive ? 'published' : 'unpublished'} successfully`,
      data: { isActive: announcement.isActive }
    });
  } catch (error) {
    console.error('Toggle announcement error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;
