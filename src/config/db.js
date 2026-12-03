const mongoose = require('mongoose');

let connected = false;

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.warn('MONGO_URI not set; using in-memory store.');
    return false;
  }
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 2500 });
    connected = true;
    console.log(`MongoDB Connected: ${mongoose.connection.host}`);
    return true;
  } catch (err) {
    connected = false;
    console.warn(`MongoDB not connected (${err.message}); using in-memory store.`);
    return false;
  }
};

const isDbConnected = () => connected && mongoose.connection.readyState === 1;

module.exports = { connectDB, isDbConnected };

