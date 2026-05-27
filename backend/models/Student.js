const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  fullName: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  dateOfBirth: {
    type: Date,
    required: [true, 'Date of birth is required']
  },
  mobileNumber: {
    type: String,
    required: [true, 'Mobile number is required'],
    match: [/^[6-9]\d{9}$/, 'Please enter a valid 10-digit mobile number']
  },
  studentId: {
    type: String,
    required: [true, 'Student ID is required'],
    unique: true,
    uppercase: true,
    trim: true
  },
  program: {
    type: String,
    enum: ['btech', 'mba'],
    required: [true, 'Program is required']
  },
  courseType: {
    type: String,
    enum: ['BTECH', 'MBA'],
    required: [true, 'Course type is required'],
    set: function(val) {
      return val.toUpperCase();
    }
  },
  
  // B.Tech specific fields
  branch: {
    type: String,
    enum: [
      'CSE',
      'AIML',
      'ME',
      'EE',
      'ETC',
      'MBA'
    ],
    required: function() {
      return this.program === 'btech' || this.program === 'mba';
    },
    default: function() {
      return this.program === 'mba' ? 'MBA' : undefined;
    }
  },
  
  // MBA specific fields
  mbaYear: {
    type: String,
    enum: ['1', '2'],
    required: function() {
      return this.program === 'mba';
    }
  },
  
  // Academic details
  tenthPercentage: {
    type: Number,
    required: [true, '10th percentage is required'],
    min: [0, 'Percentage cannot be less than 0'],
    max: [100, 'Percentage cannot be more than 100']
  },
  twelfthPercentage: {
    type: Number,
    required: false,
    min: [0, 'Percentage cannot be less than 0'],
    max: [100, 'Percentage cannot be more than 100']
  },
  diplomaPercentage: {
    type: Number,
    required: false,
    min: [0, 'Percentage cannot be less than 0'],
    max: [100, 'Percentage cannot be more than 100']
  },
  currentYear: {
    type: Number,
    required: [true, 'Current year is required'],
    min: [1, 'Year must be at least 1'],
    max: [4, 'Year cannot be more than 4']
  },
  currentSemester: {
    type: Number,
    required: [true, 'Current semester is required'],
    min: [1, 'Semester must be at least 1'],
    max: [8, 'Semester cannot be more than 8']
  },
  currentCGPA: {
    type: Number,
    min: [0, 'CGPA cannot be less than 0'],
    max: [10, 'CGPA cannot be more than 10']
  },
  
  // Internship details
  internshipDone: {
    type: Boolean,
    default: false
  },
  internshipOfferLetter: {
    type: String // File path
  },
  internshipDetails: {
    company: String,
    duration: String,
    stipend: String
  },
  
  // Academic Documents - Marksheets
  tenthMarksheet: {
    type: String, // File path
    required: function() {
      return this.program === 'btech' || this.program === 'mba';
    }
  },
  twelfthMarksheet: {
    type: String, // File path
    required: function() {
      return this.program === 'mba';
    }
  },
  diplomaMarksheet: {
    type: String, // File path
    required: false
  },

  // Resume and documents
  resume: {
    type: String // File path
  },
  resumeData: {
    type: mongoose.Schema.Types.Mixed // Resume builder data
  },
  
  // Placement status
  isPlaced: {
    type: Boolean,
    default: false
  },
  placedCompany: {
    type: String
  },
  placedPackage: {
    type: Number
  },
  placedDate: {
    type: Date
  },
  offerLetter: {
    type: String // File path
  },
  
  // Skills and projects
  skills: [{
    type: String,
    trim: true
  }],
  projects: [{
    title: String,
    description: String,
    technologies: [String],
    duration: String,
    link: String
  }],
  
  // Backlogs and academic standing
  activeBacklogs: {
    type: Number,
    default: 0,
    min: 0
  },
  clearedBacklogs: {
    type: Number,
    default: 0,
    min: 0
  },
  
  // Address
  address: {
    street: String,
    city: String,
    state: String,
    pincode: String
  },
  
  // Social profiles
  linkedin: String,
  github: String,
  portfolio: String,
  
  // Coordinator assignment
  assignedCoordinator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },

  // Application tracking
  applications: [{
    placementDrive: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PlacementDrive'
    },
    appliedDate: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['applied', 'shortlisted', 'rejected', 'placed'],
      default: 'applied'
    },
    remarks: String
  }],
  
  // Eligibility criteria
  isEligible: {
    type: Boolean,
    default: true
  },
  eligibilityRemarks: String,
  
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
studentSchema.index({ studentId: 1 });
studentSchema.index({ program: 1, branch: 1 });
studentSchema.index({ isPlaced: 1 });
studentSchema.index({ currentYear: 1, currentSemester: 1 });

// Virtual for full profile
studentSchema.virtual('fullProfile').get(function() {
  return {
    ...this.toObject(),
    virtuals: undefined
  };
});

// Method to check eligibility for placement drive
studentSchema.methods.checkEligibility = function(criteria) {
  if (criteria.minCGPA && this.currentCGPA < criteria.minCGPA) {
    return { eligible: false, reason: 'CGPA below minimum requirement' };
  }
  
  if (criteria.maxActiveBacklogs && this.activeBacklogs > criteria.maxActiveBacklogs) {
    return { eligible: false, reason: 'Active backlogs exceed limit' };
  }
  
  if (criteria.allowedBranches && !criteria.allowedBranches.includes(this.branch)) {
    return { eligible: false, reason: 'Branch not eligible' };
  }
  
  if (criteria.allowedYears && !criteria.allowedYears.includes(this.currentYear)) {
    return { eligible: false, reason: 'Year not eligible' };
  }
  
  if (this.isPlaced && criteria.onlyUnplaced) {
    return { eligible: false, reason: 'Already placed' };
  }
  
  return { eligible: true };
};

module.exports = mongoose.model('Student', studentSchema);
