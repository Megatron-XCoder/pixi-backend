// config/database.js
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    console.log('Attempting to connect to MongoDB...');
    console.log('MongoDB URI:', process.env.MONGODB_URI);
    
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err);
    });
    
    mongoose.connection.on('disconnected', () => {
      console.log('MongoDB disconnected');
    });
    
    mongoose.connection.on('reconnected', () => {
      console.log('MongoDB reconnected');
    });
    
  } catch (error) {
    console.error('Database connection failed:', error.message);
    console.log('\n🔧 MongoDB Connection Troubleshooting:');
    console.log('1. Make sure MongoDB service is running: Get-Service -Name "*mongo*"');
    console.log('2. Check if port 27017 is accessible: netstat -ano | findstr :27017');
    console.log('3. Try running: node test-mongo-connection.js');
    process.exit(1);
  }
};

module.exports = connectDB;

module.exports = connectDB;