
const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
  try {
    console.log('🔄 Attempting to connect to MongoDB...');

    const mongoURI = process.env.MONGODB_URI || process.env.DATABASE_URL;

    if (!mongoURI) {
      console.error('❌ MONGODB_URI or DATABASE_URL environment variable is not set');
      console.error('💡 Please set MONGODB_URI in your environment variables');
      process.exit(1);
    }

    const maskedURI = mongoURI.replace(/:([^:@]+)@/, ':*****@');
    console.log('📡 Connection string:', maskedURI);

    const connectionOptions = {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
      family: 4,
    };

    console.log('⏳ Connecting... (this may take a few seconds)');

    await mongoose.connect(mongoURI, connectionOptions);

    console.log('✅ MongoDB connected successfully!');
    console.log('📍 Connected to:', mongoose.connection.host);
    console.log('📊 Database:', mongoose.connection.name);

  } catch (error) {
    console.error('\n❌ MongoDB connection error:', error.message);

 
    if (error.message.includes('authentication failed')) {
      console.error('   → Authentication failed. Check your username and password in MONGODB_URI');
      console.error('   → Make sure your password is URL-encoded if it has special characters');
    } else if (error.message.includes('ECONNREFUSED')) {
      console.error('   → Cannot connect to MongoDB. Make sure MongoDB is running.');
      console.error('   → For local MongoDB: Start MongoDB service');
      console.error('   → For Atlas: Check your connection string and network access');
    } else if (error.message.includes('ENOTFOUND') || error.message.includes('getaddrinfo')) {
      console.error('   → Cannot find MongoDB server. Check your connection string.');
      console.error('   → For Atlas: Make sure your IP is whitelisted in Network Access');
    } else if (error.message.includes('timeout') || error.message.includes('TIMEDOUT')) {
      console.error('   → Connection timeout. Server might be unreachable or IP not whitelisted.');
      console.error('   → For Atlas: Check Network Access settings and whitelist your IP (0.0.0.0/0 for all)');
    } else {
      console.error('   → Full error:', error);
    }

    console.error('\n💡 Tip: Check your environment variables for MONGODB_URI\n');
    process.exit(1);
  }
};

module.exports = connectDB;
