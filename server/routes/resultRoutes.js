const express = require('express');
const {
  getResults,
  searchResults,
  getResultById,
  createResult,
  updateResult,
  deleteResult,
} = require('../controllers/resultController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/search', searchResults);
router.route('/').get(getResults).post(createResult);
router.route('/:id').get(getResultById).put(updateResult).delete(deleteResult);

module.exports = router;
