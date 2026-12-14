import { useState } from 'react';

/**
 * Reusable Subject Form used in AddSubjectPage and Edit Subject Modal.
 */
export default function SubjectForm({
  initialValues = {},
  onSubmit,
  onCancel,
  submitLabel = 'Save Subject',
  submitting = false,
}) {
  const [formData, setFormData] = useState({
    name: initialValues.name || '',
    code: initialValues.code || '',
    maxMarks: initialValues.maxMarks ?? 100,
    passingMarks: initialValues.passingMarks ?? 35,
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const next = {};
    const max = Number(formData.maxMarks);
    const pass = Number(formData.passingMarks);

    if (!formData.name.trim()) next.name = 'Subject name is required';
    if (!formData.code.trim()) next.code = 'Subject code is required';
    if (!Number.isFinite(max) || max <= 0 || max > 1000) {
      next.maxMarks = 'Maximum marks must be between 1 and 1000';
    }
    if (!Number.isFinite(pass) || pass < 0) {
      next.passingMarks = 'Passing marks cannot be negative';
    } else if (Number.isFinite(max) && pass > max) {
      next.passingMarks = 'Passing marks cannot exceed maximum marks';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      name: formData.name.trim(),
      code: formData.code.trim().toUpperCase(),
      maxMarks: Number(formData.maxMarks),
      passingMarks: Number(formData.passingMarks),
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label" htmlFor="subject-name">
            Subject Name <span className="required">*</span>
          </label>
          <input
            id="subject-name"
            name="name"
            type="text"
            className={`form-control ${errors.name ? 'error' : ''}`}
            placeholder="e.g., Data Structures & Algorithms"
            value={formData.name}
            onChange={handleChange}
          />
          {errors.name && <span className="form-error">{errors.name}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="subject-code">
            Subject Code <span className="required">*</span>
          </label>
          <input
            id="subject-code"
            name="code"
            type="text"
            className={`form-control ${errors.code ? 'error' : ''}`}
            placeholder="e.g., CS301"
            value={formData.code}
            onChange={handleChange}
          />
          {errors.code && <span className="form-error">{errors.code}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="max-marks">
            Maximum Marks <span className="required">*</span>
          </label>
          <input
            id="max-marks"
            name="maxMarks"
            type="number"
            min="1"
            max="1000"
            className={`form-control ${errors.maxMarks ? 'error' : ''}`}
            value={formData.maxMarks}
            onChange={handleChange}
          />
          {errors.maxMarks && <span className="form-error">{errors.maxMarks}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="passing-marks">
            Passing Marks <span className="required">*</span>
          </label>
          <input
            id="passing-marks"
            name="passingMarks"
            type="number"
            min="0"
            max="1000"
            className={`form-control ${errors.passingMarks ? 'error' : ''}`}
            value={formData.passingMarks}
            onChange={handleChange}
          />
          {errors.passingMarks && <span className="form-error">{errors.passingMarks}</span>}
        </div>
      </div>

      <div className="form-actions">
        {onCancel && (
          <button type="button" className="btn btn-outline" onClick={onCancel} disabled={submitting}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
