import { useState, useEffect } from 'react';

const SWATCHES = [
  '#e8643c',
  '#2f6f4f',
  '#3559a8',
  '#8a3fb0',
  '#222020',
];

export default function TopBar({ activeTab, onTabChange }) {
  const [accent, setAccent] = useState(() => localStorage.getItem('pt_accent') || '#e8643c');

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', accent);
    localStorage.setItem('pt_accent', accent);
  }, [accent]);

  const tabs = [
    { key: '0', label: 'A', sub: 'Bento' },
    { key: '1', label: 'B', sub: 'Trends' },
    { key: '2', label: 'C', sub: 'Journal' },
    { key: '3', label: 'D', sub: 'Photos' },
    { key: '4', label: '+', sub: 'Connect', data: true },
  ];

  return (
    <div className="topbar">
      <div className="brand">
        <b>Progress Tracker</b>
        <small>your fitness journey · May 2026</small>
      </div>
      <div className="tabs">
        {tabs.map(t => (
          <button
            key={t.key}
            className={`tab${activeTab === t.key ? ' on' : ''}${t.data ? ' data' : ''}`}
            onClick={() => onTabChange(t.key)}
          >
            {t.label}<small>{t.sub}</small>
          </button>
        ))}
      </div>
      <div className="spacer" />
      <div className="swatches" title="accent color">
        <span className="legend">accent →</span>
        {SWATCHES.map(c => (
          <span
            key={c}
            className={`sw${accent === c ? ' on' : ''}`}
            style={{ background: c }}
            onClick={() => setAccent(c)}
          />
        ))}
      </div>
    </div>
  );
}
