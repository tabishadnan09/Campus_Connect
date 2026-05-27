const mongoose = require('mongoose');
const coordinatorService = require('../services/coordinatorService');
const { normalizeStudentFilePathsInDb } = require('../utils/filePaths');

const connectDB = async () => {
  try {
    // Try local MongoDB first
    try {
      const conn = await mongoose.connect('mongodb://localhost:27017/campus_connect');
      console.log(`✅ Local MongoDB Connected: ${conn.connection.host}`);
      await coordinatorService.removeObsoleteBranchRecords();
      await normalizeStudentFilePathsInDb();
      await coordinatorService.initializeCoordinatorDepartments();
      await coordinatorService.backfillStudentCoordinatorAssignments();
      return conn;
    } catch (localError) {
      console.log('❌ Local MongoDB failed:', localError.message);
    }

    // Try Atlas connection
    if (process.env.MONGODB_URI) {
      try {
        console.log(`🔄 Trying Atlas connection...`);
        const conn = await mongoose.connect(process.env.MONGODB_URI);
        console.log(`✅ MongoDB Atlas Connected: ${conn.connection.host}`);
        await coordinatorService.removeObsoleteBranchRecords();
        await normalizeStudentFilePathsInDb();
        await coordinatorService.initializeCoordinatorDepartments();
        await coordinatorService.backfillStudentCoordinatorAssignments();
        return conn;
      } catch (err) {
        console.log(`❌ Atlas failed: ${err.message}`);
      }
    }
    
    throw new Error('All database connection attempts failed');
  } catch (error) {
    console.error('❌ Database connection error:', error.message);
    console.log('⚠️  Starting server without database connection...');
    // Don't exit for development
  }
};

module.exports = connectDB;
