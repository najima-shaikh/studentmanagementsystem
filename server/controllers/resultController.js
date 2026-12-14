const Result = require('../models/Result');
const Student = require('../models/Student');
const Examination = require('../models/Examination');
const Subject = require('../models/Subject');
const { calculateResultMetrics } = require('../utils/gradeCalculator');

async function buildSubjectDocsMap(marksPayload) {
  if (!Array.isArray(marksPayload) || marksPayload.length === 0) {
    const err = new Error('Please provide marks for at least one subject.');
    err.statusCode = 400;
    throw err;
  }

  const subjectIds = marksPayload.map((m) => String(m.subject));
  const uniqueIds = new Set(subjectIds);
  if (uniqueIds.size !== subjectIds.length) {
    const err = new Error('Duplicate subject entries are not allowed in the same result.');
    err.statusCode = 400;
    throw err;
  }

  const subjectDocs = await Subject.find({ _id: { $in: [...uniqueIds] } });
  return new Map(subjectDocs.map((doc) => [String(doc._id), doc]));
}

// GET /api/results
async function getResults(req, res, next) {
  try {
    const { examination, status } = req.query;
    const query = {};
    if (req.accountType === 'student') query.student = req.user._id;
    if (examination) query.examination = examination;
    if (status) query.status = status;

    const results = await Result.find(query)
      .populate('student', 'name rollNumber className division academicYear dateOfBirth email')
      .populate('examination', 'name examType academicYear status startDate endDate')
      .sort({ createdAt: -1 });

    res.json({ results });
  } catch (err) {
    next(err);
  }
}

// GET /api/results/search
async function searchResults(req, res, next) {
  try {
    const { rollNumber, name, className, division, examination } = req.query;

    const studentFilter = {};
    if (rollNumber && rollNumber.trim()) {
      studentFilter.rollNumber = new RegExp(rollNumber.trim(), 'i');
    }
    if (name && name.trim()) {
      studentFilter.name = new RegExp(name.trim(), 'i');
    }
    if (className && className.trim()) {
      studentFilter.className = className.trim();
    }
    if (division && division.trim()) {
      studentFilter.division = division.trim().toUpperCase();
    }

    let matchingStudentIds = null;
    if (Object.keys(studentFilter).length > 0) {
      const students = await Student.find(studentFilter).select('_id');
      matchingStudentIds = students.map((s) => s._id);
      if (matchingStudentIds.length === 0) {
        return res.json({ results: [] });
      }
    }

    const resultQuery = {};
    if (req.accountType === 'student') {
      resultQuery.student = req.user._id;
    } else if (matchingStudentIds) {
      resultQuery.student = { $in: matchingStudentIds };
    }
    if (examination && examination.trim()) resultQuery.examination = examination.trim();

    const results = await Result.find(resultQuery)
      .populate('student', 'name rollNumber className division academicYear dateOfBirth email')
      .populate('examination', 'name examType academicYear status startDate endDate')
      .sort({ percentage: -1, createdAt: -1 });

    res.json({ results });
  } catch (err) {
    next(err);
  }
}

// GET /api/results/:id
async function getResultById(req, res, next) {
  try {
    const result = await Result.findById(req.params.id)
      .populate('student', 'name rollNumber className division academicYear dateOfBirth email phone')
      .populate('examination', 'name examType academicYear status startDate endDate');

    if (!result) {
      return res.status(404).json({ message: 'Result not found.' });
    }
    if (req.accountType === 'student' && String(result.student._id) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Access denied. You can only view your own marksheet.' });
    }
    res.json({ result });
  } catch (err) {
    next(err);
  }
}

// POST /api/results
async function createResult(req, res, next) {
  try {
    const { student, examination, marks, remarks } = req.body;
    if (!student || !examination) {
      return res.status(400).json({ message: 'Student and examination are required.' });
    }

    const [studentDoc, examDoc, existing] = await Promise.all([
      Student.findById(student),
      Examination.findById(examination),
      Result.findOne({ student, examination }),
    ]);

    if (!studentDoc) return res.status(404).json({ message: 'Selected student not found.' });
    if (!examDoc) return res.status(404).json({ message: 'Selected examination not found.' });
    if (existing) {
      return res.status(409).json({
        message: 'Marks already exist for this student and examination. Edit the existing result instead.',
      });
    }

    const subjectDocsMap = await buildSubjectDocsMap(marks);
    const calculated = calculateResultMetrics(marks, subjectDocsMap);

    const created = await Result.create({
      student: studentDoc._id,
      examination: examDoc._id,
      ...calculated,
      remarks: remarks || '',
      enteredBy: req.admin._id,
    });

    const populated = await Result.findById(created._id)
      .populate('student', 'name rollNumber className division academicYear dateOfBirth')
      .populate('examination', 'name examType academicYear status');

    res.status(201).json({
      message: 'Marks saved and result calculated automatically',
      result: populated,
    });
  } catch (err) {
    next(err);
  }
}

// PUT /api/results/:id
async function updateResult(req, res, next) {
  try {
    const existing = await Result.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Result not found.' });
    }

    const { marks, remarks } = req.body;
    const subjectDocsMap = await buildSubjectDocsMap(marks);
    const calculated = calculateResultMetrics(marks, subjectDocsMap);

    existing.marks = calculated.marks;
    existing.totalObtained = calculated.totalObtained;
    existing.totalMax = calculated.totalMax;
    existing.percentage = calculated.percentage;
    existing.overallGrade = calculated.overallGrade;
    existing.status = calculated.status;
    if (remarks !== undefined) existing.remarks = remarks;
    existing.enteredBy = req.admin._id;

    await existing.save();

    const populated = await Result.findById(existing._id)
      .populate('student', 'name rollNumber className division academicYear dateOfBirth')
      .populate('examination', 'name examType academicYear status');

    res.json({
      message: 'Result updated and recalculated successfully',
      result: populated,
    });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/results/:id
async function deleteResult(req, res, next) {
  try {
    const result = await Result.findById(req.params.id);
    if (!result) {
      return res.status(404).json({ message: 'Result not found.' });
    }
    await result.deleteOne();
    res.json({ message: 'Result deleted successfully' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getResults,
  searchResults,
  getResultById,
  createResult,
  updateResult,
  deleteResult,
};
