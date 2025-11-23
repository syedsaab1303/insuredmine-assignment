// insuredmine-assignment/src/controllers/search.controller.js
const Policy = require('../models/policy.model');
const User = require('../models/user.model');
const logger = require('../config/logger');

exports.searchPolicyByUsername = async (req, res) => {
  try {
    const { username } = req.query;

    logger.info(`Search request for username: ${username}`);

    if (!username) {
      logger.warn('Search failed: Username not provided');
      return res.status(400).json({ 
        success: false,
        error: 'Username is required as query parameter' 
      });
    }

    const user = await User.findOne({ 
      firstName: new RegExp(username, 'i') 
    });

    if (!user) {
      logger.warn(`User not found: ${username}`);
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    logger.info(`User found: ${user.firstName} (ID: ${user._id})`);

    const policies = await Policy.find({ user: user._id })
      .populate('policyCategory', 'categoryName')
      .populate('company', 'companyName')
      .populate('user', 'firstName email phone');

    logger.info(`Found ${policies.length} policies for user ${user.firstName}`);

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.firstName,
        email: user.email,
        phone: user.phone
      },
      totalPolicies: policies.length,
      policies
    });

  } catch (error) {
    logger.error('Search controller error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Internal server error',
      details: error.message 
    });
  }
};
