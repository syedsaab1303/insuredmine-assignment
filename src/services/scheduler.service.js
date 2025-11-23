// insuredmine-assignment/src/services/scheduler.service.js
const schedule = require('node-schedule');
const ScheduledMessage = require('../models/scheduledMessage.model');
const logger = require('../config/logger');

exports.scheduleMessage = async (req, res) => {
  try {
    const { message, day, time } = req.body;

    logger.info('Schedule message request received');
    logger.info(`Message: "${message}", Day: ${day}, Time: ${time}`);

    if (!message || !day || !time) {
      logger.warn('Schedule failed: Missing required fields');
      return res.status(400).json({ 
        success: false,
        error: 'Message, day, and time are required',
        example: {
          message: 'Hello World',
          day: '2025-11-24',
          time: '14:30'
        }
      });
    }

    // Parse day and time to create Date object
    const [hours, minutes] = time.split(':');
    const scheduledDate = new Date(day);
    scheduledDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);

    if (scheduledDate < new Date()) {
      logger.warn(`Schedule failed: Past date ${scheduledDate}`);
      return res.status(400).json({ 
        success: false,
        error: 'Scheduled time must be in the future',
        providedDate: scheduledDate,
        currentDate: new Date()
      });
    }

    // Save to DB
    const scheduledMsg = await ScheduledMessage.create({
      message,
      scheduledDate
    });

    logger.info(`Message scheduled successfully. ID: ${scheduledMsg._id}, Date: ${scheduledDate}`);

    // Schedule the job
    const job = schedule.scheduleJob(scheduledDate, async () => {
      try {
        await ScheduledMessage.findByIdAndUpdate(scheduledMsg._id, { 
          status: 'sent' 
        });
        logger.info(`✅ Scheduled message sent: "${message}"`);
      } catch (error) {
        logger.error(`Failed to send scheduled message:`, error);
        await ScheduledMessage.findByIdAndUpdate(scheduledMsg._id, { 
          status: 'failed' 
        });
      }
    });

    if (!job) {
      logger.error('Failed to create scheduled job');
      return res.status(500).json({ 
        success: false,
        error: 'Failed to schedule message' 
      });
    }

    res.status(201).json({
      success: true,
      message: 'Message scheduled successfully',
      data: {
        id: scheduledMsg._id,
        message: scheduledMsg.message,
        scheduledDate: scheduledMsg.scheduledDate,
        status: scheduledMsg.status
      }
    });

  } catch (error) {
    logger.error('Scheduler service error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Internal server error',
      details: error.message 
    });
  }
};
