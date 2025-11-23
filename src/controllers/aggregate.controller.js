// insuredmine-assignment/src/controllers/aggregate.controller.js
const Policy = require('../models/policy.model');
const logger = require('../config/logger');

exports.getAggregatedPolicies = async (req, res) => {
  try {
    logger.info('Aggregate policies request received');

    const aggregatedData = await Policy.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'userInfo'
        }
      },
      { $unwind: '$userInfo' },
      {
        $lookup: {
          from: 'carriers',
          localField: 'company',
          foreignField: '_id',
          as: 'companyInfo'
        }
      },
      { $unwind: { path: '$companyInfo', preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: 'lobs',
          localField: 'policyCategory',
          foreignField: '_id',
          as: 'categoryInfo'
        }
      },
      { $unwind: { path: '$categoryInfo', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: '$user',
          userName: { $first: '$userInfo.firstName' },
          email: { $first: '$userInfo.email' },
          phone: { $first: '$userInfo.phone' },
          totalPolicies: { $sum: 1 },
          policies: {
            $push: {
              policyNumber: '$policyNumber',
              policyStartDate: '$policyStartDate',
              policyEndDate: '$policyEndDate',
              company: '$companyInfo.companyName',
              category: '$categoryInfo.categoryName'
            }
          }
        }
      },
      {
        $project: {
          _id: 0,
          userId: '$_id',
          userName: 1,
          email: 1,
          phone: 1,
          totalPolicies: 1,
          policies: 1
        }
      },
      { $sort: { totalPolicies: -1 } }
    ]);

    logger.info(`Aggregated data for ${aggregatedData.length} users`);

    res.status(200).json({
      success: true,
      totalUsers: aggregatedData.length,
      data: aggregatedData
    });

  } catch (error) {
    logger.error('Aggregate controller error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Internal server error',
      details: error.message 
    });
  }
};
