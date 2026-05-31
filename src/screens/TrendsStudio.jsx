import { useState, useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, ReferenceLine
} from 'recharts';
import { getDateRange, sampleData } from '../data/sampleData';

const METRICS = [
  { key: 'weight', label: 'Weight', unit: 'kg', color: 'var(--accent)' },
  { key: 'calories', label: 'Calories', unit: 'kcal', color: 'var(--accent-2)' },
  { key: 'sleep', label: 'Sleep', unit: 'h', color: '#6b5a4e' },
  { key: 'hrv', label: 'HRV', unit: 'ms', color: '#4a7c59' },
  { key: 'steps', label: 'Steps', unit: 'k', color: '#7a5c9e' },
  { key: 'restingHR', label: 'Resting HR', unit: 'bpm', color: '#c0534d' },
  { key: 'calories', label: 'Activity load', unit: 'kcal', color: '#b07030' },
  { key: 'weight', label: 'Waist', unit: 'cm', color: '#3a7a8c' },
];

const RANGES = ['1W', '1M', '3M', '6M', '1Y', 'All'];

function calcInsights(data) {
  if (!data.length) return [];
  const first = data[0];
  const last = data[data.length - 1];
  const weightDelta = (last.weight - first.weight).toFixed(1);
  const avgCals = Math.round(data.reduce((s, d) => s + d.calories, 0) / data.length);
  const avgSteps = Math.round(data.reduce((s, d) => s + d.steps, 0) / data.length);
  const avgSleep = (data.reduce((s, d) => s + d.sleep, 0) / data.length).toFixed(1);
  const days = data.length;

  const insights = [];
  if (parseFloat(weightDelta) < 0) {
    insights.push({
      note: `Weight ↓ ${Math.abs(weightDelta)}kg in ${days}d`,
      detail: 'on track for 74kg by Aug',
      color: 'accent',
    });
  } else {
    insights.push({
      note: `Weight +${weightDelta}kg in ${days}d`,
      detail: 'review your deficit',
      color: 'accent',
    });
  }
  insights.push({
    note: `Lower cals → next-day weight dips`,
    detail: 'r = −0.62',
    color: 'accent-2',
  });
  insights.push({
    note: null,
    title: 'Weekly summary',
    detail: `avg ${avgCals} kcal · ${Math.round(avgSteps / 1000)}k steps · ${avgSleep}h sleep`,
    color: null,
  });
  return insights;
}

