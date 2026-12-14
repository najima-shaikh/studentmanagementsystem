const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Student = require('../models/Student');

function signToken(id, accountType = 'admin') {
  const secret = process.env.JWT_SECRET || 'eduresult_super_secret_academic_jwt_key_2025';
  return jwt.sign({ id, accountType }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

function sanitizeUser(doc, accountType) {
  if (accountType === 'student') {
    return {
      _id: doc._id,
      name: doc.name,
      email: doc.email,
      rollNumber: doc.rollNumber,
      phone: doc.phone,
      className: doc.className,
      division: doc.division,
      academicYear: doc.academicYear,
      dateOfBirth: doc.dateOfBirth,
      role: 'Student',
      accountType: 'student',
      createdAt: doc.createdAt,
    };
  }

  const resolvedType = doc.accountType || accountType || 'admin';
  return {
    _id: doc._id,
    name: doc.name,
    email: doc.email,
    role: doc.role,
    accountType: resolvedType,
    department: doc.department,
    phone: doc.phone,
    createdAt: doc.createdAt,
  };
}

// POST /api/auth/login
async function login(req, res, next) {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const requestedType = role ? String(role).toLowerCase().trim() : null;

    if (requestedType === 'student') {
      const student = await Student.findOne({ email: normalizedEmail }).select('+password');
      if (!student || !student.password || !(await student.comparePassword(password))) {
        return res.status(401).json({ message: 'Invalid student email or password.' });
      }
      const user = sanitizeUser(student, 'student');
      const token = signToken(student._id, 'student');
      return res.json({ token, user, admin: user });
    }

    const admin = await Admin.findOne({ email: normalizedEmail }).select('+password');
    if (!admin || !(await admin.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const actualType = admin.accountType || 'admin';
    if (requestedType && requestedType !== actualType) {
      return res.status(401).json({
        message: `This account is registered as a ${actualType}. Please select the ${actualType} login tab.`,
      });
    }

    const user = sanitizeUser(admin, actualType);
    const token = signToken(admin._id, actualType);
    res.json({ token, user, admin: user });
  } catch (err) {
    next(err);
  }
}

// POST /api/auth/register (Student self-registration)
async function registerStudent(req, res, next) {
  try {
    const {
      name,
      rollNumber,
      email,
      phone,
      className,
      division,
      academicYear,
      dateOfBirth,
      password,
    } = req.body;

    if (!name || !rollNumber || !email || !phone || !className || !division || !academicYear || !dateOfBirth || !password) {
      return res.status(400).json({ message: 'All student registration fields are required.' });
    }

    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const normalizedRoll = String(rollNumber).toUpperCase().trim();

    const existing = await Student.findOne({
      $or: [{ email: normalizedEmail }, { rollNumber: normalizedRoll }],
    }).select('+password');

    let student;
    if (existing) {
      if (existing.password) {
        return res.status(409).json({
          message: 'A student account with this email or roll number already exists. Please sign in.',
        });
      }
      // Activate pre-enrolled student record created by Admin/Teacher
      if (existing.email !== normalizedEmail || existing.rollNumber !== normalizedRoll) {
        return res.status(409).json({
          message: 'Email or roll number belongs to another enrolled student record.',
        });
      }
      existing.name = String(name).trim();
      existing.phone = String(phone).trim();
      existing.className = String(className).trim();
      existing.division = String(division).toUpperCase().trim();
      existing.academicYear = String(academicYear).trim();
      existing.dateOfBirth = dateOfBirth;
      existing.password = password;
      student = await existing.save();
    } else {
      student = await Student.create({
        name: String(name).trim(),
        rollNumber: normalizedRoll,
        email: normalizedEmail,
        phone: String(phone).trim(),
        className: String(className).trim(),
        division: String(division).toUpperCase().trim(),
        academicYear: String(academicYear).trim(),
        dateOfBirth,
        password,
      });
    }

    const user = sanitizeUser(student, 'student');
    const token = signToken(student._id, 'student');
    res.status(201).json({
      message: 'Student account created successfully.',
      token,
      user,
      admin: user,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/auth/me
async function getMe(req, res) {
  const user = sanitizeUser(req.user, req.accountType);
  res.json({ user, admin: user });
}

// PUT /api/auth/profile
async function updateProfile(req, res, next) {
  try {
    const { name, email, department, phone } = req.body;
    if (!name || !email) {
      return res.status(400).json({ message: 'Name and email are required.' });
    }

    if (req.accountType === 'student') {
      const student = await Student.findById(req.user._id);
      student.name = name.trim();
      student.email = email.toLowerCase().trim();
      if (phone !== undefined) student.phone = phone.trim();
      await student.save();
      const user = sanitizeUser(student, 'student');
      return res.json({ message: 'Profile updated successfully', user, admin: user });
    }

    const admin = await Admin.findById(req.admin._id);
    admin.name = name.trim();
    admin.email = email.toLowerCase().trim();
    if (department !== undefined) admin.department = department.trim();
    if (phone !== undefined) admin.phone = phone.trim();

    await admin.save();
    const user = sanitizeUser(admin, admin.accountType || 'admin');
    res.json({
      message: 'Profile updated successfully',
      user,
      admin: user,
    });
  } catch (err) {
    next(err);
  }
}

// PUT /api/auth/password
async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current password and new password are required.' });
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters.' });
    }

    const Model = req.accountType === 'student' ? Student : Admin;
    const account = await Model.findById(req.user._id).select('+password');
    const isMatch = await account.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }

    account.password = newPassword;
    await account.save();
    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    next(err);
  }
}

module.exports = { login, registerStudent, getMe, updateProfile, changePassword };
