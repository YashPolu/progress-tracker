import { useState, useRef, useCallback } from 'react';
import { photoTimeline, measurements, sampleData } from '../data/sampleData';
import { LineChart, Line, ResponsiveContainer, XAxis } from 'recharts';

function WipeCompare({ splitPct, onDrag }) {
  const containerRef = useRef(null);

  const handleMouseMove = useCallback((e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const pct = Math.min(95, Math.max(5, (x / rect.width) * 100));
    onDrag(pct);
  }, [onDrag]);

  const handleMouseDown = useCallback((e) => {
    e.preventDefault();
    const up = () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', up);
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', up);
  }, [handleMouseMove]);

  const handleTouchMove = useCallback((e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.touches[0].clientX - rect.left;
    const pct = Math.min(95, Math.max(5, (x / rect.width) * 100));
    onDrag(pct);
  }, [onDrag]);

  return (
    <div
      ref={containerRef}
      className="wipe-container"
      onMouseDown={handleMouseDown}
      onTouchMove={handleTouchMove}
    >
      {/* Before (full) */}
      <div className="wipe-before" style={{ zIndex: 1 }}>
        <span className="wipe-label">1 Jan · 86.0 kg</span>
      </div>
      {/* After (clipped) */}
      <div
        className="wipe-after"
        style={{ zIndex: 2, clipPath: `inset(0 0 0 ${splitPct}%)` }}
      >
        <span className="wipe-label">28 May · 78.4 kg</span>
      </div>
      {/* Divider */}
      <div
        className="wipe-divider"
        style={{ left: `${splitPct}%` }}
      >
        <div className="wipe-handle">↔</div>
      </div>
    </div>
  );
}

