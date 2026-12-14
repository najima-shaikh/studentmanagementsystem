import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ClipboardPlus, Edit2, Printer, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../components/DataTable';
import ConfirmModal from '../components/ConfirmModal';
import { GradeBadge, StatusBadge } from '../components/GradeBadge';
import { examService, getErrorMessage, resultService } from '../services/portalService';

export default function ResultsPage() {
  const [results, setResults] = useState([]);
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [examFilter, setExamFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [resData, exData] = await Promise.all([resultService.getAll(), examService.getAll()]);
      setResults(resData.data?.results || []);
      setExams(exData.data?.examinations || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to fetch results'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const filteredResults = useMemo(() => {
    return results.filter((r) => {
      if (examFilter && (r.examination?._id || r.examination) !== examFilter) return false;
      if (statusFilter && r.status !== statusFilter) return false;
      return true;
    });
  }, [results, examFilter, statusFilter]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await resultService.remove(deleteTarget._id);
      setResults((prev) => prev.filter((r) => r._id !== deleteTarget._id));
      toast.success('Result record deleted');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete result'));
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'rollNumber',
      label: 'Roll No',
      render: (row) => <strong style={{ color: '#0b1f3b' }}>{row.student?.rollNumber || '—'}</strong>,
    },
    {
      key: 'studentName',
      label: 'Student',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 600, color: '#0f172a' }}>{row.student?.name || 'Unknown'}</div>
          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
            {row.student?.className} ({row.student?.division})
          </div>
        </div>
      ),
    },
    {
      key: 'examination',
      label: 'Examination',
      render: (row) => row.examination?.name || '—',
    },
    {
      key: 'marks',
      label: 'Total Marks',
      render: (row) => (
        <strong>
          {row.totalObtained} / {row.totalMax}
        </strong>
      ),
    },
    {
      key: 'percentage',
      label: 'Percentage',
      render: (row) => `${row.percentage}%`,
    },
    {
      key: 'overallGrade',
      label: 'Grade',
      render: (row) => <GradeBadge grade={row.overallGrade} />,
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="table-actions">
          <button
            type="button"
            className="btn btn-primary btn-icon"
            title="View Printable Marksheet"
            onClick={() => navigate(`/marksheet/${row._id}`)}
          >
            <Printer size={15} />
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-icon"
            title="Edit Marks"
            onClick={() => navigate(`/marks-entry/${row._id}`)}
          >
            <Edit2 size={15} />
          </button>
          <button
            type="button"
            className="btn btn-outline btn-icon"
            style={{ color: '#dc2626', borderColor: '#fecaca' }}
            title="Delete Result"
            onClick={() => setDeleteTarget(row)}
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Result Management</h2>
          <p>Review automatically computed student results, grades, and marksheets</p>
        </div>
        <Link to="/marks-entry" className="btn btn-primary">
          <ClipboardPlus size={17} />
          Enter New Marks
        </Link>
      </div>

      <DataTable
        columns={columns}
        data={filteredResults}
        loading={loading}
        searchPlaceholder="Search by student name or roll number..."
        searchKeys={['student.name', 'student.rollNumber', 'examination.name']}
        filters={
          <>
            <select
              className="filter-select"
              value={examFilter}
              onChange={(e) => setExamFilter(e.target.value)}
              aria-label="Filter by examination"
            >
              <option value="">All Examinations</option>
              {exams.map((ex) => (
                <option key={ex._id} value={ex._id}>
                  {ex.name}
                </option>
              ))}
            </select>
            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by pass or fail status"
            >
              <option value="">All Status</option>
              <option value="Pass">Pass Only</option>
              <option value="Fail">Fail Only</option>
            </select>
          </>
        }
        emptyTitle="No result records found"
        emptyDescription="Enter marks for a student and examination to generate results."
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Result Record"
        message={`Are you sure you want to delete the result for ${deleteTarget?.student?.name} (${deleteTarget?.examination?.name})?`}
        confirmLabel="Delete Result"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
