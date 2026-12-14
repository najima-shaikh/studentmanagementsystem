import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Printer, RotateCcw, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';
import { GradeBadge, StatusBadge } from '../components/GradeBadge';
import { CLASS_OPTIONS, DIVISION_OPTIONS } from '../assets/gradeUtils';
import { examService, getErrorMessage, resultService } from '../services/portalService';

export default function ResultSearchPage() {
  const [exams, setExams] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);

  const [rollNumber, setRollNumber] = useState('');
  const [studentName, setStudentName] = useState('');
  const [className, setClassName] = useState('');
  const [division, setDivision] = useState('');
  const [examination, setExamination] = useState('');

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [exRes, resRes] = await Promise.all([
          examService.getAll(),
          resultService.search({}),
        ]);
        if (!active) return;
        setExams(exRes.data?.examinations || []);
        setResults(resRes.data?.results || []);
      } catch (err) {
        toast.error(getErrorMessage(err, 'Failed to load result search'));
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, []);

  const executeSearch = async (params) => {
    setSearching(true);
    try {
      const res = await resultService.search(params);
      setResults(res.data?.results || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Search failed'));
    } finally {
      setSearching(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    executeSearch({
      rollNumber: rollNumber.trim(),
      name: studentName.trim(),
      className,
      division,
      examination,
    });
  };

  const handleReset = () => {
    setRollNumber('');
    setStudentName('');
    setClassName('');
    setDivision('');
    setExamination('');
    executeSearch({});
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Result Search & Verification</h2>
          <p>
            Search by student roll number or name, and filter by class, division, or examination
          </p>
        </div>
      </div>

      {/* Search & Filter Panel */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <h3>
            <Search size={18} color="#2563eb" />
            Search Criteria
          </h3>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="form-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="search-roll">
                  Roll Number
                </label>
                <input
                  id="search-roll"
                  type="text"
                  className="form-control"
                  placeholder="e.g., CS2025-001"
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="search-name">
                  Student Name
                </label>
                <input
                  id="search-name"
                  type="text"
                  className="form-control"
                  placeholder="e.g., Aarav"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="search-class">
                  Class
                </label>
                <select
                  id="search-class"
                  className="form-control"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                >
                  <option value="">All Classes</option>
                  {CLASS_OPTIONS.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="search-div">
                  Division
                </label>
                <select
                  id="search-div"
                  className="form-control"
                  value={division}
                  onChange={(e) => setDivision(e.target.value)}
                >
                  <option value="">All Divisions</option>
                  {DIVISION_OPTIONS.map((div) => (
                    <option key={div} value={div}>
                      Division {div}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="search-exam">
                  Examination
                </label>
                <select
                  id="search-exam"
                  className="form-control"
                  value={examination}
                  onChange={(e) => setExamination(e.target.value)}
                >
                  <option value="">All Examinations</option>
                  {exams.map((ex) => (
                    <option key={ex._id} value={ex._id}>
                      {ex.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-actions" style={{ marginTop: 18 }}>
              <button type="button" className="btn btn-outline" onClick={handleReset}>
                <RotateCcw size={15} />
                Reset Filters
              </button>
              <button type="submit" className="btn btn-primary" disabled={searching}>
                <Search size={16} />
                {searching ? 'Searching...' : 'Search Results'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Results Display */}
      {loading || searching ? (
        <LoadingSpinner text="Searching examination results..." />
      ) : results.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <Search size={40} />
            <h4>No matching results found</h4>
            <p>Try broadening your roll number, student name, or class filters.</p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {results.map((res) => (
            <div key={res._id} className="card">
              <div className="card-header" style={{ background: '#eff6ff' }}>
                <div>
                  <h3 style={{ marginBottom: 4 }}>
                    {res.student?.name} ({res.student?.rollNumber})
                  </h3>
                  <span style={{ fontSize: '0.82rem', color: '#475569' }}>
                    {res.student?.className} &bull; Division {res.student?.division} &bull;{' '}
                    <strong>{res.examination?.name}</strong> ({res.examination?.academicYear})
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <GradeBadge grade={res.overallGrade} />
                  <StatusBadge status={res.status} />
                  <Link to={`/marksheet/${res._id}`} className="btn btn-primary btn-sm">
                    <Printer size={15} />
                    Marksheet
                  </Link>
                </div>
              </div>

              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Code</th>
                      <th>Subject</th>
                      <th>Max Marks</th>
                      <th>Passing Marks</th>
                      <th>Marks Obtained</th>
                      <th>Grade</th>
                      <th>Subject Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {res.marks.map((m, i) => (
                      <tr key={m.subject?._id || i}>
                        <td>
                          <span className="badge badge-navy">{m.subjectCode}</span>
                        </td>
                        <td style={{ fontWeight: 600 }}>{m.subjectName}</td>
                        <td>{m.maxMarks}</td>
                        <td>{m.passingMarks}</td>
                        <td>
                          <strong>{m.marksObtained}</strong>
                        </td>
                        <td>
                          <GradeBadge grade={m.grade} />
                        </td>
                        <td>
                          <StatusBadge status={m.isPassed ? 'Pass' : 'Fail'} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div
                style={{
                  padding: '14px 22px',
                  background: '#f8fafc',
                  borderTop: '1px solid #e2e8f0',
                  display: 'flex',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 12,
                  fontSize: '0.9rem',
                }}
              >
                <div>
                  Total Marks:{' '}
                  <strong>
                    {res.totalObtained} / {res.totalMax}
                  </strong>
                </div>
                <div>
                  Percentage: <strong>{res.percentage}%</strong>
                </div>
                <div>
                  Overall Grade: <strong>{res.overallGrade}</strong>
                </div>
                <div>
                  Final Status:{' '}
                  <strong style={{ color: res.status === 'Pass' ? '#15803d' : '#b91c1c' }}>
                    {res.status}
                  </strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
