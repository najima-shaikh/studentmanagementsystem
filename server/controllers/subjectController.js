const Subject = require('../models/Subject');

// GET /api/subjects
async function getSubjects(req, res, next) {
  try {
    const { search } = req.query;
    const query = {};
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: regex }, { code: regex }];
    }
    const subjects = await Subject.find(query).sort({ code: 1 });
    res.json({ subjects });
  } catch (err) {
    next(err);
  }
}

// GET /api/subjects/:id
async function getSubjectById(req, res, next) {
  try {
    const subject = await Subject.findById(req.params.id);
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found.' });
    }
    res.json({ subject });
  } catch (err) {
    next(err);
  }
}

// POST /api/subjects
async function createSubject(req, res, next) {
  try {
    const { name, code, maxMarks, passingMarks } = req.body;
    if (Number(passingMarks) > Number(maxMarks)) {
      return res.status(400).json({ message: 'Passing marks cannot exceed maximum marks.' });
    }
    const subject = await Subject.create({ name, code, maxMarks, passingMarks });
    res.status(201).json({ message: 'Subject created successfully', subject });
  } catch (err) {
    next(err);
  }
}

// PUT /api/subjects/:id
async function updateSubject(req, res, next) {
  try {
    const subject = await Subject.findById(req.params.id);
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found.' });
    }

    const { name, code, maxMarks, passingMarks } = req.body;
    if (name !== undefined) subject.name = name;
    if (code !== undefined) subject.code = code;
    if (maxMarks !== undefined) subject.maxMarks = maxMarks;
    if (passingMarks !== undefined) subject.passingMarks = passingMarks;

    await subject.save();
    res.json({ message: 'Subject updated successfully', subject });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/subjects/:id
async function deleteSubject(req, res, next) {
  try {
    const subject = await Subject.findById(req.params.id);
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found.' });
    }
    await subject.deleteOne();
    res.json({ message: 'Subject deleted successfully' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getSubjects,
  getSubjectById,
  createSubject,
  updateSubject,
  deleteSubject,
};
