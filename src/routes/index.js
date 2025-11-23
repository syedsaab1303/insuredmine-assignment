// insuredmine-assignment/src/routes/index.js
const express = require('express');
const router = express.Router();
const multer = require('multer');
const uploadController = require('../controllers/upload.controller');
const searchController = require('../controllers/search.controller');
const aggregateController = require('../controllers/aggregate.controller');
const schedulerService = require('../services/scheduler.service');
const logger = require('../config/logger');

const upload = multer({ dest: 'uploads/' });

// Logging middleware
router.use((req, res, next) => {
  logger.info(`${req.method} ${req.originalUrl} - IP: ${req.ip}`);
  next();
});

// Task 1.1: Upload CSV/XLSX
router.post('/upload', upload.single('file'), uploadController.uploadFile);

// Task 1.2: Search by username
router.get('/search', searchController.searchPolicyByUsername);

// Task 1.3: Aggregated policies
router.get('/aggregate', aggregateController.getAggregatedPolicies);

// Task 2.2: Schedule message
router.post('/schedule-message', schedulerService.scheduleMessage);

// 404 handler for undefined routes
router.use((req, res) => {
  logger.warn(`404 Not Found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({ 
    success: false,
    error: 'Route not found',
    availableRoutes: [
      'POST /api/upload',
      'GET /api/search?username=<name>',
      'GET /api/aggregate',
      'POST /api/schedule-message'
    ]
  });
});

module.exports = router;
