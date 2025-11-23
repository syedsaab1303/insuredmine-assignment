// insuredmine-assignment/src/models/account.model.js
const mongoose = require('mongoose');
const logger = require('../config/logger');

const accountSchema = new mongoose.Schema({
  accountName: { 
    type: String, 
    required: [true, 'Account name is required'],
    trim: true
  }
}, { 
  timestamps: true 
});

accountSchema.index({ accountName: 1 });

accountSchema.post('save', function(error, doc, next) {
  if (error) {
    logger.error(`Error saving account ${doc.accountName}:`, error);
  }
  next(error);
});

const Account = mongoose.model('Account', accountSchema);

logger.info('Account model initialized');

module.exports = Account;
