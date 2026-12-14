const express = require('express');
const {
  getExaminations,
  getExaminationById,
  createExamination,
  updateExamination,
  deleteExamination,
} = require('../controllers/examController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/').get(getExaminations).post(createExamination);
router.route('/:id').get(getExaminationById).put(updateExamination).delete(deleteExamination);

module.exports = router;
