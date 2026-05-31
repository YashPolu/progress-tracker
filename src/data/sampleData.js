// Generate 90 days of realistic fitness data
function generateData() {
  const entries = [];
  const today = new Date(2026, 4, 31); // May 31, 2026

  for (let i = 89; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];

    const progress = (89 - i) / 89;
    const weightBase = 86 - (7.6 * progress);
    // Use seeded noise to keep data consistent between renders
    const seed = i * 137.5;
    const noise1 = (Math.sin(seed) * 0.4);
    const weight = Math.round((weightBase + noise1) * 10) / 10;

    const calBase = 1950;
    const calNoise = Math.floor(Math.sin(seed * 1.3) * 300);
    const calories = calBase + calNoise;

    const sleepBase = 7.2;
    const sleepNoise = Math.sin(seed * 0.7) * 0.8;
    const sleepHours = Math.max(5, Math.round((sleepBase + sleepNoise) * 10) / 10);
    const sleepDeep = Math.round(sleepHours * 0.2 * 10) / 10;
    const sleepRem = Math.round(sleepHours * 0.35 * 10) / 10;
    const sleepLight = Math.round(sleepHours * 0.35 * 10) / 10;
    const sleepAwake = Math.round(sleepHours * 0.1 * 10) / 10;

    const hrvBase = 52 + (10 * progress);
    const hrvNoise = Math.sin(seed * 1.9) * 6;
    const hrv = Math.max(35, Math.round(hrvBase + hrvNoise));

    const stepsBase = 9000;
    const stepsNoise = Math.floor(Math.sin(seed * 2.1) * 3000);
    const steps = Math.max(4000, stepsBase + stepsNoise);

    const hrBase = 65 - (8 * progress);
    const hrNoise = Math.sin(seed * 0.9) * 2;
    const restingHR = Math.round(hrBase + hrNoise);

    const activitySeed = Math.abs(Math.sin(seed * 3.1));
    const activityTypes = ['Run', 'Ride', 'Swim', 'Rest', 'Rest', 'Walk'];
    const activityType = activityTypes[Math.floor(activitySeed * activityTypes.length)];
    const activityDistance = activityType !== 'Rest' ? Math.round((4 + activitySeed * 12) * 10) / 10 : null;

    const protein = Math.round(calories * 0.3 / 4);
    const carbs = Math.round(calories * 0.4 / 4);
    const fat = Math.round(calories * 0.3 / 9);

    const moods = ['great', 'good', 'fine', 'ok', 'tired'];
    const mood = moods[Math.floor(activitySeed * moods.length)];

    entries.push({
      date: dateStr,
      weight,
      calories,
      protein,
      carbs,
      fat,
      sleep: sleepHours,
      sleepDeep,
      sleepRem,
      sleepLight,
      sleepAwake,
      hrv,
      steps,
      restingHR,
      activity: activityType !== 'Rest' ? {
        type: activityType,
        distance: activityDistance,
        duration: Math.round(activityDistance * (activityType === 'Run' ? 5.2 : activityType === 'Ride' ? 2.1 : 3.5)),
        heartRate: Math.round(130 + activitySeed * 30),
        pace: activityType === 'Run' ? `${Math.floor(4 + activitySeed * 1.5)}:${String(Math.floor(activitySeed * 59)).padStart(2,'0')}` : null,
        time: `06:${String(Math.floor(activitySeed * 59)).padStart(2, '0')}`,
      } : null,
      mood,
      energy: Math.floor(2 + activitySeed * 3),
      note: '',
    });
  }

  return entries;
}

export const sampleData = generateData();

export const measurements = {
  waist: { start: 90, current: 84, unit: 'cm', delta: -6 },
  chest: { start: 104, current: 102, unit: 'cm', delta: -2 },
  arm: { start: 36, current: 37, unit: 'cm', delta: +1 },
  thigh: { start: 61, current: 58, unit: 'cm', delta: -3 },
};

export const photoTimeline = [
  { date: '2026-01-05', weight: 86.0, label: 'Start', view: 'front' },
  { date: '2026-01-26', weight: 84.8, label: 'Wk 3', view: 'front' },
  { date: '2026-02-16', weight: 83.2, label: 'Feb', view: 'front' },
  { date: '2026-03-09', weight: 81.8, label: 'Mar', view: 'front' },
  { date: '2026-04-06', weight: 80.2, label: 'Apr', view: 'front' },
  { date: '2026-05-04', weight: 79.0, label: 'May 4', view: 'front' },
  { date: '2026-05-28', weight: 78.4, label: 'Latest', view: 'front' },
];

export const getLatestEntry = () => sampleData[sampleData.length - 1];

export const getRecentEntries = (days = 30) => sampleData.slice(-days);

export const getDateRange = (range) => {
  switch(range) {
    case '1W': return sampleData.slice(-7);
    case '1M': return sampleData.slice(-30);
    case '3M': return sampleData.slice(-90);
    case '1Y': return sampleData;
    default: return sampleData.slice(-30);
  }
};
