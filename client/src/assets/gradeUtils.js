/**
 * Client-side preview calculation helpers mirroring backend grading rules:
 * 90-100%: A+
 * 80-89%:  A
 * 70-79%:  B+
 * 60-69%:  B
 * 50-59%:  C
 * 35-49%:  D
 * < 35%:   F
 * A student fails if they score below passingMarks in any subject.
 */
export function calculateGradeFromPercentage(percentage, isPassed = true) {
  if (!isPassed) return 'F';
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B+';
  if (percentage >= 60) return 'B';
  if (percentage >= 50) return 'C';
  if (percentage >= 35) return 'D';
  return 'F';
}

export function computeLiveResultPreview(subjectEntries) {
  if (!subjectEntries || subjectEntries.length === 0) {
    return {
      totalObtained: 0,
      totalMax: 0,
      percentage: 0,
      overallGrade: 'F',
      status: 'Fail',
      rows: [],
    };
  }

  let totalObtained = 0;
  let totalMax = 0;
  let allSubjectsPassed = true;

  const rows = subjectEntries.map((entry) => {
    const obtained = Number(entry.marksObtained) || 0;
    const max = Number(entry.maxMarks) || 100;
    const passing = Number(entry.passingMarks) || 35;
    const subjPct = max > 0 ? (obtained / max) * 100 : 0;
    const isPassed = obtained >= passing;
    if (!isPassed) allSubjectsPassed = false;

    totalObtained += obtained;
    totalMax += max;

    return {
      ...entry,
      percentage: Number(subjPct.toFixed(2)),
      isPassed,
      grade: calculateGradeFromPercentage(subjPct, isPassed),
    };
  });

  const percentage = totalMax > 0 ? Number(((totalObtained / totalMax) * 100).toFixed(2)) : 0;
  const passed = allSubjectsPassed && percentage >= 35;
  const overallGrade = calculateGradeFromPercentage(percentage, passed);

  return {
    totalObtained,
    totalMax,
    percentage,
    overallGrade,
    status: passed ? 'Pass' : 'Fail',
    rows,
  };
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export const CLASS_OPTIONS = [
  'B.Sc. CS - Year 1',
  'B.Sc. CS - Year 2',
  'B.Sc. CS - Year 3',
  'BCA - Semester 1',
  'BCA - Semester 2',
  'BCA - Semester 3',
  'B.Tech - Year 1',
  'B.Tech - Year 2',
  'Class 10',
  'Class 12',
];

export const DIVISION_OPTIONS = ['A', 'B', 'C', 'D'];
