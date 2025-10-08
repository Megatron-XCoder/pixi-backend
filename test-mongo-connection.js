// Simple MongoDB connection test
const mongoose = require('mongoose');

const testConnection = async () => {
  const urls = [
    'mongodb://127.0.0.1:27017/pixisphere',
    'mongodb://127.0.0.1:27017',
    'mongodb://localhost:27017/pixisphere',
    'mongodb://localhost:27017'
  ];

  for (const url of urls) {
    try {
      console.log(`\nTesting connection to: ${url}`);
      
      const conn = await mongoose.connect(url, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        serverSelectionTimeoutMS: 3000,
      });
      
      console.log(`✅ SUCCESS: Connected to ${conn.connection.host}`);
      
      // Test basic operations
      const testCollection = conn.connection.db.collection('test');
      await testCollection.insertOne({ test: 'connection', timestamp: new Date() });
      console.log('✅ Write test successful');
      
      const doc = await testCollection.findOne({ test: 'connection' });
      console.log('✅ Read test successful:', doc);
      
      await testCollection.deleteOne({ test: 'connection' });
      console.log('✅ Delete test successful');
      
      await mongoose.disconnect();
      console.log('✅ Connection closed successfully');
      
      console.log(`\n🎉 MongoDB is working! Use this URL: ${url}`);
      process.exit(0);
      
    } catch (error) {
      console.log(`❌ FAILED: ${error.message}`);
      try {
        await mongoose.disconnect();
      } catch (e) {
        // Ignore disconnect errors
      }
    }
  }
  
  console.log('\n❌ All connection attempts failed!');
  console.log('\n🔧 Troubleshooting suggestions:');
  console.log('1. Check if MongoDB is actually running: Get-Service -Name "*mongo*"');
  console.log('2. Check MongoDB configuration file for authentication requirements');
  console.log('3. Try connecting with MongoDB Compass to test the connection');
  console.log('4. Check MongoDB logs for errors');
  process.exit(1);
};

testConnection();