export function MetricCard({ label, value, hint }) {
  return (
    <article className="metric-card">
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{hint}</small>
    </article>
  );
}

export function Panel({ title, subtitle, children }) {
  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h3>{title}</h3>
          <p>{subtitle}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

export function FormGrid({ children, onSubmit }) {
  return (
    <form className="form-grid" onSubmit={onSubmit}>
      {children}
    </form>
  );
}

export function StatusBadge({ value }) {
  const safeValue = value || "unknown";
  const label = safeValue.replaceAll("_", " ");
  return <span className={`status-badge ${safeValue}`}>{label}</span>;
}
