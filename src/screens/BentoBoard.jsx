import { useState } from 'react';
import { sampleData, getDateRange, getLatestEntry } from '../data/sampleData';
import RingChart from '../components/RingChart';
import BarSparkline from '../components/BarSparkline';
import SleepBar from '../components/SleepBar';
import SparklineChart from '../components/SparklineChart';
import MetricCard from '../components/MetricCard';

export default function BentoBoard({ onTabChange }) {
  const [range, setRange] = useState('1M');
  const latest = getLatestEntry();
  const rangeData = getDateRange(range);
  const stepData = rangeData.slice(-7).map(d => d.steps);
  const calPct = Math.round((latest.calories / 2200) * 100);
  const firstWeight = rangeData[0]?.weight || 86;
  const weightChange = (latest.weight - firstWeight).toFixed(1);
  const weeklyWeightData = rangeData.map(d => ({ date: d.date, weight: d.weight }));

  const sleepH = Math.floor(latest.sleep);
  const sleepM = Math.round((latest.sleep - sleepH) * 60);
  const activity = latest.activity;

  return (
    <div className="canvas">
      <div className="stage-layout">
        {/* DESKTOP */}
        <div className="frame frame--desktop">
          <div className="winbar"><i/><i/><i/><span className="wtitle">my-tracker · home</span></div>
          <div className="row" style={{ gap: 0 }}>
            {/* Left nav rail */}
            <div className="lrail" style={{ borderRight: '2px solid var(--line)', width: 62 }}>
              <div className="ic on" onClick={() => onTabChange('0')}>▦</div>
              <div className="ic" onClick={() => onTabChange('1')}>📈</div>
              <div className="ic" onClick={() => onTabChange('2')}>📓</div>
              <div className="ic" onClick={() => onTabChange('3')}>📷</div>
              <div className="ic" onClick={() => onTabChange('4')}>🔌</div>
              <div className="ic" style={{ marginTop: 'auto' }}>⚙</div>
            </div>
            {/* Main content */}
            <div className="grow" style={{ padding: '16px 18px' }}>
              <div className="row between center wrap gap8" style={{ marginBottom: 14 }}>
                <div className="row center gap8">
                  <span className="big" style={{ fontSize: 24, whiteSpace: 'nowrap' }}>Good morning, Alex</span>
                  <span className="handlabel">· Sat 31 May</span>
                </div>
                <div className="row center gap8">
                  <span className="seg">
                    {['1W','1M','3M','1Y'].map(r => (
                      <span key={r} className={range === r ? 'on' : ''} onClick={() => setRange(r)}>{r}</span>
                    ))}
                  </span>
                  <button className="btn" onClick={() => onTabChange('2')}>＋ Add data</button>
                  <button className="btn fill">⚙ Customize</button>
                </div>
              </div>

              {/* Bento Grid */}
              <div className="bento-grid">
                {/* Weight — wide */}
                <MetricCard label="Weight" wide>
                  <div className="row center gap8" style={{ alignItems: 'flex-end' }}>
                    <span className="big">{latest.weight}<span style={{ fontSize: 18 }}>kg</span></span>
                    <span className={parseFloat(weightChange) < 0 ? 'down' : 'up'}>
                      {parseFloat(weightChange) < 0 ? '▼' : '▲'} {Math.abs(weightChange)} kg / {range}
                    </span>
                  </div>
                  <SparklineChart data={weeklyWeightData} dataKey="weight" color="var(--accent)" height={64} />
                  <div className="row between">
                    <span className="dim" style={{ fontSize: 13 }}>goal 74kg</span>
                    <span className="dim" style={{ fontSize: 13 }}>··· target line</span>
                  </div>
                </MetricCard>

                {/* Calories ring */}
                <MetricCard label="Calories">
                  <div className="row center gap8">
                    <RingChart value={latest.calories} max={2200} />
                    <div className="col gap6" style={{ fontSize: 13 }}>
                      <span><b>P</b> {latest.protein}g</span>
                      <span><b>C</b> {latest.carbs}g</span>
                      <span><b>F</b> {latest.fat}g</span>
                    </div>
                  </div>
                </MetricCard>

                {/* Steps */}
                <MetricCard label="Steps">
                  <div className="big" style={{ fontSize: 26 }}>{latest.steps.toLocaleString()}</div>
                  <BarSparkline data={stepData} height={46} />
                </MetricCard>

                {/* Activity — wide */}
                <div className="card alt span2">
                  <span className="dragdots">⠿</span>
                  <div className="row between center">
                    <div className="k">Latest activity · Strava</div>
                    <span className="chip"><span className="dot"></span>auto-synced</span>
                  </div>
                  {activity ? (
                    <div className="row gap8" style={{ marginTop: 6 }}>
                      <div className="map" style={{ width: 150, height: 78 }}></div>
                      <div className="col gap6">
                        <span className="b" style={{ fontSize: 18 }}>Morning {activity.type}</span>
                        <div className="row gap16">
                          <span><b>{activity.distance}</b> km</span>
                          {activity.pace && <span><b>{activity.pace}</b> /km</span>}
                          <span><b>{activity.heartRate}</b> bpm</span>
                        </div>
                        <span className="dim" style={{ fontSize: 13 }}>today · {activity.time}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="row gap8" style={{ marginTop: 6 }}>
                      <div className="map" style={{ width: 150, height: 78 }}></div>
                      <div className="col gap6">
                        <span className="b" style={{ fontSize: 18 }}>Morning Run</span>
                        <div className="row gap16">
                          <span><b>8.2</b> km</span>
                          <span><b>4:58</b> /km</span>
                          <span><b>148</b> bpm</span>
                        </div>
                        <span className="dim" style={{ fontSize: 13 }}>today · 06:14</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Sleep */}
                <MetricCard label="Sleep">
                  <div className="big" style={{ fontSize: 26 }}>{sleepH}h {sleepM}m</div>
                  <SleepBar
                    deep={latest.sleepDeep}
                    rem={latest.sleepRem}
                    light={latest.sleepLight}
                    awake={latest.sleepAwake}
                  />
                </MetricCard>

                {/* HRV */}
                <MetricCard label="HRV">
                  <div className="big" style={{ fontSize: 26 }}>{latest.hrv}<span style={{ fontSize: 15 }}>ms</span></div>
                  <SparklineChart
                    data={rangeData.slice(-14).map(d => ({ date: d.date, hrv: d.hrv }))}
                    dataKey="hrv"
                    color="var(--accent)"
                    height={30}
                  />
                </MetricCard>

                {/* Progress photo */}
                <MetricCard label="Progress photo">
                  <div className="ph" style={{ height: 88 }}><span>latest · 28 May</span></div>
                  <button className="btn ghost" style={{ marginTop: 8, width: '100%', justifyContent: 'center' }} onClick={() => onTabChange('3')}>
                    compare ↔
                  </button>
                </MetricCard>

                {/* Resting HR */}
                <MetricCard label="Resting HR">
                  <div className="big" style={{ fontSize: 26 }}>{latest.restingHR}<span style={{ fontSize: 15 }}>bpm</span></div>
                  <SparklineChart
                    data={rangeData.slice(-14).map(d => ({ date: d.date, hr: d.restingHR }))}
                    dataKey="hr"
                    color="var(--ink)"
                    height={30}
                  />
                </MetricCard>

                {/* Waist */}
                <MetricCard label="Waist">
                  <div className="big" style={{ fontSize: 26 }}>84<span style={{ fontSize: 15 }}>cm</span></div>
                  <span className="down" style={{ fontSize: 14 }}>▼ 3cm since Jan</span>
                </MetricCard>

                {/* Add tile */}
                <div className="addtile">＋ add any metric</div>
              </div>
            </div>
          </div>
        </div>

        {/* Annotations + phone */}
        <div className="col" style={{ width: 330, gap: 26 }}>
          <div className="callout">
            <span className="arr">↖</span>
            <span className="note">Every card is drag-to-move & resize. Hide what you don't care about.</span>
          </div>

          <div className="frame frame--phone">
            <div className="statusbar"><span>9:41</span><span>▮▮▮ 🔋</span></div>
            <div style={{ padding: '4px 12px 0' }}>
              <div className="row between center">
                <span className="big" style={{ fontSize: 21 }}>Home</span>
                <span className="btn" style={{ padding: '3px 10px' }}>⚙</span>
              </div>
              <div className="col" style={{ gap: 10, marginTop: 10 }}>
                <div className="card">
                  <div className="k">Weight</div>
                  <div className="row between center">
                    <span className="big" style={{ fontSize: 26 }}>{latest.weight}kg</span>
                    <SparklineChart
                      data={rangeData.slice(-7).map(d => ({ w: d.weight }))}
                      dataKey="w"
                      color="var(--accent)"
                      height={28}
                    />
                  </div>
                </div>
                <div className="card">
                  <div className="row between center">
                    <div>
                      <div className="k">Calories</div>
                      <span className="b">{latest.calories.toLocaleString()} / 2,200</span>
                    </div>
                    <RingChart value={latest.calories} max={2200} size={54} />
                  </div>
                </div>
                <div className="card alt">
                  <div className="k">Strava · Morning {activity?.type || 'Run'}</div>
                  <div className="row between center">
                    <span className="b">{activity?.distance || '8.2'} km</span>
                    <span className="dim">{activity?.pace || '4:58'}/km</span>
                  </div>
                </div>
                <div className="row gap8">
                  <div className="card grow">
                    <div className="k">Sleep</div>
                    <span className="b">{sleepH}h{sleepM}m</span>
                  </div>
                  <div className="card grow">
                    <div className="k">HRV</div>
                    <span className="b">{latest.hrv}ms</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="tabbar" style={{ marginTop: 12 }}>
              <span className="ti on"><b>▦</b>Home</span>
              <span className="ti"><b>📈</b>Trends</span>
              <span className="ti"><b>＋</b>Log</span>
              <span className="ti"><b>📷</b>Photos</span>
              <span className="ti"><b>⚙</b>More</span>
            </div>
          </div>

          <div className="callout">
            <span className="arr">↑</span>
            <span className="note t2">Same cards reflow to one column on phone.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
