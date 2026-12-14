export default function StatCard({ title, value, subtitle, icon: Icon, variant = 'blue' }) {
  return (
    <div className={`stat-card ${variant}`}>
      <div>
        <div className="stat-label">{title}</div>
        <div className="stat-value">{value}</div>
        {subtitle && <div className="stat-sub">{subtitle}</div>}
      </div>
      {Icon && (
        <div className="stat-icon">
          <Icon size={24} strokeWidth={2.2} />
        </div>
      )}
    </div>
  );
}
