export default function SleepBar({ deep, rem, light, awake }) {
  const total = deep + rem + light + awake;
  return (
    <div className="stack" style={{ marginTop: 6 }}>
      <i style={{ width: `${(deep / total) * 100}%`, background: '#2a2724' }} title={`Deep ${deep}h`} />
      <i style={{ width: `${(rem / total) * 100}%`, background: 'var(--accent-2)' }} title={`REM ${rem}h`} />
      <i style={{ width: `${(light / total) * 100}%`, background: 'var(--accent)' }} title={`Light ${light}h`} />
      <i style={{ width: `${(awake / total) * 100}%`, background: '#cfc8ba' }} title={`Awake ${awake}h`} />
    </div>
  );
}
