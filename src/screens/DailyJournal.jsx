import { useState, useMemo } from 'react';
import { sampleData } from '../data/sampleData';
import { useLocalStorage } from '../hooks/useLocalStorage';

const MOOD_EMOJIS = {
  great: '😀',
  good: '🙂',
  fine: '🙂',
  ok: '😐',
  tired: '😴',
};

function moodEmoji(m) {
  return MOOD_EMOJIS[m] || '😐';
}

function activityEmoji(a) {
  if (!a) return '🏃 Rest';
  const t = a.type;
  if (t === 'Run') return `🏃 ${t} ${a.distance}km`;
  if (t === 'Ride') return `🚴 ${t} ${a.distance}km`;
  if (t === 'Swim') return `🏊 ${t}`;
  if (t === 'Walk') return `🚶 ${t} ${a.distance}km`;
  return `🏃 ${t}`;
}

function calcStreak(entries) {
  const today = '2026-05-31';
  let streak = 0;
  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date));
  for (const e of sorted) {
    if (e.date <= today) streak++;
    else break;
  }
  return Math.min(streak, 18);
}

function LogModal({ onSave, onClose, existing }) {
  const latest = sampleData[sampleData.length - 1];
  const [form, setForm] = useState({
    weight: existing?.weight || latest.weight,
    calories: existing?.calories || latest.calories,
    mood: existing?.mood || 'good',
    energy: existing?.energy || 3,
    note: existing?.note || '',
    sleep: existing?.sleep || latest.sleep,
    steps: existing?.steps || latest.steps,
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const sleepH = Math.floor(form.sleep);
  const sleepM = Math.round((form.sleep - sleepH) * 60);

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h2>＋ Log today · Sat 31 May</h2>
        <div className="col gap8">
          <div className="field">
            Weight
            <input
              type="number"
              value={form.weight}
              step="0.1"
              onChange={e => set('weight', parseFloat(e.target.value))}
            />
            <span className="dim">kg</span>
          </div>
          <div className="field">
            Calories
            <input
              type="number"
              value={form.calories}
              step="10"
              onChange={e => set('calories', parseInt(e.target.value))}
            />
            <span className="dim">kcal</span>
          </div>
          <div className="field" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 6 }}>
            <span>Mood</span>
            <div className="mood-row" style={{ width: '100%' }}>
              {[['great','😀'],['good','🙂'],['ok','😐'],['tired','😴']].map(([m, e]) => (
                <button
                  key={m}
                  className={`mood-btn${form.mood === m ? ' on' : ''}`}
                  onClick={() => set('mood', m)}
                >{e} {m}</button>
              ))}
            </div>
          </div>
          <div className="field" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 6 }}>
            <span>Energy {form.energy}/5</span>
            <div className="energy-row">
              {[1,2,3,4,5].map(n => (
                <div
                  key={n}
                  className={`energy-pip${form.energy >= n ? ' on' : ''}`}
                  onClick={() => set('energy', n)}
                />
              ))}
            </div>
          </div>
          <div className="field">
            Sleep
            <span className="dim">{sleepH}h {sleepM}m · auto</span>
          </div>
          <div className="field">
            Steps
            <span className="dim">{form.steps.toLocaleString()} · auto</span>
          </div>
          <div className="field" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
            <span>📝 Note</span>
            <textarea
              className="modal"
              style={{ border: 'none', padding: 0, fontFamily: 'Gaegu, sans-serif', fontSize: 15, width: '100%', outline: 'none', background: 'transparent', resize: 'vertical', minHeight: 60 }}
              placeholder="How did it feel today?"
              value={form.note}
              onChange={e => set('note', e.target.value)}
            />
          </div>
        </div>
        <div className="row gap8" style={{ marginTop: 16 }}>
          <button className="btn fill grow" style={{ justifyContent: 'center' }} onClick={() => onSave(form)}>
            Save day ✓
          </button>
          <button className="btn" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

