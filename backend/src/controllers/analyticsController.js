const Order = require('../models/Order');
const User = require('../models/User');
const mongoose = require('mongoose');

// @route  GET /api/analytics/overview  (admin)
// @desc   High-level numbers for the dashboard: total orders, total revenue,
//         total bookers, orders this month.
const getOverview = async (req, res) => {
  try {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const [totalOrders, totalRevenueAgg, totalBookers, ordersThisMonth, revenueThisMonthAgg] =
      await Promise.all([
        Order.countDocuments(),
        Order.aggregate([{ $group: { _id: null, sum: { $sum: '$totalAmount' } } }]),
        User.countDocuments({ role: 'booker' }),
        Order.countDocuments({ createdAt: { $gte: startOfMonth } }),
        Order.aggregate([
          { $match: { createdAt: { $gte: startOfMonth } } },
          { $group: { _id: null, sum: { $sum: '$totalAmount' } } },
        ]),
      ]);

    res.json({
      totalOrders,
      totalRevenue: totalRevenueAgg[0]?.sum || 0,
      totalBookers,
      ordersThisMonth,
      revenueThisMonth: revenueThisMonthAgg[0]?.sum || 0,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route  GET /api/analytics/bookers?period=month|all
// @desc   Per-booker performance: order count, revenue generated, delivered vs rejected.
//         Sorted descending by order count (used for ranking / leaderboard).
const getBookerPerformance = async (req, res) => {
  try {
    const { period = 'all' } = req.query;

    const matchStage = {};
    if (period === 'month') {
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);
      matchStage.createdAt = { $gte: startOfMonth };
    }

    const performance = await Order.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$booker',
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: '$totalAmount' },
          delivered: {
            $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] },
          },
          rejected: {
            $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] },
          },
          pending: {
            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] },
          },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'bookerInfo',
        },
      },
      { $unwind: '$bookerInfo' },
      {
        $project: {
          bookerId: '$_id',
          name: '$bookerInfo.name',
          email: '$bookerInfo.email',
          totalOrders: 1,
          totalRevenue: 1,
          delivered: 1,
          rejected: 1,
          pending: 1,
        },
      },
      { $sort: { totalOrders: -1 } },
    ]);

    // Also include bookers with zero orders so admin sees the full team
    const allBookers = await User.find({ role: 'booker' }).select('_id name email');
    const seenIds = new Set(performance.map((p) => String(p.bookerId)));

    for (const booker of allBookers) {
      if (!seenIds.has(String(booker._id))) {
        performance.push({
          bookerId: booker._id,
          name: booker.name,
          email: booker.email,
          totalOrders: 0,
          totalRevenue: 0,
          delivered: 0,
          rejected: 0,
          pending: 0,
        });
      }
    }

    res.json(performance);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route  GET /api/analytics/monthly-trend
// @desc   Order count + revenue grouped by month, for the last N months (default 6).
//         Powers a simple trend chart on the dashboard.
const getMonthlyTrend = async (req, res) => {
  try {
    const months = Number(req.query.months) || 6;
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - (months - 1));
    startDate.setDate(1);
    startDate.setHours(0, 0, 0, 0);

    const trend = await Order.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: '$totalAmount' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    res.json(
      trend.map((t) => ({
        year: t._id.year,
        month: t._id.month,
        totalOrders: t.totalOrders,
        totalRevenue: t.totalRevenue,
      }))
    );
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { getOverview, getBookerPerformance, getMonthlyTrend };
