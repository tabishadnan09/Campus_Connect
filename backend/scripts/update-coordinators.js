const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

// Official Coordinator Email IDs with branch assignments
const OFFICIAL_COORDINATORS = [
  {
    email: 'akhil.anjikar@jitnagpur.edu.in',
    name: 'Akhil Anjikar',
    branch: 'CSE',
    password: '123456'
  },
  {
    email: 'bhushan.rajani@jitnagpur.edu.in',
    name: 'Bhushan Rajani',
    branch: 'AIML',
    password: '123456'
  },
  {
    email: 'bhushan.deshmukh@jitnagpur.edu.in',
    name: 'Bhushan Deshmukh',
    branch: 'ME',
    password: '123456'
  },
  {
    email: 'rahul.joge@jitnagpur.edu.in',
    name: 'Rahul Joge',
    branch: 'EE',
    password: '123456'
  },
  {
    email: 'jay.gedam@jitnagpur.edu.in',
    name: 'Jay Gedam',
    branch: 'ETC',
    password: '123456'
  },
  {
    email: 'vikram.dhongre@jitnagpur.edu.in',
    name: 'Vikram Dhongre',
    branch: 'MBA',
    password: '123456'
  }
];

async function updateCoordinators() {
  try {
    // Connect to MongoDB - try local first, then Atlas
    let conn;
    try {
      conn = await mongoose.connect('mongodb://localhost:27017/campus_connect');
      console.log('✅ Connected to Local MongoDB');
    } catch (localError) {
      console.log('❌ Local MongoDB failed:', localError.message);
      if (process.env.MONGODB_URI) {
        try {
          console.log('🔄 Trying Atlas connection...');
          conn = await mongoose.connect(process.env.MONGODB_URI);
          console.log('✅ Connected to MongoDB Atlas');
        } catch (atlasError) {
          console.log('❌ Atlas failed:', atlasError.message);
          throw new Error('All database connection attempts failed');
        }
      } else {
        throw new Error('No MongoDB connection available');
      }
    }

    // Delete all existing TNP users
    const deletedCount = await User.deleteMany({ role: 'tnp' });
    console.log(`🗑️  Deleted ${deletedCount.deletedCount} existing TNP coordinator(s)`);

    // Create official coordinator accounts
    const createdCoordinators = [];
    for (const coordinator of OFFICIAL_COORDINATORS) {
      // Check if email already exists
      const existingUser = await User.findOne({ email: coordinator.email });
      if (existingUser) {
        console.log(`⚠️  Email ${coordinator.email} already exists, skipping...`);
        continue;
      }

      const user = new User({
        email: coordinator.email,
        password: coordinator.password,
        role: 'tnp',
        name: coordinator.name,
        branch: coordinator.branch,
        isApproved: true,
        status: 'approved',
        isActive: true
      });

      await user.save();
      createdCoordinators.push({
        email: coordinator.email,
        name: coordinator.name,
        branch: coordinator.branch
      });
      console.log(`✅ Created coordinator: ${coordinator.name} (${coordinator.email}) - ${coordinator.branch}`);
    }

    console.log('\n📋 SUMMARY:');
    console.log(`- Deleted old coordinators: ${deletedCount.deletedCount}`);
    console.log(`- Created new coordinators: ${createdCoordinators.length}`);
    console.log('\n🎯 OFFICIAL COORDINATORS:');
    createdCoordinators.forEach(coord => {
      console.log(`  • ${coord.name} (${coord.email}) - ${coord.branch}`);
    });

    console.log('\n✅ Coordinator update completed successfully!');
    console.log('🔑 Default password for all coordinators: 123456');

  } catch (error) {
    console.error('❌ Error updating coordinators:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
    process.exit(0);
  }
}

updateCoordinators();
