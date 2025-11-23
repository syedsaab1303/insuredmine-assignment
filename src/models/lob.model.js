// insuredmine-assignment/src/models/lob.model.js
const mongoose = require('mongoose');
const logger = require('../config/logger');

const lobSchema = new mongoose.Schema({
  categoryName: { 
    type: String, 
    required: [true, 'Category name is required'],
    trim: true
  }
}, { 
  timestamps: true 
});

lobSchema.index({ categoryName: 1 }, { unique: true });

lobSchema.post('save', function(error, doc, next) {
  if (error.name === 'MongoServerError' && error.code === 11000) {
    logger.warn(`Duplicate LOB category: ${doc.categoryName}`);
    next(new Error('LOB category already exists'));
  } else if (error) {
    logger.error(`Error saving LOB ${doc.categoryName}:`, error);
    next(error);
  } else {
    next();
  }
});

const LOB = mongoose.model('LOB', lobSchema);

logger.info('LOB model initialized');

module.exports = LOB;