export default function Transformation() {
  const [splitPct, setSplitPct] = useState(50);
  const [view, setView] = useState('Front');
  const [showToast, setShowToast] = useState(false);

  const handleTakePhoto = () => {
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  const weightChartData = photoTimeline.map((p, i) => ({ i, weight: p.weight, label: p.label }));

  return (
    <div className="canvas">
      <div className="dir-head">
        <h1>D · Transformation</h1>
        <p>Progress photos are the spine; numbers ride along underneath. Big before/after compare and a photo timeline aligned with your weight line.</p>
      </div>
      <div className="tagrow">
        <span className="tag on">Visual motivation</span>
        <span className="tag on">Before / after compare</span>
        <span className="tag">Photo + weight aligned</span>
        <span className="tag">Needs you to take photos</span>
      </div>

      <div className="stage-layout">
        <div className="frame frame--desktop">
          <div className="winbar"><i/><i/><i/><span className="wtitle">my-tracker · transformation</span></div>
          <div style={{ padding: '16px 18px' }}>
            <div className="row between center" style={{ marginBottom: 12 }}>
              <div className="row center gap8">
                <span className="big" style={{ fontSize: 22 }}>Compare</span>
                <span className="seg">
                  {['Front','Side','Back'].map(v => (
                    <span key={v} className={view === v ? 'on' : ''} onClick={() => setView(v)}>{v}</span>
                  ))}
                </span>
              </div>
              <button className="btn fill" onClick={handleTakePhoto}>📷 Take today's photo</button>
            </div>

            <div className="row gap16">
              {/* Before/after compare */}
              <div className="grow">
                <div className="card" style={{ padding: 8 }}>
                  <WipeCompare splitPct={splitPct} onDrag={setSplitPct} />
                </div>
                <div className="row between center" style={{ marginTop: 8 }}>
                  <span className="handlabel">drag the line to wipe between dates</span>
                  <span className="note">−7.6 kg · 19 weeks</span>
                </div>
              </div>

              {/* Measurements sidebar */}
              <div style={{ width: 200 }}>
                <div className="k" style={{ marginBottom: 8 }}>Measurements</div>
                <div className="col gap8">
                  {Object.entries(measurements).map(([key, m]) => (
                    <div key={key} className="field">
                      {key.charAt(0).toUpperCase() + key.slice(1)}
                      <span className="b">
                        {m.current}
                        <span className={m.delta > 0 ? ' up' : ' down'} style={{ fontSize: 13 }}>
                          {m.delta > 0 ? ' ▲' : ' ▼'}{Math.abs(m.delta)}
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
                <div className="card" style={{ padding: 9, marginTop: 12 }}>
                  <span className="note t2" style={{ fontSize: 18 }}>8 of 12 photos captured front-on ✓</span>
                </div>
              </div>
            </div>

            {/* Timeline strip + weight line */}
            <div className="card" style={{ marginTop: 14, padding: 10 }}>
              <div className="k" style={{ marginBottom: 6 }}>Photo timeline · weight line</div>
              <div className="row gap6" style={{ alignItems: 'flex-end' }}>
                {photoTimeline.map((p, i) => (
                  <div
                    key={p.date}
                    className="ph"
                    style={{
                      height: 54,
                      width: 42,
                      flexShrink: 0,
                      borderColor: i === photoTimeline.length - 1 ? 'var(--accent)' : 'var(--line)',
                    }}
                  >
                    <span style={{ fontSize: 10, marginBottom: 3 }}>{p.label}</span>
                  </div>
                ))}
              </div>
              <ResponsiveContainer width="100%" height={46} style={{ marginTop: 4 }}>
                <LineChart data={weightChartData} margin={{ top: 2, right: 10, bottom: 2, left: 10 }}>
                  <Line
                    type="monotone"
                    dataKey="weight"
                    stroke="var(--accent)"
                    strokeWidth={2.6}
                    dot={false}
                    strokeLinecap="round"
                  />
                </LineChart>
              </ResponsiveContainer>
              <div className="row between" style={{ fontSize: 12, color: 'var(--muted)' }}>
                <span>Jan 86.0</span>
                <span>Mar 82.1</span>
                <span>now 78.4</span>
              </div>
            </div>
          </div>
        </div>

        {/* Phone + notes */}
        <div className="col" style={{ width: 330, gap: 24 }}>
          <div className="callout">
            <span className="arr">↖</span>
            <span className="note">Slider wipes between any two dates — instant before/after.</span>
          </div>

          <div className="frame frame--phone">
            <div className="statusbar"><span>9:41</span><span>▮▮▮ 🔋</span></div>
            <div style={{ padding: '4px 12px 0' }}>
              <span className="big" style={{ fontSize: 21 }}>Capture</span>
              <div
                className="ph"
                style={{
                  height: 280,
                  marginTop: 10,
                  borderColor: 'var(--accent)',
                  position: 'relative',
                }}
              >
                <span>camera · ghost overlay of last shot</span>
                <div style={{
                  position: 'absolute',
                  inset: 18,
                  border: '2px dashed var(--accent)',
                  borderRadius: '80px 80px 40px 40px',
                  opacity: 0.5,
                  pointerEvents: 'none',
                }} />
              </div>
              <div className="row between center" style={{ marginTop: 10 }}>
                <span className="handlabel">line up with the ghost</span>
                <span style={{
                  width: 46, height: 46,
                  border: '3px solid var(--line)',
                  borderRadius: '50%',
                  display: 'inline-block',
                  background: 'var(--accent)',
                  cursor: 'pointer',
                }} />
                <span className="seg">
                  <span className="on">F</span><span>S</span><span>B</span>
                </span>
              </div>
            </div>
            <div className="tabbar" style={{ marginTop: 14 }}>
              <span className="ti"><b>▦</b>Home</span>
              <span className="ti"><b>📈</b>Trends</span>
              <span className="ti"><b>＋</b>Log</span>
              <span className="ti on"><b>📷</b>Photos</span>
              <span className="ti"><b>⚙</b>More</span>
            </div>
          </div>

          <div className="callout">
            <span className="arr">↑</span>
            <span className="note t2">Ghost overlay keeps every photo from the same angle.</span>
          </div>
        </div>
      </div>

      {showToast && (
        <div className="toast">📷 Camera would open here (local app)</div>
      )}
    </div>
  );
}
