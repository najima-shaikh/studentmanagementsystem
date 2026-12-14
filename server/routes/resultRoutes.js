const express = require('express');
const {
  getResults,
  searchResults,
  getResultById,
  createResult,
  updateResult,
  deleteResult,
} = require('../controllers/resultController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/search', searchResults);
router.route('/').get(getResults).post(authorize('admin', 'teacher'), createResult);
router
  .route('/:id')
  .get(getResultById)
  .put(authorize('admin', 'teacher'), updateResult)
  .delete(authorize('admin', 'teacher'), deleteResult);

module.exports = router;
