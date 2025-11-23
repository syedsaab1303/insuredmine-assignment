// insuredmine-assignment/src/models/carrier.model.js
const mongoose = require('mongoose');
const logger = require('../config/logger');

const carrierSchema = new mongoose.Schema({
  companyName: { 
    type: String, 
    required: [true, 'Company name is required'],
    trim: true
  }
}, { 
  timestamps: true 
});

carrierSchema.index({ companyName: 1 }, { unique: true });

carrierSchema.post('save', function(error, doc, next) {
  if (error.name === 'MongoServerError' && error.code === 11000) {
    logger.warn(`Duplicate carrier: ${doc.companyName}`);
    next(new Error('Carrier already exists'));
  } else if (error) {
    logger.error(`Error saving carrier ${doc.companyName}:`, error);
    next(error);
  } else {
    next();
  }
});

const Carrier = mongoose.model('Carrier', carrierSchema);

logger.info('Carrier model initialized');

module.exports = Carrier;
