const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters long']
  },
  role: {
    type: String,
    enum: ['student', 'admin', 'tnp'],
    required: true
  },
  name: {
    type: String,
    required: function() {
      return this.role === 'tnp' || this.role === 'admin';
    },
    trim: true
  },
  branch: {
    type: String,
    enum: ['CSE', 'AIML', 'EE', 'ETC', 'ME', 'MBA'],
    required: function() {
      return this.role === 'tnp';
    }
  },
  department: {
    type: String,
    required: function() {
      return this.role === 'tnp';
    },
    default: function() {
      // Map branch codes to full department names
      const departmentMap = {
        'CSE': 'Computer Science & Engineering',
        'AIML': 'AI & Machine Learning',
        'EE': 'Electrical Engineering',
        'ETC': 'Electronics & Telecommunication',
        'ME': 'Mechanical Engineering',
        'MBA': 'MBA Department'
      };
      return departmentMap[this.branch] || '';
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isApproved: {
    type: Boolean,
    default: function() {
      return this.role !== 'student';
    }
  },
  approvedAt: {
    type: Date,
    default: null
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: function() {
      return this.role === 'student' ? 'pending' : 'approved';
    }
  },
  rejectionReason: {
    type: String,
    default: null
  },
  resetPasswordToken: String,
  resetPasswordExpire: Date,
  lastLogin: {
    type: Date,
    default: Date.now
  },
  profileImage: {
    type: String,
    default: ''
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

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Generate JWT token
userSchema.methods.getSignedJwtToken = function() {
  return jwt.sign(
    { id: this._id },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

// Update last login
userSchema.methods.updateLastLogin = function() {
  this.lastLogin = new Date();
  return this.save();
};

// Get public profile (exclude sensitive info)
userSchema.methods.getPublicProfile = function() {
  return {
    _id: this._id,
    email: this.email,
    role: this.role,
    name: this.name,
    branch: this.branch,
    department: this.department,
    isActive: this.isActive,
    isApproved: this.isApproved,
    status: this.status,
    rejectionReason: this.rejectionReason,
    approvedAt: this.approvedAt,
    lastLogin: this.lastLogin,
    profileImage: this.profileImage,
    createdAt: this.createdAt
  };
};

module.exports = mongoose.model('User', userSchema);
