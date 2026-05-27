const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Try local MongoDB first
    try {
      const conn = await mongoose.connect('mongodb://localhost:27017/campus_connect');
      console.log(`✅ Local MongoDB Connected: ${conn.connection.host}`);
      return conn;
    } catch (localError) {
      console.log('❌ Local MongoDB failed:', localError.message);
    }

    // Try Atlas connections
    const atlasConnections = [
      process.env.MONGODB_URI,
      'mongodb+srv://demo:demo123@cluster0.8.mongodb.net/campus_connect?retryWrites=true&w=majority',
      'mongodb+srv://test:test123@cluster0.mongodb.net/campus_connect?retryWrites=true&w=majority'
    ];

    for (const connectionString of atlasConnections) {
      if (!connectionString) continue;
      
      try {
        console.log(`🔄 Trying Atlas: ${connectionString.substring(0, 50)}...`);
        const conn = await mongoose.connect(connectionString);
        console.log(`✅ MongoDB Atlas Connected: ${conn.connection.host}`);
        return conn;
      } catch (err) {
        console.log(`❌ Atlas failed: ${err.message}`);
        continue;
      }
    }
    
    throw new Error('All connection attempts failed');
  } catch (error) {
    console.error('❌ Database connection error:', error.message);
    console.log('⚠️  Starting server without database connection...');
    // Don't exit for development
  }
};

module.exports = connectDB;
