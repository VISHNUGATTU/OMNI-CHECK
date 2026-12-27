import React, { useState } from 'react';

const PALETTE = [
  '#059669', // Emerald
  '#D97706', // Burnished Gold
  '#141311', // Carbon
  '#0D9488', // Teal
  '#E11D48', // Rose
  '#047857', // Forest
  '#B45309', // Deep Amber
  '#57534E', // Warm Stone
];

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function buildArcPath(cx, cy, rOuter, rInner, startAngle, endAngle) {
  const sweep = Math.min(359.99, Math.max(0.1, endAngle - startAngle));
  const largeArc = sweep > 180 ? 1 : 0;
  const p1 = polarToCartesian(cx, cy, rOuter, startAngle);
  const p2 = polarToCartesian(cx, cy, rOuter, startAngle + sweep);

  if (rInner <= 0) {
    return `M ${cx} ${cy} L ${p1.x} ${p1.y} A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${p2.x} ${p2.y} Z`;
  }
  const p3 = polarToCartesian(cx, cy, rInner, startAngle + sweep);
  const p4 = polarToCartesian(cx, cy, rInner, startAngle);
  return `M ${p1.x} ${p1.y} A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${p2.x} ${p2.y} L ${p3.x} ${p3.y} A ${rInner} ${rInner} 0 ${largeArc} 0 ${p4.x} ${p4.y} Z`;
}

function truncateLabel(str, max = 14) {
  const s = String(str || '');
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}

