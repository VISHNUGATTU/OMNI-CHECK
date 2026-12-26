import React, { useState } from 'react';

/**
 * AreaTelemetryChart — Responsive interactive SVG area chart styled in the
 * OMNI-CHECK Emerald / Burnished Amber / Carbon light editorial palette.
 */
export function AreaTelemetryChart({
  data = [],
  series = [
    { key: 'audits', label: 'Compliance Audits', color: '#059669' },
    { key: 'interviews', label: 'AI Interviews', color: '#D97706' },
  ],
  height = 240,
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  if (!data.length) return null;

  const width = 640;
  const pad = { top: 20, right: 20, bottom: 34, left: 40 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxVal = Math.max(
    10,
    ...data.flatMap((d) => series.map((s) => Number(d[s.key] || 0)))
  );
  const niceMax = Math.ceil(maxVal / 10) * 10;

  const xPos = (i) =>
    pad.left + (data.length === 1 ? plotW / 2 : (i / (data.length - 1)) * plotW);
  const yPos = (val) => pad.top + plotH - (val / niceMax) * plotH;

  const buildPath = (key) =>
    data
      .map((d, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i).toFixed(1)} ${yPos(d[key] || 0).toFixed(1)}`)
      .join(' ');

  const buildArea = (key) => {
    const line = buildPath(key);
    const lastX = xPos(data.length - 1).toFixed(1);
    const firstX = xPos(0).toFixed(1);
    const baseY = (pad.top + plotH).toFixed(1);
    return `${line} L ${lastX} ${baseY} L ${firstX} ${baseY} Z`;
  };

  const yTicks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="w-full relative">
      {/* Legend & Crisp Light Hover Pill */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex flex-wrap items-center gap-4">
          {series.map((s) => (
            <span key={s.key} className="inline-flex items-center gap-2 text-xs font-medium text-stone-600">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
              <span>{s.label}</span>
            </span>
          ))}
        </div>
        {hoveredIdx !== null && data[hoveredIdx] && (
          <div className="inline-flex items-center gap-3 px-3 py-1 rounded-lg bg-[#FAF9F6] border border-[#E7E4DC] text-[#141311] font-mono text-[11px] shadow-2xs">
            <span className="text-emerald-700 font-bold">{data[hoveredIdx].label}</span>
            {series.map((s) => (
              <span key={s.key}>
                {s.label.split(' ')[0]}: <strong>{data[hoveredIdx][s.key]}</strong>
              </span>
            ))}
          </div>
        )}
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
        <defs>
          {series.map((s) => (
            <linearGradient key={s.key} id={`area-grad-${s.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity="0.22" />
              <stop offset="100%" stopColor={s.color} stopOpacity="0.01" />
            </linearGradient>
          ))}
        </defs>

        {/* Horizontal Gridlines & Y Labels */}
        {yTicks.map((t) => {
          const y = pad.top + plotH * (1 - t);
          const val = Math.round(niceMax * t);
          return (
            <g key={t}>
              <line
                x1={pad.left}
                y1={y}
                x2={width - pad.right}
                y2={y}
                stroke="#E7E4DC"
                strokeDasharray={t === 0 ? undefined : '4 4'}
              />
              <text
                x={pad.left - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-stone-400 font-mono"
                fontSize="10"
              >
                {val}
              </text>
            </g>
          );
        })}

        {/* Area & Line Curves */}
        {series.map((s) => (
          <g key={s.key}>
            <path d={buildArea(s.key)} fill={`url(#area-grad-${s.key})`} />
            <path
              d={buildPath(s.key)}
              fill="none"
              stroke={s.color}
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        ))}

        {/* Interactive Hover Columns & Dots */}
        {data.map((d, i) => {
          const cx = xPos(i);
          const isHovered = hoveredIdx === i;
          return (
            <g
              key={d.label}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              {isHovered && (
                <line
                  x1={cx}
                  y1={pad.top}
                  x2={cx}
                  y2={pad.top + plotH}
                  stroke="#A8A29E"
                  strokeDasharray="3 3"
                />
              )}
              {series.map((s) => (
                <circle
                  key={s.key}
                  cx={cx}
                  cy={yPos(d[s.key] || 0)}
                  r={isHovered ? 5 : 3.2}
                  fill="#FFFFFF"
                  stroke={s.color}
                  strokeWidth="2.4"
                />
              ))}
              <text
                x={cx}
                y={height - 10}
                textAnchor="middle"
                className={`font-mono ${isHovered ? 'fill-[#141311] font-bold' : 'fill-stone-400'}`}
                fontSize="10.5"
              >
                {d.label}
              </text>
              <rect
                x={cx - plotW / (data.length * 2)}
                y={pad.top}
                width={plotW / data.length}
                height={plotH}
                fill="transparent"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/**
 * BarMetricChart — Crisp interactive vertical bar chart for mode & competency metrics.
 */
export function BarMetricChart({ data = [], height = 220 }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  if (!data.length) return null;

  const width = 520;
  const pad = { top: 22, right: 16, bottom: 34, left: 36 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const maxVal = Math.max(10, ...data.map((d) => Number(d.value || 0)));
  const niceMax = Math.ceil(maxVal / 20) * 20;
  const colW = plotW / data.length;
  const barW = Math.min(44, colW * 0.56);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
      {[0, 0.5, 1].map((t) => {
        const y = pad.top + plotH * (1 - t);
        return (
          <g key={t}>
            <line
              x1={pad.left}
              y1={y}
              x2={width - pad.right}
              y2={y}
              stroke="#E7E4DC"
              strokeDasharray={t === 0 ? undefined : '4 4'}
            />
            <text x={pad.left - 8} y={y + 4} textAnchor="end" className="fill-stone-400 font-mono" fontSize="10">
              {Math.round(niceMax * t)}
            </text>
          </g>
        );
      })}

      {data.map((d, i) => {
        const val = Number(d.value || 0);
        const h = Math.max(4, (val / niceMax) * plotH);
        const x = pad.left + i * colW + (colW - barW) / 2;
        const y = pad.top + plotH - h;
        const isHovered = hoveredIdx === i;

        return (
          <g
            key={d.label}
            onMouseEnter={() => setHoveredIdx(i)}
            onMouseLeave={() => setHoveredIdx(null)}
            className="cursor-pointer"
          >
            <rect
              x={x}
              y={y}
              width={barW}
              height={h}
              rx="8"
              fill={d.color || '#059669'}
              opacity={hoveredIdx === null || isHovered ? 1 : 0.52}
              className="transition-opacity duration-200"
            />
            <text
              x={x + barW / 2}
              y={y - 6}
              textAnchor="middle"
              className="fill-[#141311] font-mono font-bold"
              fontSize="10.5"
            >
              {d.display || val}
            </text>
            <text
              x={x + barW / 2}
              y={height - 10}
              textAnchor="middle"
              className="fill-stone-500 font-mono"
              fontSize="10"
            >
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/**
 * DonutBreakdownChart — Precision ring chart with center KPI and aligned legend.
 */
export function DonutBreakdownChart({ segments = [], centerValue = '100%', centerLabel = 'TOTAL' }) {
  const total = Math.max(
    1,
    segments.reduce((sum, s) => sum + Number(s.value || 0), 0)
  );
  const r = 52;
  const circ = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-36 h-36 shrink-0">
        <svg viewBox="0 0 132 132" className="w-full h-full -rotate-90">
          <circle cx="66" cy="66" r={r} stroke="#F4F1EA" strokeWidth="14" fill="none" />
          {segments.map((seg) => {
            const frac = (seg.value || 0) / total;
            const dash = frac * circ;
            const currentOffset = offset;
            offset += dash;
            return (
              <circle
                key={seg.label}
                cx="66"
                cy="66"
                r={r}
                stroke={seg.color}
                strokeWidth="14"
                strokeDasharray={`${dash} ${circ - dash}`}
                strokeDashoffset={-currentOffset}
                strokeLinecap="butt"
                fill="none"
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-display font-extrabold text-xl text-[#141311] leading-none">
            {centerValue}
          </span>
          <span className="font-mono text-[9.5px] uppercase tracking-wider text-stone-500 mt-1">
            {centerLabel}
          </span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2.5">
        {segments.map((seg) => {
          const pct = Math.round(((seg.value || 0) / total) * 100);
          return (
            <div key={seg.label} className="flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: seg.color }} />
                <span className="text-stone-700 font-medium truncate">{seg.label}</span>
              </div>
              <div className="font-mono font-semibold text-[#141311] shrink-0">
                {seg.value} <span className="text-stone-400">({pct}%)</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
