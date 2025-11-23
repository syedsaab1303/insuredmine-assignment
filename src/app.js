// insuredmine-assignment/src/app.js
require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const routes = require('./routes');
const logger = require('./config/logger');
const { startCPUMonitor } = require('./services/cpuMonitor.service');
const fs = require('fs');
const path = require('path');

const app = express();

// Create necessary directories
const dirs = ['uploads', 'logs'];
dirs.forEach(dir => {
  const dirPath = path.join(__dirname, '..', dir);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    logger.info(`Created directory: ${dir}`);
  }
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info(`${req.method} ${req.originalUrl} - Status: ${res.statusCode} - ${duration}ms`);
  });
  
  next();
});

// Routes
app.use('/api', routes);

// Health check
app.get('/health', (req, res) => {
  logger.info('Health check requested');
  res.json({ 
    success: true,
    status: 'Server is running',
    timestamp: new Date(),
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
});

// Root route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'InsuredMine Assessment API',
    version: '1.0.0',
    endpoints: {
      upload: 'POST /api/upload',
      search: 'GET /api/search?username=<name>',
      aggregate: 'GET /api/aggregate',
      scheduleMessage: 'POST /api/schedule-message',
      health: 'GET /health'
    }
  });
});

// Global error handler
app.use((err, req, res, next) => {
  logger.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    details: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Connect DB and start server
const PORT = process.env.PORT || 3000;

connectDB().then(() => {
  app.listen(PORT, () => {
    logger.info('='.repeat(50));
    logger.info(`🚀 Server running on port ${PORT}`);
    logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
    logger.info(`MongoDB: ${process.env.MONGODB_URI}`);
    logger.info('='.repeat(50));
    
    // Start CPU monitoring
    startCPUMonitor();
  });
}).catch(err => {
  logger.error('Failed to start server:', err);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  logger.error('Unhandled Promise Rejection:', err);
  // Don't exit in production, just log
  if (process.env.NODE_ENV === 'development') {
    process.exit(1);
  }
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception:', err);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  process.exit(0);
});
