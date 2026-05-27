const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

// Official Admin Email
const OFFICIAL_ADMIN = {
  email: 'admin@jitnagpur.edu.in',
  name: 'System Administrator',
  password: '123456'
};

async function updateAdmin() {
  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb://localhost:27017/campus_connect');
    console.log('✅ Connected to MongoDB');

    // Delete all existing admin users
    const deletedCount = await User.deleteMany({ role: 'admin' });
    console.log(`🗑️  Deleted ${deletedCount.deletedCount} existing admin(s)`);

    // Create official admin account
    const admin = new User({
      email: OFFICIAL_ADMIN.email,
      password: OFFICIAL_ADMIN.password,
      role: 'admin',
      name: OFFICIAL_ADMIN.name,
      isApproved: true,
      status: 'approved',
      isActive: true
    });

    await admin.save();

    console.log(`\n✅ Created admin: ${OFFICIAL_ADMIN.name} (${OFFICIAL_ADMIN.email})`);
    console.log('\n📋 SUMMARY:');
    console.log(`- Deleted old admins: ${deletedCount.deletedCount}`);
    console.log(`- Created new admin: 1`);
    console.log('\n🎯 OFFICIAL ADMIN:');
    console.log(`  • ${OFFICIAL_ADMIN.name} (${OFFICIAL_ADMIN.email})`);
    console.log('\n✅ Admin update completed successfully!');
    console.log('🔑 Default password for admin: 123456');

  } catch (error) {
    console.error('❌ Error updating admin:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
    process.exit(0);
  }
}

updateAdmin();
