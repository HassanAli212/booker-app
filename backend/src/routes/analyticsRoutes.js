const express = require('express');
const router = express.Router();
const { getOverview, getBookerPerformance, getMonthlyTrend } = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/auth');

router.get('/overview', protect, authorize('admin'), getOverview);
router.get('/bookers', protect, authorize('admin'), getBookerPerformance);
router.get('/monthly-trend', protect, authorize('admin'), getMonthlyTrend);

module.exports = router;
