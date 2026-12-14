const express = require('express');
const { getDashboardStats, getPerformanceAnalytics } = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/dashboard', getDashboardStats);
router.get('/performance', getPerformanceAnalytics);

module.exports = router;
