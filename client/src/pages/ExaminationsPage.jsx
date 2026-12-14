import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarPlus, Edit2, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../components/DataTable';
import ConfirmModal from '../components/ConfirmModal';
import { ExamStatusBadge } from '../components/GradeBadge';
import { formatDate } from '../assets/gradeUtils';
import { examService, getErrorMessage } from '../services/portalService';

const EMPTY_EXAM = {
  name: '',
  examType: 'Semester',
  academicYear: '2025-2026',
  startDate: '',
  endDate: '',
  status: 'Scheduled',
  description: '',
};

export default function ExaminationsPage() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingExam, setEditingExam] = useState(null);
  const [formData, setFormData] = useState(EMPTY_EXAM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchExams = useCallback(async () => {
    setLoading(true);
    try {
      const res = await examService.getAll();
      setExams(res.data?.examinations || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load examinations'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExams();
  }, [fetchExams]);

  const openCreateModal = () => {
    setEditingExam(null);
    setFormData(EMPTY_EXAM);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (exam) => {
    setEditingExam(exam);
    setFormData({
      name: exam.name || '',
      examType: exam.examType || 'Semester',
      academicYear: exam.academicYear || '2025-2026',
      startDate: exam.startDate ? new Date(exam.startDate).toISOString().split('T')[0] : '',
      endDate: exam.endDate ? new Date(exam.endDate).toISOString().split('T')[0] : '',
      status: exam.status || 'Scheduled',
      description: exam.description || '',
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!formData.name.trim()) next.name = 'Examination name is required';
    if (!formData.academicYear.trim()) next.academicYear = 'Academic year is required';
    if (!formData.startDate) next.startDate = 'Start date is required';
    if (!formData.endDate) {
      next.endDate = 'End date is required';
    } else if (formData.startDate && formData.endDate < formData.startDate) {
      next.endDate = 'End date cannot be earlier than start date';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      if (editingExam) {
        const res = await examService.update(editingExam._id, formData);
        const updated = res.data?.examination;
        setExams((prev) => prev.map((ex) => (ex._id === updated._id ? updated : ex)));
        toast.success('Examination updated successfully!');
      } else {
        const res = await examService.create(formData);
        setExams((prev) => [res.data.examination, ...prev]);
        toast.success('Examination created successfully!');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save examination'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await examService.remove(deleteTarget._id);
      setExams((prev) => prev.filter((ex) => ex._id !== deleteTarget._id));
      toast.success(`Deleted "${deleteTarget.name}"`);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete examination'));
    } finally {
      setDeleting(false);
    }
  };

  const filteredExams = useMemo(() => {
    if (!statusFilter) return exams;
    return exams.filter((ex) => ex.status === statusFilter);
  }, [exams, statusFilter]);

  const columns = [
    {
      key: 'name',
      label: 'Examination Name',
      render: (row) => (
        <div>
          <strong style={{ color: '#0b1f3b' }}>{row.name}</strong>
          {row.description && (
            <div style={{ fontSize: '0.76rem', color: '#64748b' }}>{row.description}</div>
          )}
        </div>
      ),
    },
    {
      key: 'examType',
      label: 'Type',
      render: (row) => <span className="badge badge-navy">{row.examType}</span>,
    },
    { key: 'academicYear', label: 'Academic Year' },
    {
      key: 'dates',
      label: 'Schedule',
      render: (row) => `${formatDate(row.startDate)} – ${formatDate(row.endDate)}`,
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <ExamStatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="table-actions">
          <button
            type="button"
            className="btn btn-secondary btn-icon"
            title="Edit Examination"
            onClick={() => openEditModal(row)}
          >
            <Edit2 size={15} />
          </button>
          <button
            type="button"
            className="btn btn-outline btn-icon"
            style={{ color: '#dc2626', borderColor: '#fecaca' }}
            title="Delete Examination"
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
          <h2>Examination Management</h2>
          <p>Create, schedule, update, and publish academic examinations</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <CalendarPlus size={17} />
          Add Examination
        </button>
      </div>

      <DataTable
        columns={columns}
        data={filteredExams}
        loading={loading}
        searchPlaceholder="Search examinations by name or year..."
        searchKeys={['name', 'academicYear', 'examType']}
        filters={
          <select
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by examination status"
          >
            <option value="">All Statuses</option>
            {['Scheduled', 'Ongoing', 'Completed', 'Published'].map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        }
        emptyTitle="No examinations found"
        emptyDescription="Create an examination schedule before entering marks."
      />

      {modalOpen && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-card" style={{ maxWidth: 640 }}>
            <div className="card-header">
              <h3>{editingExam ? 'Edit Examination' : 'Create Examination'}</h3>
              <button
                type="button"
                className="btn btn-outline btn-icon"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>
            <div className="card-body">
              <form onSubmit={handleSave} noValidate>
                <div className="form-grid">
                  <div className="form-group full">
                    <label className="form-label" htmlFor="exam-name">
                      Examination Name <span className="required">*</span>
                    </label>
                    <input
                      id="exam-name"
                      type="text"
                      className={`form-control ${errors.name ? 'error' : ''}`}
                      placeholder="e.g., End Semester Examination - Fall 2025"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                    {errors.name && <span className="form-error">{errors.name}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="exam-type">
                      Exam Type
                    </label>
                    <select
                      id="exam-type"
                      className="form-control"
                      value={formData.examType}
                      onChange={(e) => setFormData({ ...formData, examType: e.target.value })}
                    >
                      {['Mid-Term', 'Semester', 'Annual', 'Unit Test', 'Practical'].map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="exam-year">
                      Academic Year <span className="required">*</span>
                    </label>
                    <input
                      id="exam-year"
                      type="text"
                      className={`form-control ${errors.academicYear ? 'error' : ''}`}
                      value={formData.academicYear}
                      onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                    />
                    {errors.academicYear && <span className="form-error">{errors.academicYear}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="exam-start">
                      Start Date <span className="required">*</span>
                    </label>
                    <input
                      id="exam-start"
                      type="date"
                      className={`form-control ${errors.startDate ? 'error' : ''}`}
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    />
                    {errors.startDate && <span className="form-error">{errors.startDate}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="exam-end">
                      End Date <span className="required">*</span>
                    </label>
                    <input
                      id="exam-end"
                      type="date"
                      className={`form-control ${errors.endDate ? 'error' : ''}`}
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    />
                    {errors.endDate && <span className="form-error">{errors.endDate}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="exam-status">
                      Status
                    </label>
                    <select
                      id="exam-status"
                      className="form-control"
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    >
                      {['Scheduled', 'Ongoing', 'Completed', 'Published'].map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group full">
                    <label className="form-label" htmlFor="exam-desc">
                      Description / Instructions
                    </label>
                    <input
                      id="exam-desc"
                      type="text"
                      className="form-control"
                      placeholder="Optional notes about examination batch or schedule"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-actions">
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setModalOpen(false)}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Saving...' : editingExam ? 'Update Examination' : 'Create Examination'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Examination"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? Associated results for this examination will also be deleted.`}
        confirmLabel="Delete Examination"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
