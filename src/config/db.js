
const mongoose = require('mongoose');

let connected = false;

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not configured');
  }

  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000
    });

    connected = true;
    console.log(`MongoDB Connected: ${mongoose.connection.host}`);

    return true;
  } catch (err) {
    connected = false;
    console.error('MongoDB connection failed:', err.message);
    throw err;
  }
};

const isDbConnected = () =>
  connected && mongoose.connection.readyState === 1;

module.exports = { connectDB, isDbConnected };
