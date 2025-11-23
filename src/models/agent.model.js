// insuredmine-assignment/src/models/agent.model.js
const mongoose = require('mongoose');
const logger = require('../config/logger');

const agentSchema = new mongoose.Schema({
  agentName: { 
    type: String, 
    required: [true, 'Agent name is required'],
    trim: true
  }
}, { 
  timestamps: true 
});

// Add index for better query performance
agentSchema.index({ agentName: 1 }, { unique: true });

// Error handling middleware
agentSchema.post('save', function(error, doc, next) {
  if (error.name === 'MongoServerError' && error.code === 11000) {
    logger.warn(`Duplicate agent name: ${doc.agentName}`);
    next(new Error('Agent already exists'));
  } else {
    next(error);
  }
});

const Agent = mongoose.model('Agent', agentSchema);

logger.info('Agent model initialized');

module.exports = Agent;
