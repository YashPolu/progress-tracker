export default function PhotoPlaceholder({ label, height = 88, style = {} }) {
  return (
    <div className="ph" style={{ height, ...style }}>
      <span>{label}</span>
    </div>
  );
}
