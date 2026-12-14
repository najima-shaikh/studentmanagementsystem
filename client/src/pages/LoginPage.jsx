import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { BarChart3, CheckCircle2, Eye, EyeOff, Lock, Mail, Printer, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import CollegeLogo from '../assets/CollegeLogo';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/portalService';

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  const validate = () => {
    const next = {};
    if (!email.trim()) {
      next.email = 'Administrator email is required';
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      toast.success('Welcome back! Signed in successfully.');
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Invalid email or password'));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCredentials = () => {
    setEmail('admin@eduresult.edu');
    setPassword('Admin@123');
    setErrors({});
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
            Manage student enrollments, curriculum subjects, examination schedules, marks entry,
            automated grade calculations, and official printable marksheets from one secure admin
            workspace.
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
              <span>JWT Protected Admin Access</span>
            </div>
          </div>
        </div>

        <div style={{ fontSize: '0.8rem', color: 'rgba(191, 219, 254, 0.7)' }}>
          Academic Examination Cell &bull; MERN Stack Portal v1.0
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
            <CollegeLogo size={38} />
            <div>
              <h2>Admin Sign In</h2>
              <p className="subtitle" style={{ margin: 0 }}>
                Authorized examination administrators only
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate>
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
                  placeholder="admin@eduresult.edu"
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
              {submitting ? 'Signing in...' : 'Sign In to Portal'}
            </button>
          </form>

          <div className="demo-credentials-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <div>
                <strong>Demo Admin Credentials</strong>
                <div>Email: admin@eduresult.edu</div>
                <div>Password: Admin@123</div>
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
