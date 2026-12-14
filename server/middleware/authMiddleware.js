const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Student = require('../models/Student');

/**
 * Protects authenticated routes by validating the JWT Bearer token
 * for Admin, Teacher, or Student accounts.
 */
async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Not authorized. Missing authentication token.' });
    }

    const token = authHeader.split(' ')[1];
    const secret = process.env.JWT_SECRET || 'eduresult_super_secret_academic_jwt_key_2025';
    const decoded = jwt.verify(token, secret);

    if (decoded.accountType === 'student') {
      const student = await Student.findById(decoded.id);
      if (!student) {
        return res.status(401).json({ message: 'Not authorized. Student account no longer exists.' });
      }
      req.user = student;
      req.student = student;
      req.accountType = 'student';
      return next();
    }

    const admin = await Admin.findById(decoded.id);
    if (!admin) {
      return res.status(401).json({ message: 'Not authorized. Account no longer exists.' });
    }

    req.admin = admin;
    req.user = admin;
    req.accountType = admin.accountType || 'admin';
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized. Invalid or expired token.' });
  }
}

/**
 * Restricts route access to specific account types ('admin', 'teacher', 'student').
 */
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.accountType)) {
      return res.status(403).json({ message: 'Access denied for your account role.' });
    }
    next();
  };
}

module.exports = { protect, authorize };
