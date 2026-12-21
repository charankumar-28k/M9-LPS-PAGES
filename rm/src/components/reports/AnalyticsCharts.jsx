import { useState } from 'react';

export function DonutChart({
  data = [], // [{ label, value, color }]
  centerLabel = 'Total',
  centerValue = '0',
  onSliceClick,
  activeLabel = '',
}) {
  const [hovered, setHovered] = useState(null);
  const total = data.reduce((sum, d) => sum + (Number(d.value) || 0), 0);

  if (total === 0) {
    return (
      <div className="h-52 flex items-center justify-center text-[13px] text-[#777777]">
        No data available for the selected filters.
      </div>
    );
  }

  const size = 180;
  const strokeWidth = 26;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulative = 0;
  const slices = data
    .filter((d) => d.value > 0)
    .map((d) => {
      const pct = d.value / total;
      const dashLength = pct * circumference;
      const dashOffset = -cumulative * circumference;
      cumulative += pct;
      return { ...d, pct, dashLength, dashOffset };
    });

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="#F3EFE7"
            strokeWidth={strokeWidth}
          />
          {slices.map((s) => {
            const isSelected = activeLabel && activeLabel === s.label;
            const isHovered = hovered?.label === s.label;
            return (
              <circle
                key={s.label}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="transparent"
                stroke={s.color}
                strokeWidth={isHovered || isSelected ? strokeWidth + 4 : strokeWidth}
                strokeDasharray={`${s.dashLength} ${circumference}`}
                strokeDashoffset={s.dashOffset}
                className="cursor-pointer transition-all duration-150"
                onMouseEnter={() => setHovered(s)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => onSliceClick?.(s.label)}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
          <span className="text-[11px] font-medium text-[#777777] truncate max-w-full">
            {hovered ? hovered.label : centerLabel}
          </span>
          <span className="text-[20px] font-semibold text-[#292929] tabular-nums">
            {hovered ? hovered.value : centerValue}
          </span>
          {hovered && (
            <span className="text-[11px] font-medium text-[#C5A46D]">
              {Math.round(hovered.pct * 100)}%
            </span>
          )}
        </div>
      </div>

      <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-52 overflow-y-auto pr-1">
        {data.map((d) => {
          const pct = total > 0 ? Math.round((d.value / total) * 100) : 0;
          const isSelected = activeLabel && activeLabel === d.label;
          return (
            <button
              key={d.label}
              type="button"
              onClick={() => onSliceClick?.(d.label)}
              className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-left text-[12px] border transition-colors ${
                isSelected
                  ? 'bg-[#FAF6EE] border-[#C5A46D]'
                  : 'bg-white border-[#E8E0D2]/60 hover:bg-[#FAF8F4]'
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: d.color }}
                />
                <span className="truncate text-[#292929] font-medium">{d.label}</span>
              </span>
              <span className="text-[#777777] tabular-nums shrink-0">
                {d.value} ({pct}%)
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function HorizontalBarChart({
  data = [], // [{ label, value, color?, subLabel? }]
  valueFormatter = (v) => String(v),
  onBarClick,
  activeLabel = '',
}) {
  const total = data.reduce((sum, d) => sum + (Number(d.value) || 0), 0);
  const maxVal = Math.max(1, ...data.map((d) => Number(d.value) || 0));

  if (data.length === 0) {
    return (
      <div className="h-44 flex items-center justify-center text-[13px] text-[#777777]">
        No records available for the selected filters.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {data.map((d) => {
        const pctOfMax = Math.round(((Number(d.value) || 0) / maxVal) * 100);
        const pctOfTotal = total > 0 ? Math.round(((Number(d.value) || 0) / total) * 100) : 0;
        const isSelected = activeLabel && activeLabel === d.label;
        return (
          <button
            key={d.label}
            type="button"
            onClick={() => onBarClick?.(d.label)}
            className={`w-full text-left flex flex-col gap-1 p-1.5 rounded-lg transition-colors ${
              isSelected ? 'bg-[#FAF6EE] ring-1 ring-[#C5A46D]' : 'hover:bg-[#FAF8F4]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-[13px]">
              <span className="font-medium text-[#292929] truncate">{d.label}</span>
              <span className="text-[#777777] tabular-nums shrink-0">
                <strong className="text-[#292929]">{valueFormatter(d.value)}</strong>{' '}
                <span className="text-[11px]">({d.subLabel ?? `${pctOfTotal}%`})</span>
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-[#F3EFE7] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${d.value > 0 ? Math.max(4, pctOfMax) : 0}%`,
                  backgroundColor: d.color || '#C5A46D',
                }}
              />
            </div>
          </button>
        );
      })}
    </div>
  );
}

export function VerticalBarChart({
  data = [], // [{ label, value, secondaryValue?, color? }]
  primaryLabel = 'Count',
  secondaryLabel = '',
  valueFormatter = (v) => String(v),
  primaryColor = '#C5A46D',
  secondaryColor = '#2E9D70',
  onBarClick,
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const maxVal = Math.max(
    1,
    ...data.map((d) => Math.max(Number(d.value) || 0, Number(d.secondaryValue) || 0))
  );

  if (data.length === 0) {
    return (
      <div className="h-52 flex items-center justify-center text-[13px] text-[#777777]">
        No data available.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {secondaryLabel && (
        <div className="flex items-center gap-4 text-[11px] text-[#777777]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: primaryColor }} />
            {primaryLabel}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: secondaryColor }} />
            {secondaryLabel}
          </span>
        </div>
      )}
      <div className="h-48 flex items-end gap-2 sm:gap-3 pt-6 pb-2 border-b border-[#E8E0D2] overflow-x-auto">
        {data.map((d, idx) => {
          const h1 = Math.round(((Number(d.value) || 0) / maxVal) * 100);
          const h2 = secondaryLabel
            ? Math.round(((Number(d.secondaryValue) || 0) / maxVal) * 100)
            : 0;
          const isHov = hoveredIdx === idx;
          return (
            <div
              key={d.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onClick={() => onBarClick?.(d.label)}
              className="flex-1 min-w-[44px] h-full flex flex-col justify-end items-center relative cursor-pointer group"
            >
              {isHov && (
                <div className="absolute -top-6 z-10 px-2 py-0.5 rounded bg-[#292929] text-white text-[10px] whitespace-nowrap shadow">
                  {d.label}: {valueFormatter(d.value)}
                  {secondaryLabel ? ` / ${valueFormatter(d.secondaryValue || 0)}` : ''}
                </div>
              )}
              <div className="w-full flex items-end justify-center gap-1 h-full">
                <div
                  className="w-full max-w-[22px] rounded-t-md transition-all duration-200 group-hover:opacity-85"
                  style={{
                    height: `${d.value > 0 ? Math.max(6, h1) : 2}%`,
                    backgroundColor: d.color || primaryColor,
                  }}
                />
                {secondaryLabel && (
                  <div
                    className="w-full max-w-[22px] rounded-t-md transition-all duration-200 group-hover:opacity-85"
                    style={{
                      height: `${d.secondaryValue > 0 ? Math.max(6, h2) : 2}%`,
                      backgroundColor: secondaryColor,
                    }}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto">
        {data.map((d) => (
          <span
            key={d.label}
            className="flex-1 min-w-[44px] text-center text-[11px] text-[#777777] truncate"
          >
            {d.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function LineTrendChart({
  data = [], // [{ label, value }]
  color = '#C5A46D',
  valueFormatter = (v) => String(v),
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  if (data.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-[13px] text-[#777777]">
        No trend data available.
      </div>
    );
  }

  const width = 520;
  const height = 180;
  const padX = 28;
  const padY = 20;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;
  const maxVal = Math.max(1, ...data.map((d) => Number(d.value) || 0));

  const points = data.map((d, i) => {
    const x =
      data.length === 1
        ? padX + plotW / 2
        : padX + (i / (data.length - 1)) * plotW;
    const y = padY + plotH - ((Number(d.value) || 0) / maxVal) * plotH;
    return { x, y, ...d };
  });

  const polylineStr = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaStr =
    points.length > 0
      ? `${points[0].x},${padY + plotH} ${polylineStr} ${points[points.length - 1].x},${padY + plotH}`
      : '';

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 overflow-visible">
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = padY + plotH * (1 - t);
          return (
            <line
              key={t}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              stroke="#E8E0D2"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
          );
        })}

        {points.length > 1 && (
          <polygon points={areaStr} fill={color} fillOpacity="0.12" />
        )}

        {points.length > 1 && (
          <polyline
            fill="none"
            stroke={color}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polylineStr}
          />
        )}

        {points.map((p, idx) => (
          <g
            key={p.label}
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
            className="cursor-pointer"
          >
            <circle
              cx={p.x}
              cy={p.y}
              r={hoveredIdx === idx ? 6 : 4}
              fill="#FFFFFF"
              stroke={color}
              strokeWidth="2.5"
            />
            <text
              x={p.x}
              y={height - 2}
              textAnchor="middle"
              fontSize="10"
              fill="#777777"
            >
              {p.label}
            </text>
            {hoveredIdx === idx && (
              <g>
                <rect
                  x={Math.min(width - 110, Math.max(4, p.x - 48))}
                  y={Math.max(2, p.y - 30)}
                  width="96"
                  height="22"
                  rx="6"
                  fill="#292929"
                />
                <text
                  x={Math.min(width - 62, Math.max(52, p.x))}
                  y={Math.max(16, p.y - 16)}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="600"
                  fill="#FFFFFF"
                >
                  {p.label}: {valueFormatter(p.value)}
                </text>
              </g>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}
