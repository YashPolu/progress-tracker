import { useState } from 'react';

const CONNECTED_APPS = [
  { id: 'strava', name: '⌚ Strava', connected: true },
  { id: 'apple', name: '🍎 Apple Health', connected: true },
  { id: 'oura', name: '💍 Oura', connected: true },
  { id: 'mfp', name: '🍴 MyFitnessPal', connected: true },
  { id: 'garmin', name: '🏃 Garmin', connected: false },
  { id: 'fitbit', name: '⌚ Fitbit', connected: false },
  { id: 'whoop', name: '🟣 Whoop', connected: false },
  { id: 'withings', name: '⚖ Withings', connected: false },
  { id: 'cronometer', name: '📗 Cronometer', connected: false },
  { id: 'googlefit', name: '🟢 Google Fit', connected: false },
  { id: 'renpho', name: '⚖ Renpho', connected: false },
];

export default function Connections() {
  const [toast, setToast] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [quickAdd, setQuickAdd] = useState({ weight: '', mood: 'good', note: '' });
  const [customMetric, setCustomMetric] = useState({ name: '', unit: '', type: 'number' });
  const [connectedApps, setConnectedApps] = useState(CONNECTED_APPS);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const handleConnect = (id) => {
    showToast(`OAuth flow would open here for ${id}`);
  };

  const handleDisconnect = (id) => {
    setConnectedApps(prev => prev.map(a => a.id === id ? { ...a, connected: false } : a));
    showToast(`Disconnected ${id}`);
  };

  const handleFileDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    showToast('File received — parsing columns…');
  };

  const handleQuickSave = () => {
    showToast('Entry saved ✓');
    setQuickAdd({ weight: '', mood: 'good', note: '' });
  };

  const handleAddMetric = () => {
    if (!customMetric.name) return;
    showToast(`Custom metric "${customMetric.name}" added!`);
    setCustomMetric({ name: '', unit: '', type: 'number' });
  };

  const connectedCount = connectedApps.filter(a => a.connected).length;

  return (
    <div className="canvas">
      <div className="dir-head">
        <h1>＋ Connections &amp; Import</h1>
        <p>The layer that makes it "work with everything." Three ways in: auto-sync via API, drop in an export file, or type it.</p>
      </div>
      <div className="tagrow">
        <span className="tag on">API auto-sync</span>
        <span className="tag on">File / CSV import</span>
        <span className="tag on">Manual + custom metrics</span>
        <span className="tag">Webhook / open API catch-all</span>
      </div>

      <div className="stage-layout">
        <div className="frame frame--desktop">
          <div className="winbar"><i/><i/><i/><span className="wtitle">my-tracker · connections</span></div>
          <div style={{ padding: '16px 20px' }}>

            {/* Section 1 — Connected apps */}
            <div className="row between center">
              <span className="big" style={{ fontSize: 20 }}>
                1 · Connect apps <span className="dim" style={{ fontSize: 15 }}>— sync automatically</span>
              </span>
              <span className="chip"><span className="dot"></span>{connectedCount} connected</span>
            </div>

            <div className="connections-apps-grid">
              {connectedApps.map(app => (
                <div key={app.id} className="card row between center" style={{ padding: '9px 11px' }}>
                  <span className="b">{app.name}</span>
                  {app.connected ? (
                    <span
                      className="chip on"
                      style={{ fontSize: 12, cursor: 'pointer' }}
                      onClick={() => handleDisconnect(app.id)}
                      title="Click to disconnect"
                    >
                      ✓ synced
                    </span>
                  ) : (
                    <button
                      className="btn"
                      style={{ padding: '2px 10px', fontSize: 13 }}
                      onClick={() => handleConnect(app.id)}
                    >
                      connect
                    </button>
                  )}
                </div>
              ))}
              <div className="addtile" style={{ minHeight: 0, padding: 9 }}>＋ request a source</div>
            </div>

            <div className="connections-lower">
              {/* Section 2 — Upload files */}
              <div className="grow">
                <span className="big" style={{ fontSize: 20 }}>2 · Upload a file</span>
                <div
                  className={`upload-zone${isDragOver ? ' drag-over' : ''}`}
                  onDragOver={e => { e.preventDefault(); setIsDragOver(true); }}
                  onDragLeave={() => setIsDragOver(false)}
                  onDrop={handleFileDrop}
                  onClick={() => showToast('File picker would open here')}
                >
                  <div className="note" style={{ fontSize: 24 }}>⤓ drag export here</div>
                  <div className="dim" style={{ fontSize: 14, marginTop: 4 }}>
                    Strava .zip / .gpx · Apple Health export.xml · MyFitnessPal .csv · any .csv
                  </div>
                </div>
                {/* Column mapping preview */}
                <div className="card" style={{ marginTop: 10, padding: 10 }}>
                  <div className="k" style={{ marginBottom: 6 }}>Column mapping · we guess, you confirm</div>
                  <div className="col gap6" style={{ fontSize: 14 }}>
                    <div className="field"><span>"Date"</span><span>→ <span className="b">Date ✓</span></span></div>
                    <div className="field"><span>"Distance (km)"</span><span>→ <span className="b">Activity · distance ✓</span></span></div>
                    <div className="field"><span>"Energy (kcal)"</span><span>→ <span className="b">Calories ✓</span></span></div>
                    <div className="field" style={{ color: 'var(--muted)' }}><span>"Avg HR"</span><span>→ choose… ▾</span></div>
                  </div>
                  <button
                    className="btn fill"
                    style={{ marginTop: 10 }}
                    onClick={() => showToast('Importing 248 rows…')}
                  >
                    Import 248 rows
                  </button>
                </div>
              </div>

              {/* Section 3 — Manual & custom */}
              <div style={{ width: 320 }}>
                <span className="big" style={{ fontSize: 20 }}>3 · Manual &amp; custom</span>
                <div className="card" style={{ marginTop: 10, padding: 11 }}>
                  <div className="k">Quick add</div>
                  <div className="col gap8" style={{ marginTop: 6 }}>
                    <div className="field">
                      Weight
                      <input
                        type="number"
                        value={quickAdd.weight}
                        onChange={e => setQuickAdd(q => ({ ...q, weight: e.target.value }))}
                        placeholder="kg"
                        style={{ border: 'none', background: 'transparent', width: 60, textAlign: 'right', fontFamily: 'inherit', fontSize: 15, outline: 'none', color: 'var(--muted)' }}
                      />
                    </div>
                    <div className="field">
                      Mood
                      <div className="row gap6">
                        {[['great','😀'],['ok','😐'],['tired','😟']].map(([m, e]) => (
                          <span
                            key={m}
                            style={{ cursor: 'pointer', fontSize: 18, opacity: quickAdd.mood === m ? 1 : 0.4 }}
                            onClick={() => setQuickAdd(q => ({ ...q, mood: m }))}
                          >{e}</span>
                        ))}
                      </div>
                    </div>
                    <div className="field">
                      Note
                      <input
                        type="text"
                        value={quickAdd.note}
                        onChange={e => setQuickAdd(q => ({ ...q, note: e.target.value }))}
                        placeholder="⌨"
                        style={{ border: 'none', background: 'transparent', width: 120, textAlign: 'right', fontFamily: 'inherit', fontSize: 15, outline: 'none', color: 'var(--muted)' }}
                      />
                    </div>
                    <button className="btn fill" style={{ justifyContent: 'center' }} onClick={handleQuickSave}>
                      Save entry
                    </button>
                  </div>
                </div>
                <div className="card alt" style={{ marginTop: 10, padding: 11 }}>
                  <div className="k">＋ Create custom metric</div>
                  <div className="col gap8" style={{ marginTop: 6 }}>
                    <div className="field">
                      Name
                      <input
                        type="text"
                        value={customMetric.name}
                        onChange={e => setCustomMetric(m => ({ ...m, name: e.target.value }))}
                        placeholder='e.g. "VO₂ max"'
                        style={{ border: 'none', background: 'transparent', width: 130, textAlign: 'right', fontFamily: 'inherit', fontSize: 15, outline: 'none', color: 'var(--muted)' }}
                      />
                    </div>
                    <div className="row gap8">
                      <div className="field grow">
                        Unit
                        <input
                          type="text"
                          value={customMetric.unit}
                          onChange={e => setCustomMetric(m => ({ ...m, unit: e.target.value }))}
                          placeholder="ml/kg"
                          style={{ border: 'none', background: 'transparent', width: 60, textAlign: 'right', fontFamily: 'inherit', fontSize: 15, outline: 'none', color: 'var(--muted)' }}
                        />
                      </div>
                      <div className="field grow">
                        Type
                        <select
                          value={customMetric.type}
                          onChange={e => setCustomMetric(m => ({ ...m, type: e.target.value }))}
                          style={{ border: 'none', background: 'transparent', fontFamily: 'inherit', fontSize: 15, outline: 'none', color: 'var(--muted)' }}
                        >
                          <option value="number">number</option>
                          <option value="text">text</option>
                          <option value="boolean">yes/no</option>
                        </select>
                      </div>
                    </div>
                    <button className="btn" style={{ justifyContent: 'center' }} onClick={handleAddMetric}>
                      Add to my metrics
                    </button>
                  </div>
                </div>
                <div className="card" style={{ marginTop: 10, padding: 11, borderStyle: 'dashed' }}>
                  <span className="note t2" style={{ fontSize: 17 }}>Power users:</span>
                  <div className="dim" style={{ fontSize: 14 }}>
                    Open REST API + webhook + IFTTT/Shortcuts → push from anything.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Annotations */}
        <div className="col" style={{ width: 300, gap: 24 }}>
          <div className="callout">
            <span className="arr">↖</span>
            <span className="note">Connect once → data flows in daily on its own.</span>
          </div>
          <div className="callout">
            <span className="arr">←</span>
            <span className="note t2">No integration? A plain CSV or the open API still gets it in. Truly anything.</span>
          </div>
          <div className="card" style={{ padding: 11 }}>
            <span className="b">Why three ways?</span>
            <div className="dim" style={{ fontSize: 14, marginTop: 4 }}>
              APIs cover the big apps, files cover the rest, manual covers the gaps — so no metric is ever locked out.
            </div>
          </div>
        </div>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
