'use client';
import { useState } from 'react';

export type Point = { t: string; visitors: number; views: number; bookings: number };
const W = 800, H = 240, L = 44, B = 28, T = 12;
const nice = (n: number) => { if (n <= 4) return 4; if (n <= 10) return 10; const p = 10 ** Math.floor(Math.log10(n)); return [1, 1.2, 1.6, 2, 3, 4, 5, 6, 8, 10].map((m) => m * p).find((x) => x >= n)!; };

// One measure at a time, as bars. Hover, touch or use the arrow keys to read a bar. The table below holds every number.
export function Trend({ points, measure, label }: { points: Point[]; measure: 'visitors' | 'views' | 'bookings'; label: string }) {
  const [at, setAt] = useState<number>();
  const hourly = points.length > 1 && points[0].t.slice(0, 10) === points[1].t.slice(0, 10) || points.length === 1;
  const name = (t: string, long = false) => hourly ? t.slice(11, 16) : new Date(t.slice(0, 10) + 'T00:00').toLocaleDateString('en-GB', long ? { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' } : { day: 'numeric', month: 'short' });
  const top = nice(Math.max(...points.map((p) => p[measure]))), step = (W - L) / points.length, bar = Math.min(28, Math.max(1.5, step - 2));
  const y = (v: number) => T + (H - T - B) * (1 - v / top), every = Math.max(1, Math.ceil(points.length / 7));
  const pick = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * W;
    setAt(x < L ? undefined : Math.min(points.length - 1, Math.floor((x - L) / step)));
  };
  const on = at !== undefined ? points[at] : undefined;
  return (
    <figure className="trend">
      <div className="plot">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${label} over time. The numbers are in the table below.`} tabIndex={0} onPointerMove={pick} onPointerDown={pick} onPointerLeave={() => setAt(undefined)} onBlur={() => setAt(undefined)}
          onKeyDown={(e) => { const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (by) { e.preventDefault(); setAt((i) => Math.min(points.length - 1, Math.max(0, i === undefined ? (by > 0 ? 0 : points.length - 1) : i + by))); } }}>
          {[0, 0.5, 1].map((f) => <g key={f}><line x1={L} x2={W} y1={y(top * f)} y2={y(top * f)} className={f ? 'grid' : 'base'} /><text x={L - 10} y={y(top * f) + 5} textAnchor="end">{(top * f).toLocaleString('en-US')}</text></g>)}
          {points.map((p, i) => {
            const v = p[measure], x = L + i * step + (step - bar) / 2, h = y(0) - y(v), r = Math.min(4, bar / 2, h);
            return <g key={p.t}>{v > 0 && <path className={at === undefined || at === i ? 'on' : ''} d={`M${x} ${y(0)}v${-(h - r)}q0 ${-r} ${r} ${-r}h${bar - 2 * r}q${r} 0 ${r} ${r}v${h - r}z`} />}
              {i % every === 0 && <text x={L + i * step + step / 2} y={H - 6} textAnchor={i === 0 && step < 50 ? 'start' : 'middle'}>{name(p.t)}</text>}</g>;
          })}
        </svg>
        {on && <div className="tip" style={{ left: `${((L + (at! + 0.5) * step) / W) * 100}%` }}><b>{on[measure].toLocaleString('en-US')}</b> {label.toLowerCase()}<br />{name(on.t, true)}</div>}
      </div>
      <details><summary>Show as a table</summary><div className="scroll"><table><thead><tr><th>{hourly ? 'Hour' : 'Day'}</th><th>Visitors</th><th>Page views</th><th>Booking requests</th></tr></thead><tbody>{[...points].reverse().map((p) => <tr key={p.t}><td>{name(p.t, true)}</td><td>{p.visitors}</td><td>{p.views}</td><td>{p.bookings}</td></tr>)}</tbody></table></div></details>
    </figure>
  );
}
