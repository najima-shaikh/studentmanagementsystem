const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

const { getGradeForPercentage, calculateResultMetrics } = require('../utils/gradeCalculator');
const Subject = require('../models/Subject');
const Student = require('../models/Student');
const { app } = require('../server');

let server;
let baseUrl;

async function request(path, method = 'GET') {
  const res = await fetch(`${baseUrl}${path}`, { method });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

describe('Student Result Management Portal Backend Tests', () => {
  before(async () => {
    await new Promise((resolve) => {
      server = http.createServer(app);
      server.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}/api`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  describe('Grading & Result Calculation Engine', () => {
    it('maps percentage ranges to exact letter grades', () => {
      assert.equal(getGradeForPercentage(95, true), 'A+');
      assert.equal(getGradeForPercentage(90, true), 'A+');
      assert.equal(getGradeForPercentage(85, true), 'A');
      assert.equal(getGradeForPercentage(74, true), 'B+');
      assert.equal(getGradeForPercentage(65, true), 'B');
      assert.equal(getGradeForPercentage(54, true), 'C');
      assert.equal(getGradeForPercentage(38, true), 'D');
      assert.equal(getGradeForPercentage(34.9, true), 'F');
      assert.equal(getGradeForPercentage(88, false), 'F');
    });

    it('marks student as Fail if any single subject is below passingMarks', () => {
      const subject1 = { _id: 's1', name: 'Math', code: 'M1', maxMarks: 100, passingMarks: 35 };
      const subject2 = { _id: 's2', name: 'Physics', code: 'P1', maxMarks: 100, passingMarks: 35 };
      const map = new Map([
        ['s1', subject1],
        ['s2', subject2],
      ]);

      const result = calculateResultMetrics(
        [
          { subject: 's1', marksObtained: 95 },
          { subject: 's2', marksObtained: 28 },
        ],
        map
      );

      assert.equal(result.totalObtained, 123);
      assert.equal(result.totalMax, 200);
      assert.equal(result.percentage, 61.5);
      assert.equal(result.status, 'Fail');
      assert.equal(result.overallGrade, 'F');
      assert.equal(result.marks[0].grade, 'A+');
      assert.equal(result.marks[0].isPassed, true);
      assert.equal(result.marks[1].grade, 'F');
      assert.equal(result.marks[1].isPassed, false);
    });

    it('computes Pass and A+ when all subjects meet thresholds and avg >= 90', () => {
      const subject1 = { _id: 's1', name: 'Math', code: 'M1', maxMarks: 100, passingMarks: 35 };
      const subject2 = { _id: 's2', name: 'CS', code: 'C1', maxMarks: 100, passingMarks: 35 };
      const map = new Map([
        ['s1', subject1],
        ['s2', subject2],
      ]);

      const result = calculateResultMetrics(
        [
          { subject: 's1', marksObtained: 94 },
          { subject: 's2', marksObtained: 90 },
        ],
        map
      );

      assert.equal(result.totalObtained, 184);
      assert.equal(result.percentage, 92);
      assert.equal(result.status, 'Pass');
      assert.equal(result.overallGrade, 'A+');
    });

    it('rejects marks exceeding maximum marks', () => {
      const subject1 = { _id: 's1', name: 'Math', code: 'M1', maxMarks: 100, passingMarks: 35 };
      const map = new Map([['s1', subject1]]);

      assert.throws(() => {
        calculateResultMetrics([{ subject: 's1', marksObtained: 105 }], map);
      }, /Invalid marks/);
    });
  });

  describe('Mongoose Schema Validations', () => {
    it('rejects Subject when passingMarks exceeds maxMarks', () => {
      const doc = new Subject({
        name: 'Bad Subject',
        code: 'BAD1',
        maxMarks: 50,
        passingMarks: 60,
      });
      const err = doc.validateSync();
      assert.ok(err?.errors?.passingMarks);
    });

    it('rejects Student with invalid email format', () => {
      const doc = new Student({
        name: 'Jane Doe',
        rollNumber: 'R101',
        email: 'invalid-email',
        phone: '9876543210',
        className: 'Class 12',
        division: 'A',
        academicYear: '2025-2026',
        dateOfBirth: new Date('2007-01-01'),
      });
      const err = doc.validateSync();
      assert.ok(err?.errors?.email);
    });
  });

  describe('Express HTTP Security & Health Endpoints', () => {
    it('returns 200 OK on /api/health', async () => {
      const res = await request('/health');
      assert.equal(res.status, 200);
      assert.equal(res.data.status, 'ok');
    });

    it('blocks unauthorized access across all protected admin endpoints', async () => {
      const protectedPaths = [
        '/students',
        '/subjects',
        '/examinations',
        '/results',
        '/results/search',
        '/analytics/dashboard',
        '/analytics/performance',
        '/auth/me',
      ];
      for (const path of protectedPaths) {
        const res = await request(path);
        assert.equal(res.status, 401, `Expected 401 for ${path}`);
      }
    });

    it('returns 404 for unknown routes', async () => {
      const res = await request('/nonexistent-endpoint');
      assert.equal(res.status, 404);
    });
  });
});
