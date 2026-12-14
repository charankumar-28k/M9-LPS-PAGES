import { Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { compactInr, inr } from '../../utils/format.js';

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-lg bg-ink px-3 py-2 text-xs text-white shadow-lg">
      <p className="mb-1 font-semibold">{label}</p>
      <p>Current: {inr(d.current)}</p>
      <p className="text-white/70">Previous: {inr(d.previous)}</p>
    </div>
  );
}

export default function RevenueChart({ data, animationKey }) {
  return (
    <div className="h-72 w-full" key={animationKey}>
      <ResponsiveContainer>
        <ComposedChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="goldArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C5A46D" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#C5A46D" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#EAE5DC" strokeDasharray="3 4" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={false} tickLine={false} />
          <YAxis tickFormatter={compactInr} tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={false} tickLine={false} width={56} />
          <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#C5A46D', strokeOpacity: 0.4 }} />
          <Area type="monotone" dataKey="current" stroke="none" fill="url(#goldArea)" animationDuration={1800} animationBegin={400} />
          <Line type="monotone" dataKey="previous" stroke="#7655B5" strokeWidth={2} strokeDasharray="5 5" strokeOpacity={0.6} dot={false} animationDuration={1400} />
          <Line
            type="monotone" dataKey="current" stroke="#C5A46D" strokeWidth={3}
            dot={{ r: 4, fill: '#fff', stroke: '#C5A46D', strokeWidth: 2.5 }}
            activeDot={{ r: 6, fill: '#C5A46D' }} animationDuration={1600}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
