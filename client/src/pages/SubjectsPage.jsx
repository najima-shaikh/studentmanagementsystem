import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookPlus, Edit2, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../components/DataTable';
import ConfirmModal from '../components/ConfirmModal';
import SubjectForm from '../components/SubjectForm';
import { getErrorMessage, subjectService } from '../services/portalService';

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editTarget, setEditTarget] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchSubjects = useCallback(async () => {
    setLoading(true);
    try {
      const res = await subjectService.getAll();
      setSubjects(res.data?.subjects || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to fetch subjects'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSubjects();
  }, [fetchSubjects]);

  const handleUpdate = async (payload) => {
    if (!editTarget) return;
    setSavingEdit(true);
    try {
      const res = await subjectService.update(editTarget._id, payload);
      const updated = res.data?.subject;
      setSubjects((prev) => prev.map((s) => (s._id === updated._id ? updated : s)));
      toast.success('Subject updated successfully!');
      setEditTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update subject'));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await subjectService.remove(deleteTarget._id);
      setSubjects((prev) => prev.filter((s) => s._id !== deleteTarget._id));
      toast.success(`Deleted subject ${deleteTarget.code}`);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to delete subject'));
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'code',
      label: 'Subject Code',
      render: (row) => <span className="badge badge-navy">{row.code}</span>,
    },
    {
      key: 'name',
      label: 'Subject Name',
      render: (row) => <strong style={{ color: '#0f172a' }}>{row.name}</strong>,
    },
    {
      key: 'maxMarks',
      label: 'Maximum Marks',
      render: (row) => `${row.maxMarks} Marks`,
    },
    {
      key: 'passingMarks',
      label: 'Passing Marks',
      render: (row) => (
        <span className="badge badge-blue">
          {row.passingMarks} ({Math.round((row.passingMarks / row.maxMarks) * 100)}%)
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="table-actions">
          <button
            type="button"
            className="btn btn-secondary btn-icon"
            title="Edit Subject"
            onClick={() => setEditTarget(row)}
          >
            <Edit2 size={15} />
          </button>
          <button
            type="button"
            className="btn btn-outline btn-icon"
            style={{ color: '#dc2626', borderColor: '#fecaca' }}
            title="Delete Subject"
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
          <h2>Subject Catalog</h2>
          <p>Manage curriculum subjects, subject codes, and passing mark thresholds</p>
        </div>
        <Link to="/subjects/add" className="btn btn-primary">
          <BookPlus size={17} />
          Add Subject
        </Link>
      </div>

      <DataTable
        columns={columns}
        data={subjects}
        loading={loading}
        searchPlaceholder="Search by subject name or code..."
        searchKeys={['name', 'code']}
        emptyTitle="No subjects configured"
        emptyDescription="Add your first curriculum subject to begin entering marks."
      />

      {/* Edit Subject Modal */}
      {editTarget && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-card" style={{ maxWidth: 620 }}>
            <div className="card-header">
              <h3>Edit Subject ({editTarget.code})</h3>
              <button
                type="button"
                className="btn btn-outline btn-icon"
                onClick={() => setEditTarget(null)}
                aria-label="Close edit dialog"
              >
                <X size={16} />
              </button>
            </div>
            <div className="card-body">
              <SubjectForm
                initialValues={editTarget}
                onSubmit={handleUpdate}
                onCancel={() => setEditTarget(null)}
                submitLabel="Update Subject"
                submitting={savingEdit}
              />
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Subject"
        message={`Are you sure you want to delete "${deleteTarget?.name}" (${deleteTarget?.code})?`}
        confirmLabel="Delete Subject"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
