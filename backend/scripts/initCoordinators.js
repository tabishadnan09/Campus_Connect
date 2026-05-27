const mongoose = require('mongoose');
const coordinatorService = require('../services/coordinatorService');
require('dotenv').config();

// Connect to MongoDB (local fallback)
const mongoUri = 'mongodb://localhost:27017/campus-connect';

mongoose.connect(mongoUri).then(async () => {
  console.log('✅ Connected to MongoDB (local)');
  
  // Initialize coordinator departments
  const result = await coordinatorService.initializeCoordinatorDepartments();
  
  if (result) {
    console.log('✅ Coordinator departments initialized successfully');
  } else {
    console.log('❌ Failed to initialize coordinator departments');
  }
  
  process.exit(0);
}).catch(err => {
  console.error('❌ Error:', err);
  process.exit(1);
});
