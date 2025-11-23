// insuredmine-assignment/src/models/user.model.js
const mongoose = require('mongoose');
const logger = require('../config/logger');

const userSchema = new mongoose.Schema({
  firstName: { 
    type: String, 
    required: [true, 'First name is required'],
    trim: true
  },
  dob: { type: Date },
  address: { type: String, trim: true },
  phone: { type: String, trim: true },
  state: { type: String, trim: true },
  zipCode: { type: String, trim: true },
  email: { 
    type: String, 
    trim: true,
    lowercase: true,
    validate: {
      validator: function(v) {
        return !v || /^\S+@\S+\.\S+$/.test(v);
      },
      message: 'Invalid email format'
    }
  },
  gender: { type: String, trim: true },
  userType: { type: String, trim: true }
}, { 
  timestamps: true 
});

// Add indexes
userSchema.index({ email: 1 });
userSchema.index({ firstName: 1 });

userSchema.post('save', function(error, doc, next) {
  if (error) {
    logger.error(`Error saving user ${doc.firstName}:`, error);
  }
  next(error);
});

const User = mongoose.model('User', userSchema);

logger.info('User model initialized');

module.exports = User;
