// insuredmine-assignment/src/services/cpuMonitor.service.js
const os = require('os-utils');
const logger = require('../config/logger');

let cpuCheckInterval;

const startCPUMonitor = () => {
  const threshold = parseInt(process.env.CPU_THRESHOLD) || 70;
  
  logger.info(`Starting CPU monitor with threshold: ${threshold}%`);
  
  cpuCheckInterval = setInterval(() => {
    os.cpuUsage((cpuPercent) => {
      const usage = (cpuPercent * 100).toFixed(2);
      
      // Log every 30 seconds instead of every check
      if (Date.now() % 30000 < 5000) {
        logger.info(`CPU Usage: ${usage}%`);
      }

      if (parseFloat(usage) >= threshold) {
        logger.error(`⚠️ CRITICAL: CPU usage ${usage}% exceeded threshold ${threshold}%`);
        logger.error('Initiating server restart...');
        
        // Graceful shutdown
        setTimeout(() => {
          process.exit(1); // PM2 or nodemon will auto-restart
        }, 1000);
      }
    });
  }, 5000); // Check every 5 seconds
};

const stopCPUMonitor = () => {
  if (cpuCheckInterval) {
    clearInterval(cpuCheckInterval);
    logger.info('CPU monitor stopped');
  }
};

module.exports = { startCPUMonitor, stopCPUMonitor };
