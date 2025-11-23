// insuredmine-assignment/src/config/db.js
const mongoose = require('mongoose');
const logger = require('./logger');

const connectDB = async () => {
  try {
    logger.info('Attempting to connect to MongoDB...');
    
    // Remove deprecated options for Mongoose 6+
    await mongoose.connect(process.env.MONGODB_URI);
    
    logger.info('✅ MongoDB Connected Successfully');
    logger.info(`Database: ${mongoose.connection.name}`);
    
  } catch (error) {
    logger.error('❌ MongoDB Connection Error:', error);
    logger.error(`Connection String: ${process.env.MONGODB_URI}`);
    process.exit(1);
  }
};

// Handle connection events
mongoose.connection.on('disconnected', () => {
  logger.warn('MongoDB disconnected');
});

mongoose.connection.on('error', (err) => {
  logger.error('MongoDB connection error:', err);
});

mongoose.connection.on('connected', () => {
  logger.info('MongoDB connection established');
});

module.exports = connectDB;
