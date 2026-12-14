const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

function signToken(id) {
  const secret = process.env.JWT_SECRET || 'eduresult_super_secret_academic_jwt_key_2025';
  return jwt.sign({ id }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

function sanitizeAdmin(adminDoc) {
  return {
    _id: adminDoc._id,
    name: adminDoc.name,
    email: adminDoc.email,
    role: adminDoc.role,
    department: adminDoc.department,
    phone: adminDoc.phone,
    createdAt: adminDoc.createdAt,
  };
}

// POST /api/auth/login
async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const admin = await Admin.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
    if (!admin || !(await admin.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken(admin._id);
    res.json({
      token,
      admin: sanitizeAdmin(admin),
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/auth/me
async function getMe(req, res) {
  res.json({ admin: sanitizeAdmin(req.admin) });
}

// PUT /api/auth/profile
async function updateProfile(req, res, next) {
  try {
    const { name, email, department, phone } = req.body;
    if (!name || !email) {
      return res.status(400).json({ message: 'Name and email are required.' });
    }

    const admin = await Admin.findById(req.admin._id);
    admin.name = name.trim();
    admin.email = email.toLowerCase().trim();
    if (department !== undefined) admin.department = department.trim();
    if (phone !== undefined) admin.phone = phone.trim();

    await admin.save();
    res.json({
      message: 'Profile updated successfully',
      admin: sanitizeAdmin(admin),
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

    const admin = await Admin.findById(req.admin._id).select('+password');
    const isMatch = await admin.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }

    admin.password = newPassword;
    await admin.save();
    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    next(err);
  }
}

module.exports = { login, getMe, updateProfile, changePassword };
