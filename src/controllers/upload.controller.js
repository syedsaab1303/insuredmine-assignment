// insuredmine-assignment/src/controllers/upload.controller.js
const { Worker } = require('worker_threads');
const path = require('path');
const logger = require('../config/logger');
const fs = require('fs');

exports.uploadFile = async (req, res) => {
  const startTime = Date.now();
  
  try {
    logger.info('Upload request received');
    
    if (!req.file) {
      logger.warn('Upload failed: No file provided');
      return res.status(400).json({ 
        success: false,
        error: 'No file uploaded. Please provide a CSV/XLSX file' 
      });
    }

    const filePath = req.file.path;
    const fileName = req.file.originalname;
    
    logger.info(`File received: ${fileName}, Size: ${req.file.size} bytes`);
    logger.info(`Temp file path: ${filePath}`);
    
    // Validate file extension
    const ext = path.extname(fileName).toLowerCase();
    if (!['.csv', '.xlsx'].includes(ext)) {
      fs.unlinkSync(filePath); // Delete invalid file
      logger.warn(`Invalid file type: ${ext}`);
      return res.status(400).json({ 
        success: false,
        error: 'Invalid file type. Only CSV and XLSX files are allowed' 
      });
    }

    logger.info('Starting worker thread for CSV processing');
    
    const worker = new Worker(path.join(__dirname, '../workers/csvWorker.js'), {
      workerData: {
        filePath,
        mongoUri: process.env.MONGODB_URI
      }
    });

    worker.on('message', (message) => {
      const duration = ((Date.now() - startTime) / 1000).toFixed(2);
      
      if (message.success) {
        logger.info(`File processed successfully in ${duration}s`);
        logger.info(`Stats: ${JSON.stringify(message.stats)}`);
        
        // Clean up uploaded file
        fs.unlinkSync(filePath);
        
        res.status(200).json({ 
          success: true,
          message: 'File uploaded and processed successfully',
          details: message.message,
          stats: message.stats,
          processingTime: `${duration}s`
        });
      } else {
        logger.error(`Worker processing failed: ${message.error}`);
        
        // Clean up uploaded file
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
        
        res.status(500).json({ 
          success: false,
          error: message.error,
          details: message.stack
        });
      }
    });

    worker.on('error', (error) => {
      const duration = ((Date.now() - startTime) / 1000).toFixed(2);
      logger.error(`Worker thread error after ${duration}s:`, error);
      
      // Clean up uploaded file
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      
      res.status(500).json({ 
        success: false,
        error: 'Worker thread failed',
        details: error.message 
      });
    });

    worker.on('exit', (code) => {
      if (code !== 0) {
        logger.error(`Worker stopped with exit code ${code}`);
      } else {
        logger.info('Worker thread completed successfully');
      }
    });

  } catch (error) {
    logger.error('Upload controller error:', error);
    
    // Clean up file if exists
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(500).json({ 
      success: false,
      error: 'Internal server error',
      details: error.message 
    });
  }
};
