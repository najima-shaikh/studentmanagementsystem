import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  Printer,
  ShieldCheck,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import toast from 'react-hot-toast';
import CollegeLogo from '../assets/CollegeLogo';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/portalService';

const ROLE_OPTIONS = [
  { key: 'admin', label: 'Admin', icon: ShieldCheck, subtitle: 'Examination Cell & Portal Administration' },
  { key: 'teacher', label: 'Teacher', icon: UserCheck, subtitle: 'Faculty Marks Entry & Result Management' },
  { key: 'student', label: 'Student', icon: GraduationCap, subtitle: 'View Personal Results & Printable Marksheet' },
];

const DEMO_CREDENTIALS = {
  admin: { title: 'Demo Admin Credentials', email: 'admin@eduresult.edu', password: 'Admin@123' },
  teacher: { title: 'Demo Teacher Credentials', email: 'teacher@eduresult.edu', password: 'Teacher@123' },
  student: { title: 'Demo Student Credentials', email: 'aarav.sharma@student.edu', password: 'Student@123' },
};

const INITIAL_REGISTER_FORM = {
  name: '',
  rollNumber: '',
  email: '',
  phone: '',
  className: 'B.Sc IT',
  division: 'A',
  academicYear: '2025-26',
  dateOfBirth: '',
  password: '',
};

