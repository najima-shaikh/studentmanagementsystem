import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CLASS_OPTIONS, DIVISION_OPTIONS } from '../assets/gradeUtils';

const INITIAL_VALUES = {
  name: '',
  rollNumber: '',
  email: '',
  phone: '',
  className: '',
  division: 'A',
  academicYear: '2025-2026',
  dateOfBirth: '',
};

/**
 * Reusable validated form for creating and editing Student records.
 */
export default function StudentForm({
  initialValues,
  onSubmit,
  submitLabel = 'Save Student',
  submitting = false,
}) {
  const [formData, setFormData] = useState(() => ({
    ...INITIAL_VALUES,
    ...initialValues,
    dateOfBirth: initialValues?.dateOfBirth
      ? new Date(initialValues.dateOfBirth).toISOString().split('T')[0]
      : '',
  }));
  const [errors, setErrors] = useState({});

  const validate = () => {
    const nextErrors = {};
    if (!formData.name.trim()) nextErrors.name = 'Student name is required';
    if (!formData.rollNumber.trim()) nextErrors.rollNumber = 'Roll number is required';
    if (!formData.email.trim()) {
      nextErrors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      nextErrors.email = 'Please enter a valid email address';
    }
    if (!formData.phone.trim()) {
      nextErrors.phone = 'Phone number is required';
    } else if (!/^[0-9+\-\s]{7,15}$/.test(formData.phone.trim())) {
      nextErrors.phone = 'Enter a valid 7-15 digit phone number';
    }
    if (!formData.className.trim()) nextErrors.className = 'Class is required';
    if (!formData.division.trim()) nextErrors.division = 'Division is required';
    if (!formData.academicYear.trim()) nextErrors.academicYear = 'Academic year is required';
    if (!formData.dateOfBirth) nextErrors.dateOfBirth = 'Date of birth is required';

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      ...formData,
      name: formData.name.trim(),
      rollNumber: formData.rollNumber.trim().toUpperCase(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim(),
      academicYear: formData.academicYear.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label" htmlFor="name">
            Student Name <span className="required">*</span>
          </label>
          <input
            id="name"
            name="name"
            type="text"
            className={`form-control ${errors.name ? 'error' : ''}`}
            placeholder="e.g., Aarav Sharma"
            value={formData.name}
            onChange={handleChange}
          />
          {errors.name && <span className="form-error">{errors.name}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="rollNumber">
            Roll Number <span className="required">*</span>
          </label>
          <input
            id="rollNumber"
            name="rollNumber"
            type="text"
            className={`form-control ${errors.rollNumber ? 'error' : ''}`}
            placeholder="e.g., CS2025-001"
            value={formData.rollNumber}
            onChange={handleChange}
          />
          {errors.rollNumber && <span className="form-error">{errors.rollNumber}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="email">
            Email Address <span className="required">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            className={`form-control ${errors.email ? 'error' : ''}`}
            placeholder="e.g., aarav.sharma@college.edu"
            value={formData.email}
            onChange={handleChange}
          />
          {errors.email && <span className="form-error">{errors.email}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="phone">
            Phone Number <span className="required">*</span>
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            className={`form-control ${errors.phone ? 'error' : ''}`}
            placeholder="e.g., 9876543210"
            value={formData.phone}
            onChange={handleChange}
          />
          {errors.phone && <span className="form-error">{errors.phone}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="className">
            Class / Course <span className="required">*</span>
          </label>
          <select
            id="className"
            name="className"
            className={`form-control ${errors.className ? 'error' : ''}`}
            value={formData.className}
            onChange={handleChange}
          >
            <option value="">Select Class</option>
            {CLASS_OPTIONS.map((cls) => (
              <option key={cls} value={cls}>
                {cls}
              </option>
            ))}
          </select>
          {errors.className && <span className="form-error">{errors.className}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="division">
            Division <span className="required">*</span>
          </label>
          <select
            id="division"
            name="division"
            className={`form-control ${errors.division ? 'error' : ''}`}
            value={formData.division}
            onChange={handleChange}
          >
            {DIVISION_OPTIONS.map((div) => (
              <option key={div} value={div}>
                Division {div}
              </option>
            ))}
          </select>
          {errors.division && <span className="form-error">{errors.division}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="academicYear">
            Academic Year <span className="required">*</span>
          </label>
          <input
            id="academicYear"
            name="academicYear"
            type="text"
            className={`form-control ${errors.academicYear ? 'error' : ''}`}
            placeholder="e.g., 2025-2026"
            value={formData.academicYear}
            onChange={handleChange}
          />
          {errors.academicYear && <span className="form-error">{errors.academicYear}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="dateOfBirth">
            Date of Birth <span className="required">*</span>
          </label>
          <input
            id="dateOfBirth"
            name="dateOfBirth"
            type="date"
            className={`form-control ${errors.dateOfBirth ? 'error' : ''}`}
            value={formData.dateOfBirth}
            onChange={handleChange}
          />
          {errors.dateOfBirth && <span className="form-error">{errors.dateOfBirth}</span>}
        </div>
      </div>

      <div className="form-actions">
        <Link to="/students" className="btn btn-outline">
          Cancel
        </Link>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
