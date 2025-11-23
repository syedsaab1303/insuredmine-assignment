// insuredmine-assignment/src/models/policy.model.js
const mongoose = require('mongoose');
const logger = require('../config/logger');

// ✅ Import referenced models to ensure they're registered
require('./lob.model');
require('./carrier.model');
require('./user.model');

const policySchema = new mongoose.Schema({
  policyNumber: { 
    type: String, 
    required: [true, 'Policy number is required'],
    trim: true
  },
  policyStartDate: { type: Date },
  policyEndDate: { type: Date },
  policyCategory: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'LOB' 
  },
  company: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Carrier' 
  },
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    required: [true, 'User reference is required']
  }
}, { 
  timestamps: true 
});

// Keep unique index only here
policySchema.index({ policyNumber: 1 }, { unique: true });
policySchema.index({ user: 1 });
policySchema.index({ company: 1 });
policySchema.index({ policyCategory: 1 });

policySchema.post('save', function(error, doc, next) {
  if (error.name === 'MongoServerError' && error.code === 11000) {
    logger.warn(`Duplicate policy number: ${doc.policyNumber}`);
    next(new Error('Policy already exists'));
  } else if (error) {
    logger.error(`Error saving policy ${doc.policyNumber}:`, error);
    next(error);
  } else {
    next();
  }
});

const Policy = mongoose.model('Policy', policySchema);

logger.info('Policy model initialized');

module.exports = Policy;
