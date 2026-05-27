const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  type: {
    type: String,
    enum: ['general', 'placement', 'training', 'urgent', 'academic'],
    default: 'general'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  targetAudience: {
    type: [String],
    enum: ['all', 'student', 'admin', 'tnp'],
    default: ['all']
  },
  attachments: [{
    filename: String,
    originalName: String,
    path: String,
    size: Number,
    mimeType: String
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  expiryDate: {
    type: Date
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  views: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for better performance
announcementSchema.index({ type: 1, isActive: 1 });
announcementSchema.index({ targetAudience: 1, isActive: 1 });
announcementSchema.index({ createdAt: -1 });
announcementSchema.index({ expiryDate: 1 });

// Method to check if announcement is still valid
announcementSchema.methods.isValid = function() {
  if (!this.isActive) return false;
  if (this.expiryDate && this.expiryDate < new Date()) return false;
  return true;
};

// Method to increment views
announcementSchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

// Pre-find middleware disabled - using manual filtering in routes
// announcementSchema.pre(/^find/, function(next) {
//   this.find({
//     $or: [
//       { expiryDate: { $exists: false } },
//       { expiryDate: { $gt: new Date() } }
//     ],
//     isActive: true
//   });
//   next();
// });

module.exports = mongoose.model('Announcement', announcementSchema);
