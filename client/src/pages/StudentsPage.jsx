import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Edit2, Trash2, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../components/DataTable';
import ConfirmModal from '../components/ConfirmModal';
import { formatDate } from '../assets/gradeUtils';
import { getErrorMessage, studentService } from '../services/portalService';

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [classFilter, setClassFilter] = useState('');
  const [divisionFilter, setDivisionFilter] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await studentService.getAll();
      setStudents(res.data?.students || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to fetch students'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const classOptions = useMemo(
    () => [...new Set(students.map((s) => s.className).filter(Boolean))].sort(),
    [students]
  );

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      if (classFilter && s.className !== classFilter) return false;
      if (divisionFilter && s.division !== divisionFilter) return false;
      return true;
    });
  }, [students, classFilter, divisionFilter]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await studentService.remove(deleteTarget._id);
      toast.success(`Deleted ${deleteTarget.name}`);
      setStudents((prev) => prev.filter((s) => s._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to delete student'));
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'rollNumber',
      label: 'Roll No',
      render: (row) => <strong style={{ color: '#0b1f3b' }}>{row.rollNumber}</strong>,
    },
    {
      key: 'name',
      label: 'Student Name',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 600, color: '#0f172a' }}>{row.name}</div>
          <div style={{ fontSize: '0.76rem', color: '#64748b' }}>{row.email}</div>
        </div>
      ),
    },
    {
      key: 'className',
      label: 'Class & Div',
      render: (row) => (
        <span className="badge badge-blue">
          {row.className} - {row.division}
        </span>
      ),
    },
    { key: 'academicYear', label: 'Academic Year' },
    { key: 'phone', label: 'Phone' },
    {
      key: 'dateOfBirth',
      label: 'DOB',
      render: (row) => formatDate(row.dateOfBirth),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="table-actions">
          <button
            type="button"
            className="btn btn-secondary btn-icon"
            title="Edit Student"
            onClick={() => navigate(`/students/edit/${row._id}`)}
          >
            <Edit2 size={15} />
          </button>
          <button
            type="button"
            className="btn btn-outline btn-icon"
            style={{ color: '#dc2626', borderColor: '#fecaca' }}
            title="Delete Student"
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
          <h2>Student Directory</h2>
          <p>Manage student enrollments, roll numbers, and class divisions</p>
        </div>
        <div className="header-actions">
          <Link to="/students/add" className="btn btn-primary">
            <UserPlus size={17} />
            Add Student
          </Link>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredStudents}
        loading={loading}
        searchPlaceholder="Search by student name or roll number..."
        searchKeys={['name', 'rollNumber', 'email']}
        filters={
          <>
            <select
              className="filter-select"
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              aria-label="Filter by class"
            >
              <option value="">All Classes</option>
              {classOptions.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
            <select
              className="filter-select"
              value={divisionFilter}
              onChange={(e) => setDivisionFilter(e.target.value)}
              aria-label="Filter by division"
            >
              <option value="">All Divisions</option>
              {['A', 'B', 'C', 'D'].map((div) => (
                <option key={div} value={div}>
                  Division {div}
                </option>
              ))}
            </select>
          </>
        }
        emptyTitle="No students match your filters"
        emptyDescription="Add a new student or clear active search filters."
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Student Record"
        message={`Are you sure you want to delete "${deleteTarget?.name}" (${deleteTarget?.rollNumber})? Associated examination results for this student will also be removed.`}
        confirmLabel="Delete Student"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