export default function InteractiveAnalyticsPlotter({
  data = [],
  graphType = 'bar',
  unitSuffix = '',
  emptyText = 'No live records match the current filter yet.',
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const safeData = (data || []).map((d, idx) => ({
    label: String(d.label || `Item ${idx + 1}`),
    value: Number(d.value) || 0,
    secondary: d.secondary !== undefined ? Number(d.secondary) || 0 : undefined,
    secondaryLabel: d.secondaryLabel || 'Completed',
    meta: d.meta || '',
    color: d.color || PALETTE[idx % PALETTE.length],
  }));

  const total = safeData.reduce((acc, d) => acc + d.value, 0);
  const maxVal = Math.max(
    1,
    ...safeData.map((d) => Math.max(d.value, d.secondary !== undefined ? d.secondary : 0))
  );

  if (safeData.length === 0) {
    return (
      <div className="h-72 rounded-2xl border border-dashed border-[#D6D1C4] bg-[#FAF9F6] flex items-center justify-center p-6 text-center text-xs text-stone-500">
        {emptyText}
      </div>
    );
  }

  const activeItem = hoveredIdx !== null ? safeData[hoveredIdx] : null;

  const hoverBanner = (
    <div className="min-h-[30px] flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC] text-xs mb-3">
      {activeItem ? (
        <>
          <span className="inline-flex items-center gap-2 font-bold text-[#141311] truncate">
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0"
              style={{ backgroundColor: activeItem.color }}
            />
            <span className="truncate">{activeItem.label}</span>
          </span>
          <span className="font-mono font-extrabold text-emerald-800 shrink-0">
            {activeItem.value}
            {unitSuffix}
            {activeItem.secondary !== undefined
              ? ` • ${activeItem.secondaryLabel}: ${activeItem.secondary}${unitSuffix}`
              : total > 0 && !unitSuffix
              ? ` (${Math.round((activeItem.value / total) * 100)}%)`
              : ''}
            {activeItem.meta ? ` • ${activeItem.meta}` : ''}
          </span>
        </>
      ) : (
        <span className="font-mono text-[10.5px] text-stone-500">
          Hover any point, bar, or segment to inspect exact real-time metrics • Total:{' '}
          <strong className="text-[#141311]">
            {total}
            {unitSuffix}
          </strong>
        </span>
      )}
    </div>
  );

  // ------------------------------------------------------------------
  // 1. VERTICAL BAR CHART (supports grouped secondary series)
  // ------------------------------------------------------------------
  if (graphType === 'bar') {
    const W = 680;
    const H = 260;
    const padL = 44;
    const padR = 20;
    const padT = 22;
    const padB = 50;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;
    const slotW = chartW / safeData.length;
    const hasSecondary = safeData.some((d) => d.secondary !== undefined);

    return (
      <div>
        {hoverBanner}
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-64 overflow-visible">
          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const y = padT + chartH * (1 - t);
            return (
              <g key={t}>
                <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="#E7E4DC" strokeDasharray="3 4" />
                <text x={padL - 8} y={y + 4} textAnchor="end" className="fill-stone-400 text-[10px] font-mono">
                  {Math.round(maxVal * t)}
                </text>
              </g>
            );
          })}

          {safeData.map((d, idx) => {
            const cx = padL + idx * slotW + slotW / 2;
            const barW = Math.min(hasSecondary ? 22 : 38, Math.max(10, slotW * (hasSecondary ? 0.34 : 0.56)));
            const h1 = (d.value / maxVal) * chartH;
            const y1 = padT + chartH - h1;
            const h2 = d.secondary !== undefined ? (d.secondary / maxVal) * chartH : 0;
            const y2 = padT + chartH - h2;
            const isHot = hoveredIdx === idx;

            return (
              <g
                key={`${d.label}-${idx}`}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                <rect
                  x={hasSecondary ? cx - barW - 2 : cx - barW / 2}
                  y={y1}
                  width={barW}
                  height={Math.max(2, h1)}
                  rx={6}
                  fill={d.color}
                  opacity={hoveredIdx === null || isHot ? 1 : 0.45}
                />
                {hasSecondary && d.secondary !== undefined && (
                  <rect
                    x={cx + 2}
                    y={y2}
                    width={barW}
                    height={Math.max(2, h2)}
                    rx={6}
                    fill="#D97706"
                    opacity={hoveredIdx === null || isHot ? 0.92 : 0.4}
                  />
                )}
                <text
                  x={cx}
                  y={y1 - 6}
                  textAnchor="middle"
                  className="fill-[#141311] text-[10px] font-mono font-bold"
                >
                  {d.value}
                  {unitSuffix}
                </text>
                <text
                  x={cx}
                  y={H - 18}
                  textAnchor="middle"
                  className="fill-stone-600 text-[10px] font-medium"
                >
                  {truncateLabel(d.label, safeData.length > 6 ? 10 : 14)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // 2. HORIZONTAL BAR CHART
  // ------------------------------------------------------------------
  if (graphType === 'horizontal_bar') {
    return (
      <div>
        {hoverBanner}
        <div className="space-y-3 max-h-72 overflow-y-auto pr-1 py-1">
          {safeData.map((d, idx) => {
            const pct = Math.max(3, Math.round((d.value / maxVal) * 100));
            const isHot = hoveredIdx === idx;
            return (
              <div
                key={`${d.label}-${idx}`}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className={`p-2 rounded-xl transition-colors cursor-pointer ${
                  isHot ? 'bg-[#FAF9F6]' : ''
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1 gap-2">
                  <span className="font-semibold text-[#141311] truncate">{d.label}</span>
                  <span className="font-mono font-bold text-stone-700 shrink-0">
                    {d.value}
                    {unitSuffix}
                    {d.secondary !== undefined ? ` / ${d.secondary} ${d.secondaryLabel}` : ''}
                  </span>
                </div>
                <div className="h-3 rounded-full bg-[#F4F1EA] border border-[#E7E4DC] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, backgroundColor: d.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // 3. LINE CHART & 4. AREA CHART
  // ------------------------------------------------------------------
  if (graphType === 'line' || graphType === 'area') {
    const W = 680;
    const H = 260;
    const padL = 44;
    const padR = 24;
    const padT = 22;
    const padB = 46;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;
    const stepX = safeData.length > 1 ? chartW / (safeData.length - 1) : 0;

    const pts = safeData.map((d, i) => ({
      x: safeData.length === 1 ? padL + chartW / 2 : padL + i * stepX,
      y: padT + chartH - (d.value / maxVal) * chartH,
      ...d,
    }));

    const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    const areaPath =
      pts.length > 1
        ? `${linePath} L ${pts[pts.length - 1].x} ${padT + chartH} L ${pts[0].x} ${padT + chartH} Z`
        : '';

    const hasSec = safeData.some((d) => d.secondary !== undefined);
    const secPts = hasSec
      ? safeData.map((d, i) => ({
          x: safeData.length === 1 ? padL + chartW / 2 : padL + i * stepX,
          y: padT + chartH - ((d.secondary || 0) / maxVal) * chartH,
        }))
      : [];
    const secPath = secPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

    return (
      <div>
        {hoverBanner}
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-64 overflow-visible">
          <defs>
            <linearGradient id="ocAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#059669" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const y = padT + chartH * (1 - t);
            return (
              <g key={t}>
                <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="#E7E4DC" strokeDasharray="3 4" />
                <text x={padL - 8} y={y + 4} textAnchor="end" className="fill-stone-400 text-[10px] font-mono">
                  {Math.round(maxVal * t)}
                </text>
              </g>
            );
          })}

          {graphType === 'area' && areaPath && <path d={areaPath} fill="url(#ocAreaGrad)" />}
          {pts.length > 1 && (
            <path d={linePath} fill="none" stroke="#059669" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          )}
          {hasSec && secPts.length > 1 && (
            <path
              d={secPath}
              fill="none"
              stroke="#D97706"
              strokeWidth="2.5"
              strokeDasharray="6 4"
              strokeLinecap="round"
            />
          )}

          {pts.map((p, idx) => {
            const isHot = hoveredIdx === idx;
            return (
              <g
                key={`${p.label}-${idx}`}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isHot ? 7 : 5}
                  fill="#FFFFFF"
                  stroke="#059669"
                  strokeWidth="3"
                />
                <text x={p.x} y={p.y - 10} textAnchor="middle" className="fill-[#141311] text-[10px] font-mono font-bold">
                  {p.value}
                  {unitSuffix}
                </text>
                <text x={p.x} y={H - 16} textAnchor="middle" className="fill-stone-600 text-[10px] font-medium">
                  {truncateLabel(p.label, safeData.length > 6 ? 9 : 13)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // 5. DONUT CHART & 6. PIE CHART
  // ------------------------------------------------------------------
  if (graphType === 'donut' || graphType === 'pie') {
    const nonZero = safeData.filter((d) => d.value > 0);
    const drawList = nonZero.length > 0 ? nonZero : [{ label: 'No Data', value: 1, color: '#E7E4DC' }];
    const sum = drawList.reduce((a, b) => a + b.value, 0);
    const cx = 130;
    const cy = 125;
    const rOuter = 96;
    const rInner = graphType === 'donut' ? 56 : 0;

    let runningAngle = 0;
    const slices = drawList.map((d) => {
      const sliceAngle = (d.value / sum) * 360;
      const start = runningAngle;
      runningAngle += sliceAngle;
      return { ...d, start, end: runningAngle };
    });

    return (
      <div>
        {hoverBanner}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          <div className="sm:col-span-6 flex justify-center">
            <svg viewBox="0 0 260 250" className="w-60 h-60">
              {slices.map((s, idx) => {
                const origIdx = safeData.findIndex((x) => x.label === s.label);
                const isHot = hoveredIdx !== null && hoveredIdx === origIdx;
                return (
                  <path
                    key={`${s.label}-${idx}`}
                    d={buildArcPath(cx, cy, isHot ? rOuter + 5 : rOuter, rInner, s.start, s.end)}
                    fill={s.color}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    opacity={hoveredIdx === null || isHot ? 1 : 0.55}
                    onMouseEnter={() => setHoveredIdx(origIdx >= 0 ? origIdx : null)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className="cursor-pointer transition-all duration-200"
                  />
                );
              })}
              {graphType === 'donut' && (
                <>
                  <text x={cx} y={cy - 2} textAnchor="middle" className="fill-[#141311] text-2xl font-display font-extrabold">
                    {activeItem ? `${activeItem.value}${unitSuffix}` : `${total}${unitSuffix}`}
                  </text>
                  <text x={cx} y={cy + 16} textAnchor="middle" className="fill-stone-500 text-[9.5px] font-mono uppercase font-bold">
                    {activeItem ? truncateLabel(activeItem.label, 14) : 'TOTAL'}
                  </text>
                </>
              )}
            </svg>
          </div>

          <div className="sm:col-span-6 space-y-2 max-h-60 overflow-y-auto pr-1">
            {safeData.map((d, idx) => {
              const pct = total > 0 ? Math.round((d.value / total) * 100) : 0;
              return (
                <div
                  key={`${d.label}-${idx}`}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className={`flex items-center justify-between gap-2 p-2 rounded-xl border text-xs cursor-pointer transition-colors ${
                    hoveredIdx === idx
                      ? 'bg-[#FAF9F6] border-emerald-300'
                      : 'bg-white border-[#E7E4DC]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: d.color }}
                    />
                    <span className="font-semibold text-[#141311] truncate">{d.label}</span>
                  </span>
                  <span className="font-mono font-bold text-stone-600 shrink-0">
                    {d.value}
                    {unitSuffix} ({pct}%)
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // 7. RADAR / SPIDER CHART
  // ------------------------------------------------------------------
  if (graphType === 'radar') {
    const cx = 190;
    const cy = 135;
    const R = 95;
    const axes = safeData.slice(0, 8);
    const n = Math.max(3, axes.length);

    const points = axes.map((d, idx) => {
      const angle = (360 / n) * idx;
      const ratio = d.value / maxVal;
      const pt = polarToCartesian(cx, cy, R * ratio, angle);
      const labelPt = polarToCartesian(cx, cy, R + 22, angle);
      return { ...d, pt, labelPt, angle };
    });

    const polygonStr = points.map((p) => `${p.pt.x},${p.pt.y}`).join(' ');

    return (
      <div>
        {hoverBanner}
        <svg viewBox="0 0 380 270" className="w-full h-64 overflow-visible">
          {[0.25, 0.5, 0.75, 1].map((ring) => {
            const ringPts = Array.from({ length: n })
              .map((_, i) => {
                const p = polarToCartesian(cx, cy, R * ring, (360 / n) * i);
                return `${p.x},${p.y}`;
              })
              .join(' ');
            return <polygon key={ring} points={ringPts} fill="none" stroke="#E7E4DC" strokeWidth="1" />;
          })}

          {points.map((p, idx) => {
            const outer = polarToCartesian(cx, cy, R, p.angle);
            return <line key={idx} x1={cx} y1={cy} x2={outer.x} y2={outer.y} stroke="#E7E4DC" />;
          })}

          {points.length >= 3 && (
            <polygon points={polygonStr} fill="rgba(5, 150, 105, 0.22)" stroke="#059669" strokeWidth="2.5" />
          )}

          {points.map((p, idx) => (
            <g
              key={`${p.label}-${idx}`}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <circle
                cx={p.pt.x}
                cy={p.pt.y}
                r={hoveredIdx === idx ? 6.5 : 4.5}
                fill="#FFFFFF"
                stroke="#059669"
                strokeWidth="2.5"
              />
              <text
                x={p.labelPt.x}
                y={p.labelPt.y}
                textAnchor="middle"
                className="fill-stone-700 text-[10px] font-semibold"
              >
                {truncateLabel(p.label, 13)}
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // 8. SCATTER / BUBBLE PLOT
  // ------------------------------------------------------------------
  const W = 680;
  const H = 260;
  const padL = 44;
  const padR = 28;
  const padT = 22;
  const padB = 46;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;
  const stepX = safeData.length > 1 ? chartW / (safeData.length - 1) : 0;

  return (
    <div>
      {hoverBanner}
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-64 overflow-visible">
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = padT + chartH * (1 - t);
          return (
            <g key={t}>
              <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="#E7E4DC" strokeDasharray="3 4" />
              <text x={padL - 8} y={y + 4} textAnchor="end" className="fill-stone-400 text-[10px] font-mono">
                {Math.round(maxVal * t)}
              </text>
            </g>
          );
        })}

        {safeData.map((d, idx) => {
          const cx = safeData.length === 1 ? padL + chartW / 2 : padL + idx * stepX;
          const cy = padT + chartH - (d.value / maxVal) * chartH;
          const radius = 8 + Math.round((d.value / maxVal) * 14);
          const isHot = hoveredIdx === idx;
          return (
            <g
              key={`${d.label}-${idx}`}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <circle
                cx={cx}
                cy={cy}
                r={isHot ? radius + 3 : radius}
                fill={d.color}
                fillOpacity={hoveredIdx === null || isHot ? 0.78 : 0.3}
                stroke={d.color}
                strokeWidth="2"
              />
              <text x={cx} y={cy + 3.5} textAnchor="middle" className="fill-white text-[10px] font-mono font-bold">
                {d.value}
              </text>
              <text x={cx} y={H - 16} textAnchor="middle" className="fill-stone-600 text-[10px] font-medium">
                {truncateLabel(d.label, 11)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
