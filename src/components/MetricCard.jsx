export default function MetricCard({ label, children, wide, alt }) {
  return (
    <div className={`card${wide ? ' span2' : ''}${alt ? ' alt' : ''}`}>
      <span className="dragdots">⠿</span>
      <div className="k">{label}</div>
      {children}
    </div>
  );
}
