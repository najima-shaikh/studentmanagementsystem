const express = require('express');
const {
  getExaminations,
  getExaminationById,
  createExamination,
  updateExamination,
  deleteExamination,
} = require('../controllers/examController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/').get(getExaminations).post(authorize('admin', 'teacher'), createExamination);
router
  .route('/:id')
  .get(getExaminationById)
  .put(authorize('admin', 'teacher'), updateExamination)
  .delete(authorize('admin', 'teacher'), deleteExamination);

module.exports = router;
