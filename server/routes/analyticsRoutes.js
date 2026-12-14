const express = require('express');
const { getDashboardStats, getPerformanceAnalytics } = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin', 'teacher'));

router.get('/dashboard', getDashboardStats);
router.get('/performance', getPerformanceAnalytics);

module.exports = router;
