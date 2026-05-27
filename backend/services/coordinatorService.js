const User = require('../models/User');

// Branch to coordinator mapping
const BRANCH_COORDINATOR_MAPPING = {
  'CSE': 'Computer Science & Engineering',
  'AIML': 'AI & Machine Learning', 
  'EE': 'Electrical Engineering',
  'ETC': 'Electronics & Telecommunication',
  'ME': 'Mechanical Engineering',
  'MBA': 'MBA Department'
};

// Build MongoDB filter for students belonging to a coordinator
const getCoordinatorStudentFilter = (coordinatorId, coordinatorBranch) => {
  return {
    $or: [
      { assignedCoordinator: coordinatorId },
      { branch: coordinatorBranch }
    ]
  };
};

const OBSOLETE_BRANCHES = ['ECA', 'ECE', 'ASH'];

// Remove students/users and clean placement drives with obsolete branches
const removeObsoleteBranchRecords = async () => {
  try {
    const Student = require('../models/Student');
    const PlacementDrive = require('../models/PlacementDrive');

    const students = await Student.find({ branch: { $in: OBSOLETE_BRANCHES } });
    let removed = 0;

    if (students.length > 0) {
      const userIds = students.map((s) => s.userId);
      await Student.deleteMany({ branch: { $in: OBSOLETE_BRANCHES } });
      await User.deleteMany({ _id: { $in: userIds }, role: 'student' });
      removed = students.length;
      console.log(`✅ Removed ${removed} student(s) with obsolete branches (ECA, ECE, ASH)`);
    }

    // Remove obsolete branches from placement drive eligibility
    for (const branch of OBSOLETE_BRANCHES) {
      await PlacementDrive.updateMany(
        { 'eligibility.branches': branch },
        { $pull: { 'eligibility.branches': branch } }
      );
    }

    return removed;
  } catch (error) {
    console.error('Error removing obsolete branch records:', error);
    return 0;
  }
};

// Get coordinator for a specific branch
const getCoordinatorByBranch = async (branch) => {
  try {
    const coordinator = await User.findOne({
      role: 'tnp',
      branch: branch,
      isActive: true,
      isApproved: true
    });
    
    return coordinator;
  } catch (error) {
    console.error('Error finding coordinator:', error);
    return null;
  }
};

// Get all coordinators with their departments
const getAllCoordinators = async () => {
  try {
    const coordinators = await User.find({
      role: 'tnp',
      isActive: true,
      isApproved: true
    }).select('name email branch department');
    
    return coordinators;
  } catch (error) {
    console.error('Error fetching coordinators:', error);
    return [];
  }
};

// Get department name from branch
const getDepartmentName = (branch) => {
  return BRANCH_COORDINATOR_MAPPING[branch] || branch;
};

// Route student to appropriate coordinator based on branch
const routeStudentToCoordinator = async (studentBranch, studentProgram) => {
  try {
    // For MBA students, route to MBA coordinator
    if (studentProgram === 'mba') {
      return await getCoordinatorByBranch('MBA');
    }
    
    // For B.Tech students, route based on branch
    return await getCoordinatorByBranch(studentBranch);
  } catch (error) {
    console.error('Error routing student:', error);
    return null;
  }
};

// Get students for a specific coordinator
const getStudentsForCoordinator = async (coordinatorBranch) => {
  try {
    const Student = require('../models/Student');
    
    const students = await Student.find({
      $or: [
        { branch: coordinatorBranch },
        { program: 'mba', branch: 'MBA' }
      ]
    }).populate('userId', 'email isActive isApproved status createdAt');
    
    return students;
  } catch (error) {
    console.error('Error fetching students for coordinator:', error);
    return [];
  }
};

// Update coordinator's department field based on branch
const updateCoordinatorDepartment = async (coordinatorId) => {
  try {
    const coordinator = await User.findById(coordinatorId);
    if (coordinator && coordinator.role === 'tnp') {
      coordinator.department = getDepartmentName(coordinator.branch);
      await coordinator.save();
      return coordinator;
    }
    return null;
  } catch (error) {
    console.error('Error updating coordinator department:', error);
    return null;
  }
};

// Backfill assignedCoordinator for existing students missing assignment
const backfillStudentCoordinatorAssignments = async () => {
  try {
    const Student = require('../models/Student');
    const students = await Student.find({
      $or: [
        { assignedCoordinator: null },
        { assignedCoordinator: { $exists: false } }
      ]
    });

    let updated = 0;
    for (const student of students) {
      const coordinator = await routeStudentToCoordinator(student.branch, student.program);
      if (coordinator) {
        student.assignedCoordinator = coordinator._id;
        await student.save();
        updated++;
      }
    }

    if (updated > 0) {
      console.log(`✅ Backfilled coordinator assignment for ${updated} students`);
    }
    return updated;
  } catch (error) {
    console.error('Error backfilling coordinator assignments:', error);
    return 0;
  }
};

// Initialize/update all coordinators with proper department names
const initializeCoordinatorDepartments = async () => {
  try {
    const coordinators = await User.find({ role: 'tnp' });
    
    for (const coordinator of coordinators) {
      coordinator.department = getDepartmentName(coordinator.branch);
      await coordinator.save();
    }
    
    console.log('Coordinator departments initialized successfully');
    return true;
  } catch (error) {
    console.error('Error initializing coordinator departments:', error);
    return false;
  }
};

module.exports = {
  BRANCH_COORDINATOR_MAPPING,
  OBSOLETE_BRANCHES,
  getCoordinatorStudentFilter,
  getCoordinatorByBranch,
  getAllCoordinators,
  getDepartmentName,
  routeStudentToCoordinator,
  getStudentsForCoordinator,
  updateCoordinatorDepartment,
  initializeCoordinatorDepartments,
  backfillStudentCoordinatorAssignments,
  removeObsoleteBranchRecords
};
