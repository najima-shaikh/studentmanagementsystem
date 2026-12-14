import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardPlus,
  Percent,
  Printer,
  UserPlus,
  Users,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import toast from 'react-hot-toast';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { GradeBadge, StatusBadge } from '../components/GradeBadge';
import { analyticsService, getErrorMessage } from '../services/portalService';
import { formatDate } from '../assets/gradeUtils';

const PIE_COLORS = ['#16a34a', '#dc2626'];

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      try {
        const res = await analyticsService.getDashboard();
        if (active) setData(res.data);
      } catch (err) {
        toast.error(getErrorMessage(err, 'Failed to load dashboard metrics'));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <LoadingSpinner text="Loading academic dashboard..." />;

  const summary = data?.summary || {
    totalStudents: 0,
    totalSubjects: 0,
    totalExaminations: 0,
    passedStudents: 0,
    failedStudents: 0,
    averagePercentage: 0,
  };

  const passFailChartData = [
    { name: 'Passed', value: summary.passedStudents },
    { name: 'Failed', value: summary.failedStudents },
  ];

  const subjectAvgData = data?.subjectAverages || [];
  const recentStudents = data?.recentStudents || [];
  const recentResults = data?.recentResults || [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Overview & Academic Pulse</h2>
          <p>Live metrics fetched directly from MongoDB collections</p>
        </div>
        <div className="header-actions">
          <Link to="/students/add" className="btn btn-secondary">
            <UserPlus size={17} />
            Add Student
          </Link>
          <Link to="/marks-entry" className="btn btn-primary">
            <ClipboardPlus size={17} />
            Enter Marks
          </Link>
        </div>
      </div>

      {/* 6 Required Summary Cards */}
      <div className="stats-grid">
        <StatCard
          title="Total Students"
          value={summary.totalStudents}
          subtitle="Enrolled across classes"
          icon={Users}
          variant="navy"
        />
        <StatCard
          title="Total Subjects"
          value={summary.totalSubjects}
          subtitle="Configured in curriculum"
          icon={BookOpen}
          variant="blue"
        />
        <StatCard
          title="Total Examinations"
          value={summary.totalExaminations}
          subtitle="Scheduled & published"
          icon={CalendarDays}
          variant="info"
        />
        <StatCard
          title="Passed Students"
          value={summary.passedStudents}
          subtitle="Cleared all subjects"
          icon={CheckCircle2}
          variant="success"
        />
        <StatCard
          title="Failed Students"
          value={summary.failedStudents}
          subtitle="Need re-examination"
          icon={XCircle}
          variant="danger"
        />
        <StatCard
          title="Average Percentage"
          value={`${summary.averagePercentage}%`}
          subtitle="Across evaluated results"
          icon={Percent}
          variant="navy"
        />
      </div>

      {/* Charts Row */}
      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <div className="card-header">
            <h3>Subject-Wise Average Percentage</h3>
            <Link to="/analytics" className="btn btn-outline btn-sm">
              Full Analytics
            </Link>
          </div>
          <div className="card-body" style={{ height: 300 }}>
            {subjectAvgData.length === 0 ? (
              <div className="empty-state" style={{ padding: 30 }}>
                <p>No marks recorded yet to plot subject averages.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subjectAvgData} margin={{ top: 10, right: 16, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="subjectCode" tick={{ fill: '#334155', fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#334155', fontSize: 12 }} />
                  <Tooltip
                    formatter={(val) => [`${val}%`, 'Average Score']}
                    contentStyle={{ borderRadius: 10, borderColor: '#cbd5e1' }}
                  />
                  <Bar dataKey="averagePercentage" name="Avg %" fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Pass vs Fail Ratio</h3>
            <span className="badge badge-navy">
              {summary.passedStudents + summary.failedStudents} Results
            </span>
          </div>
          <div className="card-body" style={{ height: 300 }}>
            {summary.passedStudents + summary.failedStudents === 0 ? (
              <div className="empty-state" style={{ padding: 30 }}>
                <p>No results evaluated yet.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={passFailChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={95}
                    paddingAngle={4}
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  >
                    {passFailChartData.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Recent Students & Recent Results */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3>
              <Users size={18} color="#2563eb" />
              Recent Student Records
            </h3>
            <Link to="/students" className="btn btn-outline btn-sm">
              View All
            </Link>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Roll No</th>
                  <th>Student Name</th>
                  <th>Class & Div</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {recentStudents.length === 0 ? (
                  <tr>
                    <td colSpan="4" style={{ textAlign: 'center', padding: 28, color: '#64748b' }}>
                      No students found. Add a student to get started.
                    </td>
                  </tr>
                ) : (
                  recentStudents.map((stu) => (
                    <tr key={stu._id}>
                      <td>
                        <strong style={{ color: '#0b1f3b' }}>{stu.rollNumber}</strong>
                      </td>
                      <td>{stu.name}</td>
                      <td>
                        <span className="badge badge-blue">
                          {stu.className} ({stu.division})
                        </span>
                      </td>
                      <td>{formatDate(stu.createdAt)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>
              <Award size={18} color="#2563eb" />
              Latest Published Results
            </h3>
            <Link to="/results" className="btn btn-outline btn-sm">
              All Results
            </Link>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Percentage</th>
                  <th>Grade</th>
                  <th>Status</th>
                  <th>Sheet</th>
                </tr>
              </thead>
              <tbody>
                {recentResults.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: 28, color: '#64748b' }}>
                      No results recorded yet.
                    </td>
                  </tr>
                ) : (
                  recentResults.map((res) => (
                    <tr key={res._id}>
                      <td>
                        <strong style={{ color: '#0b1f3b' }}>{res.student?.name || 'Unknown'}</strong>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                          {res.student?.rollNumber} &bull; {res.examination?.name}
                        </div>
                      </td>
                      <td>
                        <strong>{res.percentage}%</strong>
                      </td>
                      <td>
                        <GradeBadge grade={res.overallGrade} />
                      </td>
                      <td>
                        <StatusBadge status={res.status} />
                      </td>
                      <td>
                        <Link
                          to={`/marksheet/${res._id}`}
                          className="btn btn-secondary btn-icon"
                          title="Open Marksheet"
                        >
                          <Printer size={15} />
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
