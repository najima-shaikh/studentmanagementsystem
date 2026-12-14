import { useEffect, useState } from 'react';
import { Award, BarChart3, TrendingUp } from 'lucide-react';
import {
  Area,
  AreaChart,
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
import LoadingSpinner from '../components/LoadingSpinner';
import { GradeBadge, StatusBadge } from '../components/GradeBadge';
import { analyticsService, examService, getErrorMessage } from '../services/portalService';

const PASS_FAIL_COLORS = ['#16a34a', '#dc2626'];

export default function AnalyticsPage() {
  const [exams, setExams] = useState([]);
  const [selectedExam, setSelectedExam] = useState('');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    examService
      .getAll()
      .then((res) => setExams(res.data?.examinations || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    async function loadAnalytics() {
      setLoading(true);
      try {
        const res = await analyticsService.getPerformance(
          selectedExam ? { examination: selectedExam } : {}
        );
        if (active) setAnalytics(res.data);
      } catch (err) {
        toast.error(getErrorMessage(err, 'Failed to load performance analytics'));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAnalytics();
    return () => {
      active = false;
    };
  }, [selectedExam]);

  if (loading) return <LoadingSpinner text="Computing performance analytics..." />;

  const subjectAverages = analytics?.subjectAverages || [];
  const classPerformance = analytics?.classPerformance || [];
  const passVsFail = analytics?.passVsFail || [];
  const topStudents = analytics?.topStudents || [];
  const overallDistribution = analytics?.overallPerformance || [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Performance Analytics</h2>
          <p>Interactive Recharts insights across subjects, classes, pass rates, and top performers</p>
        </div>
        <div className="header-actions">
          <select
            className="filter-select"
            value={selectedExam}
            onChange={(e) => setSelectedExam(e.target.value)}
            aria-label="Filter analytics by examination"
          >
            <option value="">All Examinations Combined</option>
            {exams.map((ex) => (
              <option key={ex._id} value={ex._id}>
                {ex.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Row 1: Subject-wise Average Marks & Pass vs Fail Percentage */}
      <div className="grid-2" style={{ marginBottom: 22 }}>
        <div className="card">
          <div className="card-header">
            <h3>
              <BarChart3 size={18} color="#2563eb" />
              Subject-Wise Average Marks
            </h3>
          </div>
          <div className="card-body" style={{ height: 320 }}>
            {subjectAverages.length === 0 ? (
              <div className="empty-state">No subject marks available yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subjectAverages} margin={{ top: 10, right: 16, left: -10, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="subjectCode" tick={{ fill: '#334155', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#334155', fontSize: 12 }} />
                  <Tooltip
                    formatter={(value, name) =>
                      name === 'averageMarks' ? [`${value} marks`, 'Avg Marks'] : [`${value}%`, 'Avg %']
                    }
                  />
                  <Legend />
                  <Bar dataKey="averageMarks" name="Avg Marks" fill="#0b1f3b" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="averagePercentage" name="Avg %" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Pass vs Fail Percentage</h3>
          </div>
          <div className="card-body" style={{ height: 320 }}>
            {passVsFail.every((item) => item.value === 0) ? (
              <div className="empty-state">No evaluated results available.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={passVsFail}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={64}
                    outerRadius={100}
                    paddingAngle={4}
                    label={({ name, percentage }) => `${name}: ${percentage}%`}
                  >
                    {passVsFail.map((entry, idx) => (
                      <Cell key={entry.name} fill={PASS_FAIL_COLORS[idx % PASS_FAIL_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val, name) => [`${val} students`, name]} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Row 2: Class-wise Performance & Overall Student Performance (Grade Distribution / Curve) */}
      <div className="grid-2" style={{ marginBottom: 22 }}>
        <div className="card">
          <div className="card-header">
            <h3>Class-Wise Performance (Average %)</h3>
          </div>
          <div className="card-body" style={{ height: 320 }}>
            {classPerformance.length === 0 ? (
              <div className="empty-state">No class-level performance data available.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={classPerformance} margin={{ top: 10, right: 16, left: -10, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="className" tick={{ fill: '#334155', fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#334155', fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Bar
                    dataKey="averagePercentage"
                    name="Average %"
                    fill="#2563eb"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar dataKey="passRate" name="Pass Rate %" fill="#16a34a" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>
              <TrendingUp size={18} color="#2563eb" />
              Overall Student Performance Distribution
            </h3>
          </div>
          <div className="card-body" style={{ height: 320 }}>
            {overallDistribution.length === 0 ? (
              <div className="empty-state">No overall distribution available.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={overallDistribution} margin={{ top: 10, right: 16, left: -10, bottom: 10 }}>
                  <defs>
                    <linearGradient id="navyBlueFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="grade" tick={{ fill: '#334155', fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fill: '#334155', fontSize: 12 }} />
                  <Tooltip formatter={(val) => [`${val} students`, 'Count']} />
                  <Area
                    type="monotone"
                    dataKey="count"
                    name="Students"
                    stroke="#0b1f3b"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#navyBlueFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Row 3: Top 10 Students Chart & Leaderboard */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3>
              <Award size={18} color="#2563eb" />
              Top 10 Students (Percentage Comparison)
            </h3>
          </div>
          <div className="card-body" style={{ height: 360 }}>
            {topStudents.length === 0 ? (
              <div className="empty-state">No top student records available.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={topStudents}
                  layout="vertical"
                  margin={{ top: 5, right: 24, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="number" domain={[0, 100]} tick={{ fill: '#334155', fontSize: 12 }} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={120}
                    tick={{ fill: '#0b1f3b', fontSize: 11 }}
                  />
                  <Tooltip formatter={(val) => [`${val}%`, 'Score']} />
                  <Bar dataKey="percentage" name="Percentage" fill="#1d4ed8" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Top 10 Merit Leaderboard</h3>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Student</th>
                  <th>Class</th>
                  <th>Percentage</th>
                  <th>Grade</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {topStudents.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: 28 }}>
                      No results recorded yet.
                    </td>
                  </tr>
                ) : (
                  topStudents.map((stu, index) => (
                    <tr key={stu.resultId || index}>
                      <td>
                        <span className="badge badge-navy">#{index + 1}</span>
                      </td>
                      <td>
                        <strong style={{ color: '#0b1f3b' }}>{stu.name}</strong>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{stu.rollNumber}</div>
                      </td>
                      <td>{stu.className}</td>
                      <td>
                        <strong>{stu.percentage}%</strong>
                      </td>
                      <td>
                        <GradeBadge grade={stu.overallGrade} />
                      </td>
                      <td>
                        <StatusBadge status={stu.status} />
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
