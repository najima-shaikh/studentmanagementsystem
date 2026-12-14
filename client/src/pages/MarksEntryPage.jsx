import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, Calculator, CheckCircle2, ClipboardCheck, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';
import { GradeBadge, StatusBadge } from '../components/GradeBadge';
import { computeLiveResultPreview } from '../assets/gradeUtils';
import {
  examService,
  getErrorMessage,
  resultService,
  studentService,
  subjectService,
} from '../services/portalService';

export default function MarksEntryPage() {
  const { resultId } = useParams();
  const isEditMode = Boolean(resultId);
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [exams, setExams] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [existingResults, setExistingResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [selectedStudent, setSelectedStudent] = useState('');
  const [selectedExam, setSelectedExam] = useState('');
  const [remarks, setRemarks] = useState('');
  // Map of subjectId -> { included: boolean, marksObtained: string }
  const [marksMap, setMarksMap] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    let active = true;
    async function loadInitialData() {
      setLoading(true);
      try {
        const [stuRes, exRes, subRes, resListRes] = await Promise.all([
          studentService.getAll(),
          examService.getAll(),
          subjectService.getAll(),
          resultService.getAll(),
        ]);
        if (!active) return;

        const loadedStudents = stuRes.data?.students || [];
        const loadedExams = exRes.data?.examinations || [];
        const loadedSubjects = subRes.data?.subjects || [];
        const loadedResults = resListRes.data?.results || [];

        setStudents(loadedStudents);
        setExams(loadedExams);
        setSubjects(loadedSubjects);
        setExistingResults(loadedResults);

        // Initialize default marks map for all subjects
        const initialMap = {};
        loadedSubjects.forEach((subj) => {
          initialMap[subj._id] = { included: true, marksObtained: '' };
        });

        if (resultId) {
          const singleRes = await resultService.getById(resultId);
          const existing = singleRes.data?.result;
          if (existing && active) {
            setSelectedStudent(existing.student?._id || existing.student);
            setSelectedExam(existing.examination?._id || existing.examination);
            setRemarks(existing.remarks || '');

            loadedSubjects.forEach((subj) => {
              initialMap[subj._id] = { included: false, marksObtained: '' };
            });
            existing.marks.forEach((m) => {
              const sid = m.subject?._id || m.subject;
              initialMap[sid] = {
                included: true,
                marksObtained: String(m.marksObtained),
              };
            });
          }
        }

        if (active) setMarksMap(initialMap);
      } catch (err) {
        toast.error(getErrorMessage(err, 'Failed to load marks entry data'));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadInitialData();
    return () => {
      active = false;
    };
  }, [resultId]);

  // Detect duplicate entry when creating a new result
  const duplicateResult = useMemo(() => {
    if (isEditMode || !selectedStudent || !selectedExam) return null;
    return existingResults.find(
      (r) =>
        (r.student?._id || r.student) === selectedStudent &&
        (r.examination?._id || r.examination) === selectedExam
    );
  }, [isEditMode, selectedStudent, selectedExam, existingResults]);

  // Build selected subjects list for live automatic calculation preview
  const activeEntries = useMemo(() => {
    return subjects
      .filter((s) => marksMap[s._id]?.included)
      .map((s) => ({
        subject: s._id,
        name: s.name,
        code: s.code,
        maxMarks: s.maxMarks,
        passingMarks: s.passingMarks,
        marksObtained: marksMap[s._id]?.marksObtained ?? '',
      }));
  }, [subjects, marksMap]);

  const livePreview = useMemo(() => computeLiveResultPreview(activeEntries), [activeEntries]);

  const handleToggleSubject = (subjectId) => {
    setMarksMap((prev) => ({
      ...prev,
      [subjectId]: {
        ...prev[subjectId],
        included: !prev[subjectId]?.included,
      },
    }));
    setFieldErrors((prev) => ({ ...prev, [subjectId]: '' }));
  };

  const handleMarkChange = (subjectId, value) => {
    setMarksMap((prev) => ({
      ...prev,
      [subjectId]: {
        ...prev[subjectId],
        included: true,
        marksObtained: value,
      },
    }));
    if (fieldErrors[subjectId]) {
      setFieldErrors((prev) => ({ ...prev, [subjectId]: '' }));
    }
  };

  const validate = () => {
    const errors = {};
    if (!selectedStudent) errors.student = 'Please select a student';
    if (!selectedExam) errors.exam = 'Please select an examination';
    if (activeEntries.length === 0) errors.subjects = 'Select at least one subject to enter marks';

    activeEntries.forEach((entry) => {
      const raw = entry.marksObtained;
      if (raw === '' || raw === null || raw === undefined) {
        errors[entry.subject] = 'Marks required';
        return;
      }
      const num = Number(raw);
      if (Number.isNaN(num) || num < 0) {
        errors[entry.subject] = 'Marks cannot be negative';
      } else if (num > entry.maxMarks) {
        errors[entry.subject] = `Cannot exceed max marks (${entry.maxMarks})`;
      }
    });

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (duplicateResult) {
      toast.error('Marks already exist for this student and examination. Click "Edit Existing Result" instead.');
      return;
    }
    if (!validate()) {
      toast.error('Please fix the highlighted marks validation errors.');
      return;
    }

    setSubmitting(true);
    const payload = {
      student: selectedStudent,
      examination: selectedExam,
      remarks: remarks.trim(),
      marks: activeEntries.map((item) => ({
        subject: item.subject,
        marksObtained: Number(item.marksObtained),
      })),
    };

    try {
      if (isEditMode) {
        await resultService.update(resultId, payload);
        toast.success('Marks updated and result recalculated!');
      } else {
        await resultService.create(payload);
        toast.success('Marks saved and result calculated automatically!');
      }
      navigate('/results');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save marks'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading students, subjects, and examinations..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>{isEditMode ? 'Edit Student Marks' : 'Examination Marks Entry'}</h2>
          <p>
            Select a student and examination, enter subject marks, and preview automated grade
            calculation
          </p>
        </div>
        <Link to="/results" className="btn btn-outline">
          View All Results
        </Link>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header">
            <h3>
              <ClipboardCheck size={18} color="#2563eb" />
              1. Student & Examination Selection
            </h3>
          </div>
          <div className="card-body">
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="marks-student">
                  Select Student <span className="required">*</span>
                </label>
                <select
                  id="marks-student"
                  className={`form-control ${fieldErrors.student ? 'error' : ''}`}
                  value={selectedStudent}
                  disabled={isEditMode}
                  onChange={(e) => {
                    setSelectedStudent(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, student: '' }));
                  }}
                >
                  <option value="">-- Choose Student --</option>
                  {students.map((stu) => (
                    <option key={stu._id} value={stu._id}>
                      {stu.rollNumber} — {stu.name} ({stu.className} {stu.division})
                    </option>
                  ))}
                </select>
                {fieldErrors.student && <span className="form-error">{fieldErrors.student}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="marks-exam">
                  Select Examination <span className="required">*</span>
                </label>
                <select
                  id="marks-exam"
                  className={`form-control ${fieldErrors.exam ? 'error' : ''}`}
                  value={selectedExam}
                  disabled={isEditMode}
                  onChange={(e) => {
                    setSelectedExam(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, exam: '' }));
                  }}
                >
                  <option value="">-- Choose Examination --</option>
                  {exams.map((ex) => (
                    <option key={ex._id} value={ex._id}>
                      {ex.name} ({ex.academicYear})
                    </option>
                  ))}
                </select>
                {fieldErrors.exam && <span className="form-error">{fieldErrors.exam}</span>}
              </div>

              <div className="form-group full">
                <label className="form-label" htmlFor="marks-remarks">
                  Examiner Remarks (Optional)
                </label>
                <input
                  id="marks-remarks"
                  type="text"
                  className="form-control"
                  placeholder="e.g., Promoted with distinction / Re-appear required in practical"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                />
              </div>
            </div>

            {duplicateResult && (
              <div
                style={{
                  marginTop: 16,
                  padding: '12px 16px',
                  borderRadius: 10,
                  background: '#fef3c7',
                  border: '1px solid #f59e0b',
                  color: '#92400e',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <AlertCircle size={18} />
                  <span>
                    Duplicate entry prevented: Marks have already been entered for this student and
                    examination.
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => navigate(`/marks-entry/${duplicateResult._id}`)}
                >
                  Edit Existing Result
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="grid-2" style={{ alignItems: 'start' }}>
          {/* Subject Marks Table */}
          <div className="card">
            <div className="card-header">
              <h3>2. Subject-Wise Marks</h3>
              <span className="badge badge-blue">{activeEntries.length} Subjects Selected</span>
            </div>
            {fieldErrors.subjects && (
              <div style={{ padding: '10px 20px', color: '#dc2626', fontSize: '0.85rem' }}>
                {fieldErrors.subjects}
              </div>
            )}
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Include</th>
                    <th>Subject</th>
                    <th>Max / Pass</th>
                    <th>Marks Obtained</th>
                    <th>Live Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {subjects.length === 0 ? (
                    <tr>
                      <td colSpan="5" style={{ textAlign: 'center', padding: 28 }}>
                        No subjects found. Please add subjects first.
                      </td>
                    </tr>
                  ) : (
                    subjects.map((subj) => {
                      const entry = marksMap[subj._id] || { included: true, marksObtained: '' };
                      const previewRow = livePreview.rows.find((r) => r.subject === subj._id);
                      const err = fieldErrors[subj._id];

                      return (
                        <tr key={subj._id} style={{ opacity: entry.included ? 1 : 0.55 }}>
                          <td>
                            <input
                              type="checkbox"
                              checked={Boolean(entry.included)}
                              onChange={() => handleToggleSubject(subj._id)}
                              aria-label={`Include ${subj.name}`}
                            />
                          </td>
                          <td>
                            <strong style={{ color: '#0b1f3b' }}>{subj.name}</strong>
                            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{subj.code}</div>
                          </td>
                          <td>
                            {subj.maxMarks} / <span style={{ color: '#64748b' }}>{subj.passingMarks}</span>
                          </td>
                          <td style={{ minWidth: 140 }}>
                            <input
                              type="number"
                              min="0"
                              max={subj.maxMarks}
                              step="0.5"
                              disabled={!entry.included}
                              className={`form-control ${err ? 'error' : ''}`}
                              style={{ padding: '7px 10px' }}
                              placeholder={`0 - ${subj.maxMarks}`}
                              value={entry.marksObtained}
                              onChange={(e) => handleMarkChange(subj._id, e.target.value)}
                            />
                            {err && <div className="form-error">{err}</div>}
                          </td>
                          <td>
                            {entry.included && entry.marksObtained !== '' ? (
                              <GradeBadge grade={previewRow?.grade} />
                            ) : (
                              '—'
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Live Automatic Result Calculation Card */}
          <div className="card">
            <div className="card-header">
              <h3>
                <Calculator size={18} color="#2563eb" />
                3. Live Automatic Calculation
              </h3>
              <StatusBadge status={livePreview.status} />
            </div>
            <div className="card-body">
              <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)', marginBottom: 16 }}>
                <div style={{ padding: 14, borderRadius: 10, background: '#eff6ff' }}>
                  <div className="stat-label">Total Obtained</div>
                  <div className="stat-value" style={{ fontSize: '1.45rem' }}>
                    {livePreview.totalObtained} / {livePreview.totalMax}
                  </div>
                </div>
                <div style={{ padding: 14, borderRadius: 10, background: '#eff6ff' }}>
                  <div className="stat-label">Percentage</div>
                  <div className="stat-value" style={{ fontSize: '1.45rem' }}>
                    {livePreview.percentage}%
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '14px 16px',
                  borderRadius: 10,
                  border: '1px solid #cbd5e1',
                  marginBottom: 18,
                }}
              >
                <div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>
                    OVERALL GRADE
                  </div>
                  <div style={{ marginTop: 4 }}>
                    <GradeBadge grade={livePreview.overallGrade} />
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>
                    RESULT STATUS
                  </div>
                  <div style={{ marginTop: 4 }}>
                    <StatusBadge status={livePreview.status} />
                  </div>
                </div>
              </div>

              <div
                style={{
                  background: '#f8fafc',
                  borderRadius: 10,
                  padding: 14,
                  fontSize: '0.8rem',
                  color: '#475569',
                  marginBottom: 20,
                }}
              >
                <strong style={{ display: 'block', color: '#0b1f3b', marginBottom: 6 }}>
                  Grading Scale Rules:
                </strong>
                <div>90–100%: A+ &bull; 80–89%: A &bull; 70–79%: B+ &bull; 60–69%: B</div>
                <div>50–59%: C &bull; 35–49%: D &bull; Below 35% or any subject failed: F (Fail)</div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', padding: '12px 16px' }}
                disabled={submitting || Boolean(duplicateResult)}
              >
                {submitting ? (
                  'Saving to MongoDB...'
                ) : (
                  <>
                    <Save size={17} />
                    {isEditMode ? 'Update Marks & Recalculate' : 'Save Marks & Publish Result'}
                  </>
                )}
              </button>

              {!duplicateResult && activeEntries.length > 0 && (
                <div
                  style={{
                    marginTop: 12,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: '0.78rem',
                    color: '#15803d',
                  }}
                >
                  <CheckCircle2 size={15} />
                  <span>Final calculations are also verified server-side before saving.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
