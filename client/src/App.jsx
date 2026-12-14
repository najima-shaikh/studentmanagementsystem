import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import StudentsPage from './pages/StudentsPage';
import AddStudentPage from './pages/AddStudentPage';
import EditStudentPage from './pages/EditStudentPage';
import SubjectsPage from './pages/SubjectsPage';
import AddSubjectPage from './pages/AddSubjectPage';
import ExaminationsPage from './pages/ExaminationsPage';
import MarksEntryPage from './pages/MarksEntryPage';
import ResultsPage from './pages/ResultsPage';
import ResultSearchPage from './pages/ResultSearchPage';
import MarksheetPage from './pages/MarksheetPage';
import AnalyticsPage from './pages/AnalyticsPage';
import ProfilePage from './pages/ProfilePage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              borderRadius: '10px',
              background: '#0b1f3b',
              color: '#ffffff',
              fontSize: '0.88rem',
            },
          }}
        />
        <Routes>
          {/* Public Route: Admin Login */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/result-search" element={<ResultSearchPage />} />
              <Route path="/marksheet" element={<MarksheetPage />} />
              <Route path="/marksheet/:id" element={<MarksheetPage />} />
              <Route path="/profile" element={<ProfilePage />} />

              {/* Admin & Teacher Only Routes */}
              <Route element={<ProtectedRoute allowedRoles={['admin', 'teacher']} />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/students" element={<StudentsPage />} />
                <Route path="/students/add" element={<AddStudentPage />} />
                <Route path="/students/edit/:id" element={<EditStudentPage />} />
                <Route path="/subjects" element={<SubjectsPage />} />
                <Route path="/subjects/add" element={<AddSubjectPage />} />
                <Route path="/examinations" element={<ExaminationsPage />} />
                <Route path="/marks-entry" element={<MarksEntryPage />} />
                <Route path="/marks-entry/:resultId" element={<MarksEntryPage />} />
                <Route path="/results" element={<ResultsPage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
              </Route>
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
