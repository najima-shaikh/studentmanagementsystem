/**
 * Grading scale:
 * - 90-100%: A+
 * - 80-89%:  A
 * - 70-79%:  B+
 * - 60-69%:  B
 * - 50-59%:  C
 * - 35-49%:  D
 * - Below 35%: F
 *
 * A student fails if they score below passingMarks in any subject.
 */
function getGradeForPercentage(percentage, isPassed = true) {
  if (!isPassed) return 'F';
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B+';
  if (percentage >= 60) return 'B';
  if (percentage >= 50) return 'C';
  if (percentage >= 35) return 'D';
  return 'F';
}

/**
 * Computes subject-wise grades, pass/fail flags, total obtained, total max,
 * overall percentage, overall grade, and final Pass/Fail status.
 */
function calculateResultMetrics(rawEntries, subjectDocsMap) {
  let totalObtained = 0;
  let totalMax = 0;
  let allSubjectsPassed = true;

  const evaluatedMarks = rawEntries.map((entry) => {
    const subjectDoc = subjectDocsMap.get(String(entry.subject));
    if (!subjectDoc) {
      const err = new Error(`Subject not found: ${entry.subject}`);
      err.statusCode = 400;
      throw err;
    }

    const obtained = Number(entry.marksObtained);
    if (Number.isNaN(obtained) || obtained < 0 || obtained > subjectDoc.maxMarks) {
      const err = new Error(
        `Invalid marks (${entry.marksObtained}) for ${subjectDoc.name}. Allowed range: 0 to ${subjectDoc.maxMarks}.`
      );
      err.statusCode = 400;
      throw err;
    }

    const subjPercentage = subjectDoc.maxMarks > 0 ? (obtained / subjectDoc.maxMarks) * 100 : 0;
    const isPassed = obtained >= subjectDoc.passingMarks;
    if (!isPassed) {
      allSubjectsPassed = false;
    }

    totalObtained += obtained;
    totalMax += subjectDoc.maxMarks;

    return {
      subject: subjectDoc._id,
      subjectName: subjectDoc.name,
      subjectCode: subjectDoc.code,
      maxMarks: subjectDoc.maxMarks,
      passingMarks: subjectDoc.passingMarks,
      marksObtained: obtained,
      grade: getGradeForPercentage(subjPercentage, isPassed),
      isPassed,
    };
  });

  const percentage = totalMax > 0 ? Number(((totalObtained / totalMax) * 100).toFixed(2)) : 0;
  const overallPassed = allSubjectsPassed && percentage >= 35;
  const overallGrade = getGradeForPercentage(percentage, overallPassed);

  return {
    marks: evaluatedMarks,
    totalObtained: Number(totalObtained.toFixed(2)),
    totalMax,
    percentage,
    overallGrade,
    status: overallPassed ? 'Pass' : 'Fail',
  };
}

module.exports = { getGradeForPercentage, calculateResultMetrics };
