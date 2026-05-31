import { LineChart, Line, ResponsiveContainer, Tooltip } from 'recharts';

export default function SparklineChart({ data, dataKey, color, height = 50 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
        <Line
          type="monotone"
          dataKey={dataKey}
          stroke={color || 'var(--accent)'}
          strokeWidth={2.4}
          dot={false}
          strokeLinecap="round"
        />
        <Tooltip
          contentStyle={{
            background: 'var(--card)',
            border: '2px solid var(--line)',
            borderRadius: '8px',
            fontFamily: 'Gaegu, sans-serif',
            fontSize: '14px',
          }}
          formatter={(v) => [Math.round(v * 10) / 10, dataKey]}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
