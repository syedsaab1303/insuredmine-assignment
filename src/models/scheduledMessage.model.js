// insuredmine-assignment/src/models/scheduledMessage.model.js
const mongoose = require('mongoose');
const logger = require('../config/logger');

const scheduledMessageSchema = new mongoose.Schema({
  message: { 
    type: String, 
    required: [true, 'Message is required'],
    trim: true
  },
  scheduledDate: { 
    type: Date, 
    required: [true, 'Scheduled date is required']
  },
  status: { 
    type: String, 
    enum: ['pending', 'sent', 'failed'], 
    default: 'pending' 
  }
}, { 
  timestamps: true 
});

scheduledMessageSchema.index({ scheduledDate: 1, status: 1 });

scheduledMessageSchema.post('save', function(error, doc, next) {
  if (error) {
    logger.error(`Error saving scheduled message:`, error);
  }
  next(error);
});

const ScheduledMessage = mongoose.model('ScheduledMessage', scheduledMessageSchema);

logger.info('ScheduledMessage model initialized');

module.exports = ScheduledMessage;