export default function LoginPage() {
  const { isAuthenticated, accountType, login, registerStudent } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname;

  const [selectedRole, setSelectedRole] = useState('admin');
  const [studentMode, setStudentMode] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [registerForm, setRegisterForm] = useState(INITIAL_REGISTER_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    const defaultHome = accountType === 'student' ? '/result-search' : '/dashboard';
    return <Navigate to={from || defaultHome} replace />;
  }

  const activeRoleMeta = ROLE_OPTIONS.find((r) => r.key === selectedRole);
  const isStudentRegister = selectedRole === 'student' && studentMode === 'register';

  const handleRoleChange = (roleKey) => {
    setSelectedRole(roleKey);
    if (roleKey !== 'student') setStudentMode('login');
    setErrors({});
  };

  const validateLogin = () => {
    const next = {};
    if (!email.trim()) {
      next.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = 'Enter a valid email address';
    }
    if (!password) {
      next.password = 'Password is required';
    } else if (password.length < 6) {
      next.password = 'Password must be at least 6 characters';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const validateRegister = () => {
    const next = {};
    if (!registerForm.name.trim()) next.name = 'Full name is required';
    if (!registerForm.rollNumber.trim()) next.rollNumber = 'Roll number is required';
    if (!registerForm.email.trim()) {
      next.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(registerForm.email)) {
      next.email = 'Enter a valid email address';
    }
    if (!registerForm.phone.trim()) next.phone = 'Phone number is required';
    if (!registerForm.className.trim()) next.className = 'Class is required';
    if (!registerForm.division.trim()) next.division = 'Division is required';
    if (!registerForm.academicYear.trim()) next.academicYear = 'Academic year is required';
    if (!registerForm.dateOfBirth) next.dateOfBirth = 'Date of birth is required';
    if (!registerForm.password || registerForm.password.length < 6) {
      next.password = 'Password must be at least 6 characters';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!validateLogin()) return;
    setSubmitting(true);
    try {
      const loggedUser = await login(email.trim(), password, selectedRole);
      toast.success(`Welcome back, ${loggedUser?.name || 'User'}!`);
      const target = loggedUser?.accountType === 'student' ? '/result-search' : from || '/dashboard';
      navigate(target, { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Invalid email or password'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!validateRegister()) return;
    setSubmitting(true);
    try {
      const createdUser = await registerStudent({
        ...registerForm,
        name: registerForm.name.trim(),
        rollNumber: registerForm.rollNumber.trim().toUpperCase(),
        email: registerForm.email.trim().toLowerCase(),
        phone: registerForm.phone.trim(),
        className: registerForm.className.trim(),
        division: registerForm.division.trim().toUpperCase(),
        academicYear: registerForm.academicYear.trim(),
      });
      toast.success(`Account created! Welcome, ${createdUser?.name}.`);
      navigate('/result-search', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not create student account'));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCredentials = () => {
    const demo = DEMO_CREDENTIALS[selectedRole];
    setStudentMode('login');
    setEmail(demo.email);
    setPassword(demo.password);
    setErrors({});
  };

  const updateRegisterField = (field, value) => {
    setRegisterForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  return (
    <div className="auth-page">
      <section className="auth-hero">
        <div className="auth-hero-brand">
          <CollegeLogo size={48} light />
          <div>
            <h2 style={{ color: '#fff', fontSize: '1.25rem' }}>EduResult Academic Portal</h2>
            <span style={{ color: '#93c5fd', fontSize: '0.82rem' }}>
              National Institute of Technology & Science
            </span>
          </div>
        </div>

        <div className="auth-hero-content">
          <h1>Modern Student Result Management & Analytics</h1>
          <p>
            Unified academic workspace for Administrators, Teachers, and Students — manage
            enrollments, subjects, marks entry, automated grade calculations, and official printable
            marksheets in one secure portal.
          </p>

          <div className="auth-feature-list">
            <div className="auth-feature-item">
              <CheckCircle2 size={18} color="#60a5fa" />
              <span>Automated GPA & Grade Engine</span>
            </div>
            <div className="auth-feature-item">
              <BarChart3 size={18} color="#60a5fa" />
              <span>Interactive Recharts Analytics</span>
            </div>
            <div className="auth-feature-item">
              <Printer size={18} color="#60a5fa" />
              <span>Official Printable Marksheets</span>
            </div>
            <div className="auth-feature-item">
              <ShieldCheck size={18} color="#60a5fa" />
              <span>Role-Based Admin, Teacher & Student Access</span>
            </div>
          </div>
        </div>

        <div style={{ fontSize: '0.8rem', color: 'rgba(191, 219, 254, 0.7)' }}>
          Academic Examination Cell &bull; MERN Stack Portal v1.0
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-card" style={{ maxWidth: isStudentRegister ? 520 : 440 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <CollegeLogo size={38} />
            <div>
              <h2>
                {isStudentRegister
                  ? 'Create Student Account'
                  : `${activeRoleMeta?.label} Sign In`}
              </h2>
              <p className="subtitle" style={{ margin: 0 }}>
                {isStudentRegister
                  ? 'Register with your student roll number and details'
                  : activeRoleMeta?.subtitle}
              </p>
            </div>
          </div>

          {/* Role Switcher */}
          <div
            role="tablist"
            aria-label="Select portal role"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 6,
              padding: 4,
              background: '#f1f5f9',
              borderRadius: 10,
              marginBottom: 16,
              border: '1px solid #e2e8f0',
            }}
          >
            {ROLE_OPTIONS.map((role) => {
              const Icon = role.icon;
              const active = selectedRole === role.key;
              return (
                <button
                  key={role.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleRoleChange(role.key)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    padding: '8px 10px',
                    borderRadius: 8,
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    background: active ? '#0b1f3b' : 'transparent',
                    color: active ? '#ffffff' : '#475569',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <Icon size={15} />
                  <span>{role.label}</span>
                </button>
              );
            })}
          </div>

          {/* Student Login / Register Toggle */}
          {selectedRole === 'student' && (
            <div
              style={{
                display: 'flex',
                gap: 8,
                marginBottom: 16,
              }}
            >
              <button
                type="button"
                className={`btn btn-sm ${studentMode === 'login' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ flex: 1 }}
                onClick={() => {
                  setStudentMode('login');
                  setErrors({});
                }}
              >
                Student Sign In
              </button>
              <button
                type="button"
                className={`btn btn-sm ${studentMode === 'register' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                onClick={() => {
                  setStudentMode('register');
                  setErrors({});
                }}
              >
                <UserPlus size={14} />
                Create Account
              </button>
            </div>
          )}

          {isStudentRegister ? (
            <form onSubmit={handleRegisterSubmit} noValidate>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="reg-name">
                    Full Name <span className="required">*</span>
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    className={`form-control ${errors.name ? 'error' : ''}`}
                    placeholder="e.g. Aarav Sharma"
                    value={registerForm.name}
                    onChange={(e) => updateRegisterField('name', e.target.value)}
                  />
                  {errors.name && <span className="form-error">{errors.name}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="reg-roll">
                    Roll Number <span className="required">*</span>
                  </label>
                  <input
                    id="reg-roll"
                    type="text"
                    className={`form-control ${errors.rollNumber ? 'error' : ''}`}
                    placeholder="e.g. IT2025-001"
                    value={registerForm.rollNumber}
                    onChange={(e) => updateRegisterField('rollNumber', e.target.value)}
                  />
                  {errors.rollNumber && <span className="form-error">{errors.rollNumber}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="reg-email">
                    Email <span className="required">*</span>
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    className={`form-control ${errors.email ? 'error' : ''}`}
                    placeholder="student@eduresult.edu"
                    value={registerForm.email}
                    onChange={(e) => updateRegisterField('email', e.target.value)}
                  />
                  {errors.email && <span className="form-error">{errors.email}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="reg-phone">
                    Phone <span className="required">*</span>
                  </label>
                  <input
                    id="reg-phone"
                    type="text"
                    className={`form-control ${errors.phone ? 'error' : ''}`}
                    placeholder="9876543210"
                    value={registerForm.phone}
                    onChange={(e) => updateRegisterField('phone', e.target.value)}
                  />
                  {errors.phone && <span className="form-error">{errors.phone}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="reg-class">
                    Class <span className="required">*</span>
                  </label>
                  <input
                    id="reg-class"
                    type="text"
                    className={`form-control ${errors.className ? 'error' : ''}`}
                    placeholder="B.Sc IT"
                    value={registerForm.className}
                    onChange={(e) => updateRegisterField('className', e.target.value)}
                  />
                  {errors.className && <span className="form-error">{errors.className}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="reg-division">
                    Division <span className="required">*</span>
                  </label>
                  <input
                    id="reg-division"
                    type="text"
                    className={`form-control ${errors.division ? 'error' : ''}`}
                    placeholder="A"
                    value={registerForm.division}
                    onChange={(e) => updateRegisterField('division', e.target.value)}
                  />
                  {errors.division && <span className="form-error">{errors.division}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="reg-year">
                    Academic Year <span className="required">*</span>
                  </label>
                  <input
                    id="reg-year"
                    type="text"
                    className={`form-control ${errors.academicYear ? 'error' : ''}`}
                    placeholder="2025-26"
                    value={registerForm.academicYear}
                    onChange={(e) => updateRegisterField('academicYear', e.target.value)}
                  />
                  {errors.academicYear && <span className="form-error">{errors.academicYear}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="reg-dob">
                    Date of Birth <span className="required">*</span>
                  </label>
                  <input
                    id="reg-dob"
                    type="date"
                    className={`form-control ${errors.dateOfBirth ? 'error' : ''}`}
                    value={registerForm.dateOfBirth}
                    onChange={(e) => updateRegisterField('dateOfBirth', e.target.value)}
                  />
                  {errors.dateOfBirth && <span className="form-error">{errors.dateOfBirth}</span>}
                </div>
              </div>

              <div className="form-group" style={{ marginTop: 12, marginBottom: 18 }}>
                <label className="form-label" htmlFor="reg-password">
                  Password <span className="required">*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock
                    size={16}
                    style={{
                      position: 'absolute',
                      left: 12,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: '#64748b',
                    }}
                  />
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    className={`form-control ${errors.password ? 'error' : ''}`}
                    style={{ paddingLeft: 38, paddingRight: 40 }}
                    placeholder="Create a password (min 6 chars)"
                    value={registerForm.password}
                    onChange={(e) => updateRegisterField('password', e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    style={{
                      position: 'absolute',
                      right: 10,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: '#64748b',
                      cursor: 'pointer',
                      padding: 4,
                    }}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {errors.password && <span className="form-error">{errors.password}</span>}
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', padding: '11px 16px', fontSize: '0.95rem' }}
                disabled={submitting}
              >
                {submitting ? 'Creating Account...' : 'Create Student Account'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLoginSubmit} noValidate>
              <div className="form-group" style={{ marginBottom: 16 }}>
                <label className="form-label" htmlFor="login-email">
                  Email Address <span className="required">*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail
                    size={16}
                    style={{
                      position: 'absolute',
                      left: 12,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: '#64748b',
                    }}
                  />
                  <input
                    id="login-email"
                    type="email"
                    className={`form-control ${errors.email ? 'error' : ''}`}
                    style={{ paddingLeft: 38 }}
                    placeholder={DEMO_CREDENTIALS[selectedRole].email}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                    }}
                  />
                </div>
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>

              <div className="form-group" style={{ marginBottom: 20 }}>
                <label className="form-label" htmlFor="login-password">
                  Password <span className="required">*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock
                    size={16}
                    style={{
                      position: 'absolute',
                      left: 12,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: '#64748b',
                    }}
                  />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    className={`form-control ${errors.password ? 'error' : ''}`}
                    style={{ paddingLeft: 38, paddingRight: 40 }}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    style={{
                      position: 'absolute',
                      right: 10,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: '#64748b',
                      cursor: 'pointer',
                      padding: 4,
                    }}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {errors.password && <span className="form-error">{errors.password}</span>}
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', padding: '11px 16px', fontSize: '0.95rem' }}
                disabled={submitting}
              >
                {submitting ? 'Signing in...' : `Sign In as ${activeRoleMeta?.label}`}
              </button>
            </form>
          )}

          <div className="demo-credentials-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <div>
                <strong>{DEMO_CREDENTIALS[selectedRole].title}</strong>
                <div>Email: {DEMO_CREDENTIALS[selectedRole].email}</div>
                <div>Password: {DEMO_CREDENTIALS[selectedRole].password}</div>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={fillDemoCredentials}>
                Auto-Fill
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
