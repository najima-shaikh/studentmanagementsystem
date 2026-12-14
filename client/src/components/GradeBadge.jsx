export function StatusBadge({ status }) {
  const isPass = status === 'Pass';
  return (
    <span className={`badge ${isPass ? 'badge-pass' : 'badge-fail'}`}>
      {status || 'N/A'}
    </span>
  );
}

export function GradeBadge({ grade }) {
  const isFail = grade === 'F';
  const isTop = grade === 'A+' || grade === 'A';
  return (
    <span className={`badge ${isFail ? 'badge-fail' : isTop ? 'badge-blue' : 'badge-navy'}`}>
      {grade || '—'}
    </span>
  );
}

export function ExamStatusBadge({ status }) {
  const map = {
    Published: 'badge-pass',
    Completed: 'badge-blue',
    Ongoing: 'badge-warning',
    Scheduled: 'badge-navy',
  };
  return <span className={`badge ${map[status] || 'badge-navy'}`}>{status || 'Scheduled'}</span>;
}
