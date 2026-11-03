"use client";

import { useState } from "react";
import { formatDate, formatValue, labFlag, withUnit } from "../_data/format";
import type { LabSeries } from "../_data/types";

const W = 360, H = 150, L = 40, R = 46, T = 14, B = 26;

function niceStep(span: number) {
  const raw = span / 3;
  const mag = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
}

const time = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));

/** One lab, one axis: values over time against the lab's reference range. */
export function TrendChart({ lab, title }: { lab: LabSeries; title: string }) {
  const [active, setActive] = useState<number | null>(null);
  const values = lab.results.map((r) => r.value);
  const lo = Math.min(...values, lab.low ?? Infinity);
  const hi = Math.max(...values, lab.high ?? -Infinity);
  const step = niceStep(hi - lo || Math.abs(hi) || 1);
  const y0 = Math.floor(lo / step) * step - (lab.low === undefined ? step : 0);
  const y1 = Math.ceil(hi / step) * step + (lab.high === undefined ? step : 0);
  const ticks: number[] = [];
  for (let v = y0; v <= y1 + step / 1000; v += step) ticks.push(+v.toFixed(6));
  const t0 = time(lab.results[0].date), t1 = time(lab.results[lab.results.length - 1].date);
  const x = (iso: string) => (t1 === t0 ? (L + W - R) / 2 : L + ((time(iso) - t0) / (t1 - t0)) * (W - L - R));
  const y = (v: number) => T + (1 - (v - y0) / (y1 - y0)) * (H - T - B);
  const bandTop = y(Math.min(lab.high ?? y1, y1)), bandBottom = y(Math.max(lab.low ?? y0, y0));
  const points = lab.results.map((r) => ({ ...r, cx: x(r.date), cy: y(r.value), flag: labFlag(lab, r) }));
  const last = points[points.length - 1];
  const years = [...new Set([lab.results[0].date.slice(0, 4), last.date.slice(0, 4)])];
  const decimals = step < 1 ? (step < 0.1 ? 2 : 1) : 0;
  const shown = active === null ? null : points[active];
  return <figure className="trend">
    <figcaption><span>{title}</span><span className="dim">{lab.unit} · reference {lab.range}</span></figcaption>
    <div className="trend-plot">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}: ${points.map((p) => `${formatDate(p.date, "month")} ${withUnit(lab, p.value)}`).join("; ")}`}>
        <rect className="trend-band" x={L} y={bandTop} width={W - L - R} height={Math.max(0, bandBottom - bandTop)} />
        {ticks.map((v) => <g key={v}><line className="trend-rule" x1={L} x2={W - R} y1={y(v)} y2={y(v)} /><text className="trend-tick" x={L - 8} y={y(v) + 4} textAnchor="end">{v.toFixed(decimals)}</text></g>)}
        {years.map((yr, i) => <text key={yr} className="trend-tick" x={i === 0 ? L : W - R} y={H - 6} textAnchor={years.length === 1 ? "middle" : i === 0 ? "start" : "end"} transform={years.length === 1 ? `translate(${(W - L - R) / 2},0)` : undefined}>{yr}</text>)}
        {points.length > 1 && <polyline className="trend-line" points={points.map((p) => `${p.cx},${p.cy}`).join(" ")} />}
        {shown && <line className="trend-cross" x1={shown.cx} x2={shown.cx} y1={T} y2={H - B} />}
        {points.map((p, i) => <g key={p.date}>
          {p.flag && <circle className="trend-flag" cx={p.cx} cy={p.cy} r={7.5} />}
          <circle className={`trend-point${active === i ? " is-active" : ""}`} cx={p.cx} cy={p.cy} r={4} />
        </g>)}
        <text className="trend-value" x={last.cx + 10} y={last.cy + 4}>{formatValue(lab, last.value)}</text>
        {points.map((p, i) => <circle key={p.date} className="trend-hit" cx={p.cx} cy={p.cy} r={14} tabIndex={0}
          aria-label={`${formatDate(p.date)}: ${withUnit(lab, p.value)}${p.flag ? `, ${p.flag === "high" ? "above" : "below"} reference range` : ""}`}
          onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(i)} onBlur={() => setActive(null)} />)}
      </svg>
      {shown && <div className="trend-tip" style={{ left: `${(shown.cx / W) * 100}%`, top: `${(shown.cy / H) * 100}%` }}>
        <strong>{withUnit(lab, shown.value)}</strong><span>{formatDate(shown.date)}</span>{shown.flag && <span className="trend-tip-flag">{shown.flag === "high" ? "Above" : "Below"} reference range</span>}
      </div>}
    </div>
    <p className="trend-key"><span className="trend-key-band" aria-hidden="true" />Reference range{points.some((p) => p.flag) && <><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle className="trend-flag" cx="7" cy="7" r="5.5" /></svg>Outside reference range</>}</p>
  </figure>;
}