export default function DailyJournal() {
  const [entries, setEntries] = useLocalStorage('pt_entries', []);
  const [showModal, setShowModal] = useState(false);
  const [expandedDate, setExpandedDate] = useState(null);

  const streak = useMemo(() => calcStreak(entries), [entries]);

  const todayStr = '2026-05-31';
  const todayEntry = entries.find(e => e.date === todayStr);
  const latest = sampleData[sampleData.length - 1];

  // previous days from sample data
  const prevDays = sampleData.slice(-10, -1).reverse();

  const handleSave = (form) => {
    const newEntry = {
      date: todayStr,
      ...form,
    };
    setEntries(prev => {
      const filtered = prev.filter(e => e.date !== todayStr);
      return [...filtered, newEntry];
    });
    setShowModal(false);
  };

  const todayDisplay = todayEntry || latest;
  const sleepH = Math.floor(todayDisplay.sleep);
  const sleepM = Math.round((todayDisplay.sleep - sleepH) * 60);
  const activity = latest.activity;

  // Calendar for May 2026
  const daysInMay = 31;
  // May 1 2026 is a Friday (day 5, 0=Sun), so offset = 4 for Mon-first
  const firstDayOffset = 4; // Mon=0, Fri=4

  return (
    <div className="canvas">
      <div className="dir-head">
        <h1>C · Daily Journal</h1>
        <p>A logging habit first, dashboards second. Each day is a card — weight, food, mood — with synced data dropping in automatically.</p>
      </div>
      <div className="tagrow">
        <span className="tag on">Fast daily logging</span>
        <span className="tag on">Streaks &amp; habit</span>
        <span className="tag">Mixes manual + auto data</span>
        <span className="tag">Trends are secondary</span>
      </div>

      <div className="stage-layout">
        <div className="frame frame--desktop">
          <div className="winbar"><i/><i/><i/><span className="wtitle">my-tracker · journal</span></div>
          <div className="journal-layout">
            {/* Sidebar */}
            <div className="journal-sidebar">
              <div className="card center-t" style={{ padding: 10, marginBottom: 12 }}>
                <span className="note" style={{ fontSize: 26 }}>🔥 {streak} day streak</span>
              </div>
              <div className="k" style={{ marginBottom: 6 }}>May 2026</div>
              <div className="cal-grid">
                {['M','T','W','T','F','S','S'].map((d, i) => (
                  <span key={i} className="dim">{d}</span>
                ))}
                {/* Empty cells */}
                {Array.from({ length: firstDayOffset }).map((_, i) => <span key={`e${i}`}>·</span>)}
                {Array.from({ length: daysInMay }).map((_, i) => {
                  const day = i + 1;
                  const dateStr = `2026-05-${String(day).padStart(2, '0')}`;
                  const isToday = day === 31;
                  const isLogged = entries.some(e => e.date === dateStr);
                  return (
                    <div key={day} className={`cal-day${isToday ? ' today' : isLogged ? ' logged' : ''}`}>
                      {day}
                    </div>
                  );
                })}
              </div>
              <div className="dim" style={{ fontSize: 13, marginTop: 8 }}>● logged ○ missed</div>
            </div>

            {/* Main timeline */}
            <div className="journal-main">
              <div className="row between center" style={{ marginBottom: 12 }}>
                <span className="big" style={{ fontSize: 22 }}>Your days</span>
                <button className="btn fill" onClick={() => setShowModal(true)}>＋ Log today</button>
              </div>

              {/* Today card */}
              <div className="card alt" style={{ marginBottom: 14 }}>
                <div className="row between center">
                  <span className="b" style={{ fontSize: 19 }}>Today · Sat 31 May</span>
                  <span className="chip"><span className="dot"></span>3 auto-synced</span>
                </div>
                <div className="grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginTop: 10 }}>
                  <div className="field">Weight <span className="b">{todayDisplay.weight} kg</span></div>
                  <div className="field">Calories <span className="b">{todayDisplay.calories.toLocaleString()} ⌨</span></div>
                  <div className="field">Mood <span>{moodEmoji(todayDisplay.mood)} {todayDisplay.mood}</span></div>
                  <div className="field">Sleep <span className="b">{sleepH}h{sleepM}m ·auto</span></div>
                  <div className="field">Steps <span className="b">{todayDisplay.steps.toLocaleString()} ·auto</span></div>
                  <div className="field">Energy <span>{'▮'.repeat(todayDisplay.energy || 3)}{'▯'.repeat(5 - (todayDisplay.energy || 3))}</span></div>
                </div>
                <div className="row gap8" style={{ marginTop: 10 }}>
                  <div className="map" style={{ width: 120, height: 64 }}></div>
                  <div className="col gap6 grow">
                    <span className="b">Strava · Morning {activity?.type || 'Run'} — {activity?.distance || '8.2'}km</span>
                    <span className="dim" style={{ fontSize: 13 }}>pulled in automatically at 06:40</span>
                    <div className="ph" style={{ height: 38, width: 120 }}><span>＋ add photo</span></div>
                  </div>
                </div>
                {todayDisplay.note ? (
                  <div className="field" style={{ marginTop: 10, justifyContent: 'flex-start', color: 'var(--muted)' }}>
                    📝 "{todayDisplay.note}"
                  </div>
                ) : (
                  <div className="field" style={{ marginTop: 10, justifyContent: 'flex-start', color: 'var(--muted)' }}>
                    📝 note — "legs felt heavy but pushed through…"
                  </div>
                )}
              </div>

              {/* Previous days */}
              {prevDays.map((day, i) => {
                const dDate = new Date(day.date);
                const label = dDate.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
                const isExpanded = expandedDate === day.date;
                const dSleepH = Math.floor(day.sleep);
                const dSleepM = Math.round((day.sleep - dSleepH) * 60);
                return (
                  <div
                    key={day.date}
                    className="card"
                    style={{ marginBottom: 10, opacity: i > 6 ? 0.7 : 1 }}
                  >
                    <div
                      className="row between center"
                      onClick={() => setExpandedDate(isExpanded ? null : day.date)}
                      style={{ cursor: 'pointer' }}
                    >
                      <span className="b">{label}</span>
                      {i === 2 && <span className="chip" style={{ fontSize: 12 }}>📷 photo day</span>}
                      {i !== 2 && <span className="dim" style={{ fontSize: 13 }}>tap to expand</span>}
                    </div>
                    {!isExpanded && (
                      <div className="row gap16" style={{ marginTop: 4, fontSize: 15 }}>
                        <span>⚖ {day.weight}</span>
                        <span>🍽 {day.calories.toLocaleString()}</span>
                        <span>{moodEmoji(day.mood)} {day.mood}</span>
                        <span>{activityEmoji(day.activity)}</span>
                        <span>😴 {dSleepH}h{dSleepM}m</span>
                      </div>
                    )}
                    {isExpanded && (
                      <div style={{ marginTop: 8 }}>
                        <div className="grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                          <div className="field">Weight <span className="b">{day.weight} kg</span></div>
                          <div className="field">Calories <span className="b">{day.calories.toLocaleString()}</span></div>
                          <div className="field">Mood <span>{moodEmoji(day.mood)} {day.mood}</span></div>
                          <div className="field">Sleep <span className="b">{dSleepH}h{dSleepM}m</span></div>
                          <div className="field">Steps <span className="b">{day.steps.toLocaleString()}</span></div>
                          <div className="field">HRV <span className="b">{day.hrv}ms</span></div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Phone + notes */}
        <div className="col" style={{ width: 330, gap: 26 }}>
          <div className="callout">
            <span className="arr">↖</span>
            <span className="note">Synced data (sleep, runs) auto-fills — you only type what's manual.</span>
          </div>

          <div className="frame frame--phone">
            <div className="statusbar"><span>9:41</span><span>▮▮▮ 🔋</span></div>
            <div style={{ padding: '4px 12px 0' }}>
              <div className="row between center">
                <span className="big" style={{ fontSize: 21 }}>Today</span>
                <span className="note" style={{ fontSize: 18 }}>🔥{streak}</span>
              </div>
              <div className="col" style={{ gap: 9, marginTop: 10 }}>
                <div className="field">Weight <span className="b">{latest.weight} kg ⌨</span></div>
                <div className="field">Calories <span className="b">{latest.calories.toLocaleString()} ⌨</span></div>
                <div className="field">Mood <span>😀 😐 😟</span></div>
                <div className="card" style={{ padding: 8 }}>
                  <span className="b">Strava · {activity?.type || 'Run'} {activity?.distance || '8.2'}km</span>
                  <div className="dim" style={{ fontSize: 12 }}>auto</div>
                </div>
                <div className="ph" style={{ height: 60 }}><span>＋ progress photo</span></div>
              </div>
              <button className="btn fill" style={{ width: '100%', justifyContent: 'center', marginTop: 12 }}>
                Save day ✓
              </button>
            </div>
            <div className="tabbar" style={{ marginTop: 12 }}>
              <span className="ti"><b>▦</b>Home</span>
              <span className="ti"><b>📈</b>Trends</span>
              <span className="ti on"><b>＋</b>Log</span>
              <span className="ti"><b>📷</b>Photos</span>
              <span className="ti"><b>⚙</b>More</span>
            </div>
          </div>

          <div className="callout">
            <span className="arr">↑</span>
            <span className="note t2">One-thumb logging in under 20 seconds.</span>
          </div>
        </div>
      </div>

      {showModal && (
        <LogModal
          onSave={handleSave}
          onClose={() => setShowModal(false)}
          existing={todayEntry}
        />
      )}
    </div>
  );
}
