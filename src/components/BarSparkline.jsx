export default function BarSparkline({ data, height = 46 }) {
  const max = Math.max(...data);
  return (
    <div className="bars" style={{ height }}>
      {data.map((v, i) => (
        <i key={i} style={{ height: `${Math.round((v / max) * 100)}%` }} />
      ))}
    </div>
  );
}
