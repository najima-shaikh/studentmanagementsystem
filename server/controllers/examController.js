const Examination = require('../models/Examination');
const Result = require('../models/Result');

// GET /api/examinations
async function getExaminations(req, res, next) {
  try {
    const { status } = req.query;
    const query = {};
    if (status) query.status = status;

    const examinations = await Examination.find(query).sort({ startDate: -1 });
    res.json({ examinations });
  } catch (err) {
    next(err);
  }
}

// GET /api/examinations/:id
async function getExaminationById(req, res, next) {
  try {
    const examination = await Examination.findById(req.params.id);
    if (!examination) {
      return res.status(404).json({ message: 'Examination not found.' });
    }
    res.json({ examination });
  } catch (err) {
    next(err);
  }
}

// POST /api/examinations
async function createExamination(req, res, next) {
  try {
    const { startDate, endDate } = req.body;
    if (startDate && endDate && new Date(endDate) < new Date(startDate)) {
      return res.status(400).json({ message: 'End date cannot be earlier than start date.' });
    }
    const examination = await Examination.create(req.body);
    res.status(201).json({ message: 'Examination created successfully', examination });
  } catch (err) {
    next(err);
  }
}

// PUT /api/examinations/:id
async function updateExamination(req, res, next) {
  try {
    const { startDate, endDate } = req.body;
    if (startDate && endDate && new Date(endDate) < new Date(startDate)) {
      return res.status(400).json({ message: 'End date cannot be earlier than start date.' });
    }

    const examination = await Examination.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!examination) {
      return res.status(404).json({ message: 'Examination not found.' });
    }
    res.json({ message: 'Examination updated successfully', examination });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/examinations/:id
async function deleteExamination(req, res, next) {
  try {
    const examination = await Examination.findById(req.params.id);
    if (!examination) {
      return res.status(404).json({ message: 'Examination not found.' });
    }
    await Result.deleteMany({ examination: examination._id });
    await examination.deleteOne();
    res.json({ message: 'Examination and related results deleted successfully' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getExaminations,
  getExaminationById,
  createExamination,
  updateExamination,
  deleteExamination,
};
