const Student = require('../models/Student');
const Subject = require('../models/Subject');
const Examination = require('../models/Examination');
const Result = require('../models/Result');

/**
 * Shared aggregation helper computing average marks and percentage per subject.
 */
function computeSubjectAverages(results) {
  const subjectStats = new Map();

  for (const result of results) {
    for (const item of result.marks) {
      const key = item.subjectCode || String(item.subject);
      if (!subjectStats.has(key)) {
        subjectStats.set(key, {
          subjectCode: item.subjectCode,
          subjectName: item.subjectName,
          totalObtained: 0,
          totalMax: 0,
          entries: 0,
        });
      }
      const stat = subjectStats.get(key);
      stat.totalObtained += item.marksObtained;
      stat.totalMax += item.maxMarks;
      stat.entries += 1;
    }
  }

  return Array.from(subjectStats.values()).map((stat) => ({
    subjectCode: stat.subjectCode,
    subjectName: stat.subjectName,
    averageMarks: stat.entries > 0 ? Number((stat.totalObtained / stat.entries).toFixed(2)) : 0,
    averagePercentage:
      stat.totalMax > 0 ? Number(((stat.totalObtained / stat.totalMax) * 100).toFixed(2)) : 0,
  }));
}

// GET /api/analytics/dashboard
async function getDashboardStats(req, res, next) {
  try {
    const [totalStudents, totalSubjects, totalExaminations, allResults, recentStudents, recentResults] =
      await Promise.all([
        Student.countDocuments(),
        Subject.countDocuments(),
        Examination.countDocuments(),
        Result.find().lean(),
        Student.find().sort({ createdAt: -1 }).limit(5).lean(),
        Result.find()
          .populate('student', 'name rollNumber className division')
          .populate('examination', 'name academicYear')
          .sort({ createdAt: -1 })
          .limit(5)
          .lean(),
      ]);

    const passedStudents = allResults.filter((r) => r.status === 'Pass').length;
    const failedStudents = allResults.filter((r) => r.status === 'Fail').length;
    const avgPct =
      allResults.length > 0
        ? Number(
            (allResults.reduce((sum, r) => sum + (r.percentage || 0), 0) / allResults.length).toFixed(2)
          )
        : 0;

    res.json({
      summary: {
        totalStudents,
        totalSubjects,
        totalExaminations,
        passedStudents,
        failedStudents,
        averagePercentage: avgPct,
      },
      subjectAverages: computeSubjectAverages(allResults),
      recentStudents,
      recentResults,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/analytics/performance
async function getPerformanceAnalytics(req, res, next) {
  try {
    const { examination } = req.query;
    const query = examination ? { examination } : {};

    const results = await Result.find(query)
      .populate('student', 'name rollNumber className division')
      .populate('examination', 'name academicYear')
      .lean();

    const subjectAverages = computeSubjectAverages(results);

    // Class-wise performance
    const classMap = new Map();
    for (const r of results) {
      const cls = r.student?.className || 'Unassigned';
      if (!classMap.has(cls)) {
        classMap.set(cls, { className: cls, totalPct: 0, count: 0, passed: 0 });
      }
      const entry = classMap.get(cls);
      entry.totalPct += r.percentage || 0;
      entry.count += 1;
      if (r.status === 'Pass') entry.passed += 1;
    }

    const classPerformance = Array.from(classMap.values()).map((c) => ({
      className: c.className,
      averagePercentage: c.count > 0 ? Number((c.totalPct / c.count).toFixed(2)) : 0,
      passRate: c.count > 0 ? Number(((c.passed / c.count) * 100).toFixed(2)) : 0,
      studentCount: c.count,
    }));

    // Pass vs Fail breakdown
    const total = results.length;
    const passCount = results.filter((r) => r.status === 'Pass').length;
    const failCount = total - passCount;
    const passVsFail = [
      {
        name: 'Pass',
        value: passCount,
        percentage: total > 0 ? Number(((passCount / total) * 100).toFixed(1)) : 0,
      },
      {
        name: 'Fail',
        value: failCount,
        percentage: total > 0 ? Number(((failCount / total) * 100).toFixed(1)) : 0,
      },
    ];

    // Top 10 students ordered by percentage desc
    const topStudents = [...results]
      .sort((a, b) => b.percentage - a.percentage)
      .slice(0, 10)
      .map((r) => ({
        resultId: r._id,
        name: r.student?.name || 'Unknown',
        rollNumber: r.student?.rollNumber || '—',
        className: r.student?.className || '—',
        percentage: r.percentage,
        overallGrade: r.overallGrade,
        status: r.status,
      }));

    // Overall student performance grade distribution
    const gradeBuckets = ['A+', 'A', 'B+', 'B', 'C', 'D', 'F'];
    const gradeCounts = Object.fromEntries(gradeBuckets.map((g) => [g, 0]));
    for (const r of results) {
      if (gradeCounts[r.overallGrade] !== undefined) {
        gradeCounts[r.overallGrade] += 1;
      }
    }
    const overallPerformance = gradeBuckets.map((grade) => ({
      grade,
      count: gradeCounts[grade],
    }));

    res.json({
      subjectAverages,
      classPerformance,
      passVsFail,
      topStudents,
      overallPerformance,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getDashboardStats, getPerformanceAnalytics };