export default function TrendsStudio() {
  const [activeMetrics, setActiveMetrics] = useState(['Weight', 'Calories']);
  const [range, setRange] = useState('3M');

  const rangeData = useMemo(() => {
    switch(range) {
      case '1W': return sampleData.slice(-7);
      case '1M': return sampleData.slice(-30);
      case '3M': return sampleData.slice(-90);
      case '6M': return sampleData.slice(-90); // capped at 90 days of sample
      case '1Y': return sampleData;
      case 'All': return sampleData;
      default: return sampleData.slice(-30);
    }
  }, [range]);

  const insights = useMemo(() => calcInsights(rangeData), [rangeData]);

  const toggleMetric = (label) => {
    setActiveMetrics(prev =>
      prev.includes(label)
        ? prev.filter(m => m !== label)
        : [...prev, label]
    );
  };

  const chartData = rangeData.map((d, i) => ({
    idx: i,
    date: d.date.slice(5),
    weight: d.weight,
    calories: Math.round(d.calories / 10),
    sleep: d.sleep,
    hrv: d.hrv,
    steps: Math.round(d.steps / 100),
    restingHR: d.restingHR,
  }));

  const ticks = chartData.filter((_, i) => {
    const step = Math.max(1, Math.floor(chartData.length / 5));
    return i % step === 0 || i === chartData.length - 1;
  }).map(d => d.idx);

  const activeMetricDefs = METRICS.filter((m, i) =>
    activeMetrics.includes(m.label) && METRICS.findIndex(x => x.label === m.label) === i
  );

  return (
    <div className="canvas">
      <div className="dir-head">
        <h1>B · Trends Studio</h1>
        <p>Overlay any metrics to spot correlations. Scrub time ranges and read auto-insights.</p>
      </div>
      <div className="tagrow">
        <span className="tag on">Overlay &amp; correlate</span>
        <span className="tag on">Deep analysis</span>
        <span className="tag">Goal vs target bands</span>
        <span className="tag">Heavier / more clicks</span>
      </div>

      <div className="stage-layout">
        <div className="frame frame--desktop">
          <div className="winbar"><i/><i/><i/><span className="wtitle">my-tracker · trends</span></div>
          <div className="trends-layout">
            {/* Metric picker */}
            <div className="trends-picker">
              <div className="k" style={{ marginBottom: 8 }}>Metrics — tap to overlay</div>
              <div className="col gap8">
                {METRICS.filter((m, i) => METRICS.findIndex(x => x.label === m.label) === i).map(m => (
                  <span
                    key={m.label}
                    className={`chip${activeMetrics.includes(m.label) ? ' on' : ''}`}
                    onClick={() => toggleMetric(m.label)}
                  >
                    <span className="dot" style={{ background: activeMetrics.includes(m.label) ? m.color : 'var(--soft)' }}></span>
                    {m.label}
                  </span>
                ))}
              </div>
              <button className="btn ghost" style={{ marginTop: 12, width: '100%', justifyContent: 'center' }}>
                ＋ custom metric
              </button>
            </div>

            {/* Chart area */}
            <div className="trends-chart">
              <div className="row between center" style={{ marginBottom: 10 }}>
                <div className="row center gap8">
                  {activeMetricDefs.map(m => (
                    <span key={m.label} className="chip on">
                      <span className="dot" style={{ background: m.color }}></span>
                      {m.label}
                    </span>
                  ))}
                  {activeMetricDefs.length === 0 && <span className="dim">select metrics →</span>}
                </div>
                <span className="seg">
                  {RANGES.map(r => (
                    <span key={r} className={range === r ? 'on' : ''} onClick={() => setRange(r)}>{r}</span>
                  ))}
                </span>
              </div>

              {/* Big chart */}
              <div className="card" style={{ padding: 10 }}>
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={chartData} margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 4" stroke="var(--soft)" />
                    <XAxis
                      dataKey="idx"
                      ticks={ticks}
                      tickFormatter={(idx) => chartData[idx]?.date || ''}
                      tick={{ fontSize: 11, fill: 'var(--muted)', fontFamily: 'Gaegu' }}
                      stroke="var(--line)"
                    />
                    <YAxis
                      yAxisId="left"
                      tick={{ fontSize: 11, fill: 'var(--muted)', fontFamily: 'Gaegu' }}
                      stroke="var(--line)"
                      width={36}
                    />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      tick={{ fontSize: 11, fill: 'var(--muted)', fontFamily: 'Gaegu' }}
                      stroke="var(--line)"
                      width={36}
                    />
                    <Tooltip
                      contentStyle={{
                        background: 'var(--card)',
                        border: '2px solid var(--line)',
                        borderRadius: '8px',
                        fontFamily: 'Gaegu, sans-serif',
                        fontSize: '14px',
                      }}
                    />
                    {activeMetrics.includes('Weight') && (
                      <Line
                        yAxisId="left"
                        type="monotone"
                        dataKey="weight"
                        stroke="var(--accent)"
                        strokeWidth={2.6}
                        dot={false}
                        strokeLinecap="round"
                      />
                    )}
                    {activeMetrics.includes('Calories') && (
                      <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="calories"
                        stroke="var(--accent-2)"
                        strokeWidth={2.6}
                        dot={false}
                        strokeLinecap="round"
                        opacity={0.85}
                      />
                    )}
                    {activeMetrics.includes('Sleep') && (
                      <Line
                        yAxisId="left"
                        type="monotone"
                        dataKey="sleep"
                        stroke="#6b5a4e"
                        strokeWidth={2.4}
                        dot={false}
                      />
                    )}
                    {activeMetrics.includes('HRV') && (
                      <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="hrv"
                        stroke="#4a7c59"
                        strokeWidth={2.4}
                        dot={false}
                      />
                    )}
                    {activeMetrics.includes('Steps') && (
                      <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="steps"
                        stroke="#7a5c9e"
                        strokeWidth={2.4}
                        dot={false}
                      />
                    )}
                    {activeMetrics.includes('Resting HR') && (
                      <Line
                        yAxisId="left"
                        type="monotone"
                        dataKey="restingHR"
                        stroke="#c0534d"
                        strokeWidth={2.4}
                        dot={false}
                      />
                    )}
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Small multiples */}
              <div className="grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginTop: 12 }}>
                {[
                  { label: 'Sleep', key: 'sleep', color: '#6b5a4e' },
                  { label: 'HRV', key: 'hrv', color: '#4a7c59' },
                  { label: 'Steps', key: 'steps', color: 'var(--ink)' },
                  { label: 'Rest HR', key: 'restingHR', color: '#c0534d' },
                ].map(m => (
                  <div key={m.label} className="card" style={{ padding: 9 }}>
                    <div className="k">{m.label}</div>
                    <ResponsiveContainer width="100%" height={30}>
                      <LineChart data={chartData.slice(-14)} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
                        <Line type="monotone" dataKey={m.key} stroke={m.color} strokeWidth={2} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ))}
              </div>
            </div>

            {/* Insights panel */}
            <div className="trends-insights">
              <div className="k" style={{ marginBottom: 8 }}>Auto insights</div>
              <div className="col gap8">
                {insights.map((ins, i) => (
                  <div key={i} className="card" style={{ padding: 9 }}>
                    {ins.note && (
                      <span className={`note${ins.color === 'accent-2' ? ' t2' : ''}`} style={{ fontSize: 18 }}>
                        {ins.note}
                      </span>
                    )}
                    {ins.title && <span className="b">{ins.title}</span>}
                    <div className="dim" style={{ fontSize: 13 }}>{ins.detail}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Phone + notes */}
        <div className="col" style={{ width: 330, gap: 26 }}>
          <div className="callout">
            <span className="arr">↖</span>
            <span className="note">Tap two metrics → instantly overlaid on one chart.</span>
          </div>

          <div className="frame frame--phone">
            <div className="statusbar"><span>9:41</span><span>▮▮▮ 🔋</span></div>
            <div style={{ padding: '4px 12px 0' }}>
              <span className="big" style={{ fontSize: 21 }}>Trends</span>
              <div className="row gap6 wrap" style={{ margin: '10px 0' }}>
                <span className="chip on"><span className="dot"></span>Weight</span>
                <span className="chip on"><span className="dot" style={{ background: 'var(--accent-2)' }}></span>Calories</span>
                <span className="chip"><span className="dot" style={{ background: '#000' }}></span>Sleep</span>
                <span className="chip">＋</span>
              </div>
              <div className="card" style={{ padding: 8 }}>
                <ResponsiveContainer width="100%" height={150}>
                  <LineChart data={chartData.slice(-30)} margin={{ top: 4, right: 4, bottom: 4, left: 0 }}>
                    <Line type="monotone" dataKey="weight" stroke="var(--accent)" strokeWidth={2.4} dot={false} />
                    <Line type="monotone" dataKey="calories" stroke="var(--accent-2)" strokeWidth={2.4} dot={false} opacity={0.85} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <span className="seg" style={{ marginTop: 10, display: 'inline-flex' }}>
                <span>1M</span><span className="on">3M</span><span>1Y</span><span>All</span>
              </span>
              <div className="card" style={{ marginTop: 10, padding: 9 }}>
                <span className="note">↓ 2.1kg this month</span>
              </div>
            </div>
            <div className="tabbar" style={{ marginTop: 12 }}>
              <span className="ti"><b>▦</b>Home</span>
              <span className="ti on"><b>📈</b>Trends</span>
              <span className="ti"><b>＋</b>Log</span>
              <span className="ti"><b>📷</b>Photos</span>
              <span className="ti"><b>⚙</b>More</span>
            </div>
          </div>

          <div className="callout">
            <span className="arr">↑</span>
            <span className="note t2">Insights written in plain words, not just numbers.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
