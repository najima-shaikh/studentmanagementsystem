import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  BarChart3,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  FileSpreadsheet,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Printer,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import CollegeLogo from '../assets/CollegeLogo';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const NAV_SECTIONS = [
  {
    label: 'Overview',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/analytics', label: 'Performance Analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'Academics',
    items: [
      { to: '/students', label: 'Student Management', icon: Users },
      { to: '/subjects', label: 'Subject Management', icon: BookOpen },
      { to: '/examinations', label: 'Examinations', icon: CalendarDays },
    ],
  },
  {
    label: 'Results & Reports',
    items: [
      { to: '/marks-entry', label: 'Marks Entry', icon: ClipboardCheck },
      { to: '/results', label: 'Result Management', icon: FileSpreadsheet },
      { to: '/result-search', label: 'Result Search', icon: Search },
      { to: '/marksheet', label: 'Printable Marksheet', icon: Printer },
    ],
  },
  {
    label: 'Administration',
    items: [{ to: '/profile', label: 'Admin Profile', icon: UserCheck }],
  },
];

const STUDENT_NAV_SECTIONS = [
  {
    label: 'Results & Reports',
    items: [
      { to: '/result-search', label: 'My Results', icon: Search },
      { to: '/marksheet', label: 'Printable Marksheet', icon: Printer },
    ],
  },
  {
    label: 'Account',
    items: [{ to: '/profile', label: 'My Profile', icon: UserCheck }],
  },
];

const ROUTE_TITLES = [
  { match: '/dashboard', title: 'Academic Dashboard', subtitle: 'Real-time overview of students, exams, and results' },
  { match: '/students/add', title: 'Add New Student', subtitle: 'Register a student profile into the academic database' },
  { match: '/students/edit', title: 'Edit Student', subtitle: 'Update student academic and contact information' },
  { match: '/students', title: 'Student Management', subtitle: 'Browse, search, edit, and manage student records' },
  { match: '/subjects/add', title: 'Add Subject', subtitle: 'Configure subject code, maximum marks, and passing criteria' },
  { match: '/subjects', title: 'Subject Management', subtitle: 'Manage curriculum subjects and grading thresholds' },
  { match: '/examinations', title: 'Examination Management', subtitle: 'Schedule and publish academic examinations' },
  { match: '/marks-entry', title: 'Marks Entry', subtitle: 'Enter or update subject-wise examination marks' },
  { match: '/results', title: 'Result Management', subtitle: 'Review computed totals, percentages, grades, and pass/fail status' },
  { match: '/result-search', title: 'Result Search', subtitle: 'Look up student results by roll number, name, class, or exam' },
  { match: '/marksheet', title: 'Printable Marksheet', subtitle: 'Official academic transcript ready for print or PDF export' },
  { match: '/analytics', title: 'Performance Analytics', subtitle: 'Interactive visualizations of class, subject, and student performance' },
  { match: '/profile', title: 'Admin Profile', subtitle: 'Manage administrator account details and security credentials' },
];

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { admin, accountType, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const navSections = accountType === 'student' ? STUDENT_NAV_SECTIONS : NAV_SECTIONS;

  const currentMeta =
    ROUTE_TITLES.find((r) => location.pathname.startsWith(r.match)) || {
      title: 'EduResult Portal',
      subtitle: 'Student Result Management System',
    };

  const handleLogout = () => {
    logout();
    toast.success('Signed out successfully');
    navigate('/login');
  };

  const initials = (admin?.name || 'Admin')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop no-print ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar no-print ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <CollegeLogo size={40} light />
          <div className="sidebar-brand-text" style={{ flex: 1 }}>
            <h2>EduResult</h2>
            <span>Academic Portal</span>
          </div>
          {sidebarOpen && (
            <button
              type="button"
              className="mobile-menu-btn"
              style={{ background: 'transparent', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <nav className="sidebar-nav" aria-label="Primary navigation">
          {navSections.map((section) => (
            <div key={section.label}>
              <div className="sidebar-section-label">{section.label}</div>
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button type="button" className="sidebar-logout-btn" onClick={handleLogout}>
            <LogOut size={17} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="main-wrapper">
        <header className="topbar no-print">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
            <div className="topbar-title">
              <h1>{currentMeta.title}</h1>
              <p>{currentMeta.subtitle}</p>
            </div>
          </div>

          <div className="topbar-right">
            <div className="topbar-pill">
              <ShieldCheck size={15} />
              <span>Admin Session</span>
            </div>

            <button
              type="button"
              className="admin-chip"
              onClick={() => navigate('/profile')}
              title="Open Admin Profile"
            >
              <div className="admin-avatar">{initials}</div>
              <div className="admin-chip-info">
                <strong>{admin?.name || 'Administrator'}</strong>
                <span>{admin?.role || 'Controller of Exams'}</span>
              </div>
            </button>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
