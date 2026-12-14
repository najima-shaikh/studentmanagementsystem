require('dotenv').config();
const { connectDB, disconnectDB } = require('./config/db');
const Admin = require('./models/Admin');
const Student = require('./models/Student');
const Subject = require('./models/Subject');
const Examination = require('./models/Examination');
const Result = require('./models/Result');
const { calculateResultMetrics } = require('./utils/gradeCalculator');

async function seedSampleData({ reset = false } = {}) {
  if (reset) {
    await Promise.all([
      Result.deleteMany({}),
      Student.deleteMany({}),
      Subject.deleteMany({}),
      Examination.deleteMany({}),
      Admin.deleteMany({}),
    ]);
  } else {
    const existingAdmins = await Admin.countDocuments();
    if (existingAdmins > 0) {
      return { skipped: true };
    }
  }

  // 1. Admin & Teacher Accounts
  const admin = await Admin.create({
    name: 'Dr. Priya Deshmukh',
    email: 'admin@eduresult.edu',
    password: 'Admin@123',
    role: 'Controller of Examinations',
    accountType: 'admin',
    department: 'Academic Evaluation Cell',
    phone: '+91 98201 44550',
  });

  await Admin.create({
    name: 'Prof. Rajesh Kulkarni',
    email: 'teacher@eduresult.edu',
    password: 'Teacher@123',
    role: 'Subject Faculty',
    accountType: 'teacher',
    department: 'Computer Science',
    phone: '+91 98201 44551',
  });

  // 2. Subjects
  const subjects = await Subject.insertMany([
    { name: 'Data Structures & Algorithms', code: 'CS101', maxMarks: 100, passingMarks: 35 },
    { name: 'Database Management Systems', code: 'CS102', maxMarks: 100, passingMarks: 35 },
    { name: 'Operating Systems', code: 'CS103', maxMarks: 100, passingMarks: 35 },
    { name: 'Computer Networks', code: 'CS104', maxMarks: 100, passingMarks: 35 },
    { name: 'Software Engineering', code: 'CS105', maxMarks: 100, passingMarks: 35 },
    { name: 'Applied Mathematics', code: 'MA106', maxMarks: 100, passingMarks: 40 },
  ]);

  const subjectMap = new Map(subjects.map((s) => [String(s._id), s]));

  // 3. Examinations
  const exams = await Examination.insertMany([
    {
      name: 'End Semester Examination - Fall 2025',
      examType: 'Semester',
      academicYear: '2025-2026',
      startDate: new Date('2025-11-10'),
      endDate: new Date('2025-11-24'),
      status: 'Published',
      description: 'Main university semester examination for undergraduate CS & BCA batches',
    },
    {
      name: 'Mid-Term Assessment - Spring 2026',
      examType: 'Mid-Term',
      academicYear: '2025-2026',
      startDate: new Date('2026-02-15'),
      endDate: new Date('2026-02-22'),
      status: 'Completed',
      description: 'Internal continuous evaluation test',
    },
  ]);

  // 4. Students (12 realistic academic profiles)
  const students = await Student.insertMany([
    {
      name: 'Aarav Sharma',
      rollNumber: 'CS2025-001',
      email: 'aarav.sharma@student.edu',
      phone: '9876501001',
      className: 'B.Sc. CS - Year 1',
      division: 'A',
      academicYear: '2025-2026',
      dateOfBirth: new Date('2006-04-12'),
      createdBy: admin._id,
    },
    {
      name: 'Ananya Verma',
      rollNumber: 'CS2025-002',
      email: 'ananya.verma@student.edu',
      phone: '9876501002',
      className: 'B.Sc. CS - Year 1',
      division: 'A',
      academicYear: '2025-2026',
      dateOfBirth: new Date('2006-07-19'),
      createdBy: admin._id,
    },
    {
      name: 'Rohan Kulkarni',
      rollNumber: 'CS2025-003',
      email: 'rohan.kulkarni@student.edu',
      phone: '9876501003',
      className: 'B.Sc. CS - Year 1',
      division: 'B',
      academicYear: '2025-2026',
      dateOfBirth: new Date('2006-01-25'),
      createdBy: admin._id,
    },
    {
      name: 'Meera Nair',
      rollNumber: 'CS2025-004',
      email: 'meera.nair@student.edu',
      phone: '9876501004',
      className: 'B.Sc. CS - Year 1',
      division: 'B',
      academicYear: '2025-2026',
      dateOfBirth: new Date('2006-09-08'),
      createdBy: admin._id,
    },
    {
      name: 'Kabir Malhotra',
      rollNumber: 'CS2025-005',
      email: 'kabir.malhotra@student.edu',
      phone: '9876501005',
      className: 'B.Sc. CS - Year 2',
      division: 'A',
      academicYear: '2025-2026',
      dateOfBirth: new Date('2005-03-14'),
      createdBy: admin._id,
    },
    {
      name: 'Sneha Iyer',
      rollNumber: 'CS2025-006',
      email: 'sneha.iyer@student.edu',
      phone: '9876501006',
      className: 'B.Sc. CS - Year 2',
      division: 'A',
      academicYear: '2025-2026',
      dateOfBirth: new Date('2005-11-30'),
      createdBy: admin._id,
    },
    {
      name: 'Vikram Patel',
      rollNumber: 'CS2025-007',
      email: 'vikram.patel@student.edu',
      phone: '9876501007',
      className: 'B.Sc. CS - Year 2',
      division: 'B',
      academicYear: '2025-2026',
      dateOfBirth: new Date('2005-06-21'),
      createdBy: admin._id,
    },
    {
      name: 'Ishita Bose',
      rollNumber: 'BCA2025-008',
      email: 'ishita.bose@student.edu',
      phone: '9876501008',
      className: 'BCA - Semester 1',
      division: 'A',
      academicYear: '2025-2026',
      dateOfBirth: new Date('2006-02-17'),
      createdBy: admin._id,
    },
    {
      name: 'Arjun Reddy',
      rollNumber: 'BCA2025-009',
      email: 'arjun.reddy@student.edu',
      phone: '9876501009',
      className: 'BCA - Semester 1',
      division: 'A',
      academicYear: '2025-2026',
      dateOfBirth: new Date('2006-08-03'),
      createdBy: admin._id,
    },
    {
      name: 'Diya Chatterjee',
      rollNumber: 'BCA2025-010',
      email: 'diya.chatterjee@student.edu',
      phone: '9876501010',
      className: 'BCA - Semester 1',
      division: 'B',
      academicYear: '2025-2026',
      dateOfBirth: new Date('2006-12-11'),
      createdBy: admin._id,
    },
    {
      name: 'Siddharth Joshi',
      rollNumber: 'BCA2025-011',
      email: 'siddharth.joshi@student.edu',
      phone: '9876501011',
      className: 'BCA - Semester 2',
      division: 'A',
      academicYear: '2025-2026',
      dateOfBirth: new Date('2005-10-05'),
      createdBy: admin._id,
    },
    {
      name: 'Neha Deshpande',
      rollNumber: 'BCA2025-012',
      email: 'neha.deshpande@student.edu',
      phone: '9876501012',
      className: 'BCA - Semester 2',
      division: 'A',
      academicYear: '2025-2026',
      dateOfBirth: new Date('2005-05-28'),
      createdBy: admin._id,
    },
  ]);

  // 5. Sample Marks (covering A+ toppers, average grades, and realistic Fail cases)
  const scoreMatrix = [
    { studentIdx: 0, examIdx: 0, scores: [94, 91, 89, 92, 95, 90], remarks: 'First Rank Distinction' },
    { studentIdx: 1, examIdx: 0, scores: [88, 85, 84, 82, 86, 81], remarks: 'First Class with Distinction' },
    { studentIdx: 2, examIdx: 0, scores: [72, 68, 75, 70, 74, 66], remarks: 'Consistent performance' },
    { studentIdx: 3, examIdx: 0, scores: [65, 58, 62, 60, 67, 29], remarks: 'Re-appear in Applied Mathematics' },
    { studentIdx: 4, examIdx: 0, scores: [91, 89, 93, 88, 90, 87], remarks: 'Merit Scholar' },
    { studentIdx: 5, examIdx: 0, scores: [79, 82, 76, 80, 78, 75], remarks: 'Very Good' },
    { studentIdx: 6, examIdx: 0, scores: [44, 48, 39, 41, 45, 42], remarks: 'Cleared all papers' },
    { studentIdx: 7, examIdx: 0, scores: [86, 88, 83, 85, 89, 84], remarks: 'Distinction' },
    { studentIdx: 8, examIdx: 0, scores: [31, 40, 28, 36, 42, 34], remarks: 'Failed in multiple subjects' },
    { studentIdx: 9, examIdx: 0, scores: [74, 71, 69, 73, 76, 70], remarks: 'Good progress' },
    { studentIdx: 10, examIdx: 0, scores: [82, 79, 84, 81, 85, 78], remarks: 'Distinction' },
    { studentIdx: 11, examIdx: 0, scores: [96, 94, 92, 95, 93, 91], remarks: 'Institute Topper' },
    // Additional Mid-Term results
    { studentIdx: 0, examIdx: 1, scores: [92, 90, 88, 91, 93, 89], remarks: 'Mid-Term Topper' },
    { studentIdx: 4, examIdx: 1, scores: [87, 84, 89, 85, 88, 82], remarks: 'Strong internal score' },
  ];

  const resultDocs = scoreMatrix.map((row) => {
    const rawMarks = subjects.map((subj, idx) => ({
      subject: subj._id,
      marksObtained: row.scores[idx],
    }));
    const calculated = calculateResultMetrics(rawMarks, subjectMap);

    return {
      student: students[row.studentIdx]._id,
      examination: exams[row.examIdx]._id,
      ...calculated,
      remarks: row.remarks,
      enteredBy: admin._id,
    };
  });

  await Result.insertMany(resultDocs);

  return {
    skipped: false,
    adminEmail: admin.email,
    counts: {
      students: students.length,
      subjects: subjects.length,
      examinations: exams.length,
      results: resultDocs.length,
    },
  };
}

// Allow direct execution via `npm run seed`
if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      const outcome = await seedSampleData({ reset: true });
      console.log('Seed completed successfully:', outcome);
      await disconnectDB();
      process.exit(0);
    } catch (err) {
      console.error('Seed failed:', err);
      process.exit(1);
    }
  })();
}

module.exports = { seedSampleData };
