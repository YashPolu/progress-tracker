export default function RingChart({ value, max, size = 84 }) {
  const pct = Math.round((value / max) * 100);
  return (
    <div
      className="ring"
      style={{
        '--p': pct,
        width: size,
        height: size,
      }}
    >
      <div className="rv">
        <b>{value.toLocaleString()}</b><br />/{max.toLocaleString()}
      </div>
    </div>
  );
}
