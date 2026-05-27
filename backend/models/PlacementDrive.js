const mongoose = require('mongoose');

const placementDriveSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Drive title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  company: {
    name: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true
    },
    website: String,
    logo: String,
    description: String,
    industry: String,
    location: String
  },
  jobDetails: {
    designation: {
      type: String,
      required: [true, 'Designation is required']
    },
    jobType: {
      type: String,
      enum: ['full_time', 'internship', 'both'],
      default: 'full_time'
    },
    workLocation: [String],
    jobDescription: {
      type: String,
      required: [true, 'Job description is required']
    },
    responsibilities: [String],
    skillsRequired: [String]
  },
  compensation: {
    ctc: {
      type: Number,
      required: [true, 'CTC is required']
    },
    breakup: {
      basic: Number,
      hra: Number,
      allowances: Number,
      variable: Number
    },
    internshipStipend: Number,
    bonus: String,
    bond: String
  },
  eligibility: {
    programs: [{
      type: String,
      enum: ['btech', 'mba']
    }],
    branches: [{
      type: String,
      enum: ['CSE', 'AIML', 'ME', 'EE', 'ETC']
    }],
    years: [{
      type: Number,
      min: 1,
      max: 4
    }],
    minCGPA: {
      type: Number,
      min: 0,
      max: 10,
      default: 0
    },
    maxActiveBacklogs: {
      type: Number,
      min: 0,
      default: 0
    },
    tenthPercentage: {
      type: Number,
      min: 0,
      max: 100
    },
    twelfthPercentage: {
      type: Number,
      min: 0,
      max: 100
    },
    additionalCriteria: String
  },
  schedule: {
    registrationDeadline: {
      type: Date,
      required: [true, 'Registration deadline is required']
    },
    testDate: Date,
    testMode: {
      type: String,
      enum: ['online', 'offline', 'both'],
      default: 'online'
    },
    interviewDates: [Date],
    interviewMode: {
      type: String,
      enum: ['online', 'offline', 'both'],
      default: 'online'
    },
    resultDate: Date,
    venue: String
  },
  process: {
    stages: [{
      name: String,
      description: String,
      order: Number
    }],
    selectionCriteria: String,
    documentRequirements: [String]
  },
  contactPerson: {
    name: {
      type: String,
      required: [true, 'Contact person name is required']
    },
    email: {
      type: String,
      required: [true, 'Contact email is required'],
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    phone: {
      type: String,
      match: [/^[6-9]\d{9}$/, 'Please enter a valid 10-digit mobile number']
    },
    designation: String
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'registration_open', 'registration_closed', 'in_progress', 'completed', 'cancelled'],
    default: 'draft'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  statistics: {
    totalApplications: {
      type: Number,
      default: 0
    },
    shortlisted: {
      type: Number,
      default: 0
    },
    selected: {
      type: Number,
      default: 0
    }
  },
  attachments: [{
    type: {
      type: String,
      enum: ['job_description', 'company_profile', 'other']
    },
    filename: String,
    originalName: String,
    path: String,
    size: Number
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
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

// Indexes for better performance
placementDriveSchema.index({ status: 1, isActive: 1 });
placementDriveSchema.index({ 'schedule.registrationDeadline': 1 });
placementDriveSchema.index({ 'company.name': 1 });
placementDriveSchema.index({ createdAt: -1 });

// Method to check if registration is open
placementDriveSchema.methods.isRegistrationOpen = function() {
  return this.status === 'registration_open' && 
         this.schedule.registrationDeadline && 
         this.schedule.registrationDeadline > new Date();
};

// Method to get eligible students count (placeholder)
placementDriveSchema.methods.getEligibleStudentsCount = function() {
  // This would be implemented with actual student data
  return 0;
};

// Method to update statistics
placementDriveSchema.methods.updateStatistics = async function() {
  const Student = mongoose.model('Student');
  
  const totalApplications = await Student.countDocuments({
    'applications.placementDrive': this._id
  });
  
  const shortlisted = await Student.countDocuments({
    'applications.placementDrive': this._id,
    'applications.status': 'shortlisted'
  });
  
  const selected = await Student.countDocuments({
    'applications.placementDrive': this._id,
    'applications.status': 'placed'
  });
  
  this.statistics = {
    totalApplications,
    shortlisted,
    selected
  };
  
  return this.save();
};

module.exports = mongoose.model('PlacementDrive', placementDriveSchema);
