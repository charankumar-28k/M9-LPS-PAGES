import { useState } from 'react';
import CountUp from 'react-countup';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

export default function DonutChart({ data }) {
  const [hidden, setHidden] = useState([]);
  const [active, setActive] = useState(null);
  const visible = data.filter((d) => !hidden.includes(d.name));
  const total = visible.reduce((a, d) => a + d.value, 0) || 1;
  const focus = visible.find((d) => d.name === active) || visible[0];
  const pct = focus ? Math.round((focus.value / total) * 100) : 0;

  const toggle = (name) =>
    setHidden((h) => (h.includes(name) ? h.filter((x) => x !== name) : visible.length > 1 ? [...h, name] : h));

  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="relative h-44 w-44 flex-none">
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={visible} dataKey="value" nameKey="name" innerRadius={60} outerRadius={80} paddingAngle={3}
              stroke="none" startAngle={90} endAngle={-270} animationDuration={1300}
              onMouseEnter={(d) => setActive(d.name)} onMouseLeave={() => setActive(null)}
            >
              {visible.map((d) => <Cell key={d.name} fill={d.color} />)}
            </Pie>
            <Tooltip formatter={(v, n) => [`${Math.round((v / total) * 100)}%`, n]} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="text-2xl font-semibold"><CountUp end={pct} suffix="%" duration={0.9} preserveValue /></p>
            <p className="max-w-[80px] text-[11px] text-muted">{focus?.name}</p>
          </div>
        </div>
      </div>
      <ul className="space-y-2">
        {data.map((d) => (
          <li key={d.name}>
            <button onClick={() => toggle(d.name)} className={`flex items-center gap-2 text-sm transition-opacity ${hidden.includes(d.name) ? 'opacity-40' : ''}`}>
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />
              {d.name} <span className="text-muted">· {d.value}%</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
