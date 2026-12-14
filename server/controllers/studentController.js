const Student = require('../models/Student');
const Result = require('../models/Result');

// GET /api/students
async function getStudents(req, res, next) {
  try {
    const { search, className, division, academicYear } = req.query;
    const query = {};

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: regex }, { rollNumber: regex }, { email: regex }];
    }
    if (className) query.className = className;
    if (division) query.division = division.toUpperCase();
    if (academicYear) query.academicYear = academicYear;

    const students = await Student.find(query).sort({ createdAt: -1 });
    res.json({ students });
  } catch (err) {
    next(err);
  }
}

// GET /api/students/:id
async function getStudentById(req, res, next) {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }
    res.json({ student });
  } catch (err) {
    next(err);
  }
}

// POST /api/students
async function createStudent(req, res, next) {
  try {
    const student = await Student.create({
      ...req.body,
      createdBy: req.admin._id,
    });
    res.status(201).json({ message: 'Student registered successfully', student });
  } catch (err) {
    next(err);
  }
}

// PUT /api/students/:id
async function updateStudent(req, res, next) {
  try {
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }
    res.json({ message: 'Student updated successfully', student });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/students/:id
async function deleteStudent(req, res, next) {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }
    await Result.deleteMany({ student: student._id });
    await student.deleteOne();
    res.json({ message: 'Student and related results deleted successfully' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
};
