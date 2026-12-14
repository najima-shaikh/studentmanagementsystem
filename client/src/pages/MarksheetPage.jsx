import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Printer } from 'lucide-react';
import toast from 'react-hot-toast';
import CollegeLogo from '../assets/CollegeLogo';
import LoadingSpinner from '../components/LoadingSpinner';
import { GradeBadge, StatusBadge } from '../components/GradeBadge';
import { formatDate } from '../assets/gradeUtils';
import { getErrorMessage, resultService } from '../services/portalService';

export default function MarksheetPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [allResults, setAllResults] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadMarksheet() {
      setLoading(true);
      try {
        const listRes = await resultService.getAll();
        const list = listRes.data?.results || [];
        if (!active) return;
        setAllResults(list);

        if (id) {
          const singleRes = await resultService.getById(id);
          if (active) setResult(singleRes.data?.result || null);
        } else if (list.length > 0) {
          setResult(list[0]);
        } else {
          setResult(null);
        }
      } catch (err) {
        toast.error(getErrorMessage(err, 'Failed to load marksheet'));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadMarksheet();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <LoadingSpinner text="Generating official marksheet..." />;

  return (
    <div className="marksheet-wrapper">
      {/* Control Bar hidden when printing */}
      <div className="page-header no-print">
        <div>
          <h2>Official Printable Marksheet</h2>
          <p>Select a student result and click Print Marksheet for a clean print/PDF layout</p>
        </div>
        <div className="header-actions">
          <Link to="/results" className="btn btn-outline">
            <ArrowLeft size={16} />
            Back to Results
          </Link>
          {result && (
            <button type="button" className="btn btn-primary" onClick={() => window.print()}>
              <Printer size={17} />
              Print Marksheet
            </button>
          )}
        </div>
      </div>

      {/* Selector Bar */}
      {allResults.length > 0 && (
        <div className="card no-print" style={{ marginBottom: 20 }}>
          <div
            className="card-body"
            style={{ padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}
          >
            <label htmlFor="select-marksheet" className="form-label" style={{ margin: 0 }}>
              Switch Student Marksheet:
            </label>
            <select
              id="select-marksheet"
              className="form-control"
              style={{ maxWidth: 460 }}
              value={result?._id || ''}
              onChange={(e) => navigate(`/marksheet/${e.target.value}`)}
            >
              {allResults.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.student?.rollNumber} — {r.student?.name} ({r.examination?.name})
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {!result ? (
        <div className="card">
          <div className="empty-state">
            <Printer size={42} />
            <h4>No marksheet available</h4>
            <p>Enter examination marks first to generate an official marksheet.</p>
            <Link to="/marks-entry" className="btn btn-primary" style={{ marginTop: 12 }}>
              Go to Marks Entry
            </Link>
          </div>
        </div>
      ) : (
        <div className="marksheet-paper">
          <div className="marksheet-inner-border">
            {/* College Header & Logo Placeholder */}
            <div className="marksheet-header">
              <CollegeLogo size={70} />
              <div className="marksheet-college">
                <h1>National Institute of Technology &amp; Science</h1>
                <p>Affiliated to State Academic University &bull; NAAC Accredited &lsquo;A+&rsquo; Grade</p>
                <p>Examination &amp; Evaluation Department, Academic Campus, Sector 12</p>
                <div className="marksheet-doc-title">Statement of Marks / Academic Transcript</div>
              </div>
              <div style={{ textAlign: 'right', fontSize: '0.78rem', color: '#475569', minWidth: 110 }}>
                <div>
                  <strong>Doc ID:</strong>
                </div>
                <div>{String(result._id).slice(-8).toUpperCase()}</div>
                <div style={{ marginTop: 6 }}>
                  <strong>Issued:</strong>
                </div>
                <div>{formatDate(result.updatedAt || result.createdAt)}</div>
              </div>
            </div>

            {/* Student & Exam Metadata */}
            <div className="marksheet-meta-grid">
              <div className="marksheet-meta-row">
                <span>Student Name:</span>
                <strong>{result.student?.name}</strong>
              </div>
              <div className="marksheet-meta-row">
                <span>Roll Number:</span>
                <strong>{result.student?.rollNumber}</strong>
              </div>
              <div className="marksheet-meta-row">
                <span>Class &amp; Division:</span>
                <strong>
                  {result.student?.className} — Division {result.student?.division}
                </strong>
              </div>
              <div className="marksheet-meta-row">
                <span>Academic Year:</span>
                <strong>{result.student?.academicYear || result.examination?.academicYear}</strong>
              </div>
              <div className="marksheet-meta-row">
                <span>Examination:</span>
                <strong>{result.examination?.name}</strong>
              </div>
              <div className="marksheet-meta-row">
                <span>Date of Birth:</span>
                <strong>{formatDate(result.student?.dateOfBirth)}</strong>
              </div>
            </div>

            {/* Subject-Wise Marks Table */}
            <table className="marksheet-table">
              <thead>
                <tr>
                  <th>Sr.</th>
                  <th>Code</th>
                  <th style={{ textAlign: 'left' }}>Subject Name</th>
                  <th>Max Marks</th>
                  <th>Passing Marks</th>
                  <th>Marks Obtained</th>
                  <th>Grade</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {result.marks.map((item, idx) => (
                  <tr key={item.subject?._id || idx}>
                    <td>{idx + 1}</td>
                    <td>{item.subjectCode}</td>
                    <td className="text-left">{item.subjectName}</td>
                    <td>{item.maxMarks}</td>
                    <td>{item.passingMarks}</td>
                    <td>
                      <strong>{item.marksObtained}</strong>
                    </td>
                    <td>
                      <GradeBadge grade={item.grade} />
                    </td>
                    <td>
                      <StatusBadge status={item.isPassed ? 'Pass' : 'Fail'} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Summary Totals */}
            <div className="marksheet-summary-grid">
              <div className="marksheet-summary-box">
                <span>Total Marks</span>
                <strong>
                  {result.totalObtained} / {result.totalMax}
                </strong>
              </div>
              <div className="marksheet-summary-box">
                <span>Percentage</span>
                <strong>{result.percentage}%</strong>
              </div>
              <div className="marksheet-summary-box">
                <span>Overall Grade</span>
                <strong>{result.overallGrade}</strong>
              </div>
              <div className="marksheet-summary-box">
                <span>Final Result</span>
                <strong style={{ color: result.status === 'Pass' ? '#15803d' : '#b91c1c' }}>
                  {result.status.toUpperCase()}
                </strong>
              </div>
            </div>

            {result.remarks && (
              <p style={{ fontSize: '0.85rem', color: '#334155', marginBottom: 12 }}>
                <strong>Remarks:</strong> {result.remarks}
              </p>
            )}

            {/* Authorized Signatures */}
            <div className="marksheet-signatures">
              <div>
                <div className="signature-line">Class Coordinator</div>
                <span>Verified &amp; Checked</span>
              </div>
              <div>
                <div className="signature-line">Controller of Examinations</div>
                <span>Official Examination Seal</span>
              </div>
              <div>
                <div className="signature-line">Principal / Director</div>
                <span>National Institute of Tech &amp; Science</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
