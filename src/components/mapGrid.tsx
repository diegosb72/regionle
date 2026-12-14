/**
 * The graticule of the map: its lines, the crossings with the view and the labels of the degrees.
 */

import 'd3-transition';

import { forwardRef, memo, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';

import { fmtLat, fmtLon } from '../lib/coords';

import { NOMINAL } from '../lib/geo';

import { GridHandle, GridName, GridShape, InView } from './mapTypes';
/**
 * Where a line drawn through `pts` crosses the edge `value` of the view along `axis` (0: a vertical edge,
 * 1: a horizontal one), within the view on the other axis. Walked from the far end when `back` is set.
 */
function crossing(pts: [number, number][], axis: 0 | 1, value: number, lo: number, hi: number, back: boolean): [number, number] | null {
  const other = axis === 0 ? 1 : 0;
  for (let n = 0; n + 1 < pts.length; n++) {
    const i = back ? pts.length - 2 - n : n;
    const a = pts[i];
    const b = pts[i + 1];
    if ((a[axis] - value) * (b[axis] - value) > 0 || a[axis] === b[axis]) continue;
    // Two points a world apart are the two ends of a line cut by the edge of the map, not a stretch of it.
    if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) > NOMINAL / 3) continue;
    const f = (value - a[axis]) / (b[axis] - a[axis]);
    const o = a[other] + (b[other] - a[other]) * f;
    if (o < lo || o > hi) continue;
    return axis === 0 ? [value, o] : [o, value];
  }
  return null;
}
/** Of every how many lines one is named, when there is no room for all: always multiples of a round number of degrees. */
const GRID_EVERY: Record<string, number[]> = { 1: [1, 2, 5, 10], 2: [1, 2, 5, 10], 5: [1, 2, 4, 6, 12], 15: [1, 2, 3, 6], 3: [1, 2, 3, 6] };
/**
 * The names of the lines of a grid: each parallel where it comes in from the left of what is in view, each
 * meridian where it meets the top or the bottom, whichever has them farther apart (they close in towards the
 * poles). Where the lines are too close for every name, only some are written: the multiples of a round
 * number, so that the rest can be counted.
 */
function gridLabels(lines: GridShape[], step: number, win: InView): GridName[] {
  const { x0, y0, x1, y1, k } = win;
  const px = (n: number) => n / k;
  const inside = (p: [number, number] | undefined): p is [number, number] => !!p && p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1;
  const digits = step < 1 ? 1 : 0;
  type Found = { l: GridShape; x: number; y: number };
  const left: Found[] = [];
  const top: Found[] = [];
  const bottom: Found[] = [];
  /** The end of a line that is in view: its point farthest to the left, to the top or to the bottom. */
  const end = (pts: [number, number][], axis: 0 | 1, sign: 1 | -1): [number, number] | null => {
    let best: [number, number] | null = null;
    for (const p of pts) if (inside(p) && (!best || (p[axis] - best[axis]) * sign < 0)) best = p;
    return best;
  };
  for (const l of lines) {
    if (!l.pts.length) continue;
    if (l.kind === 'lat') {
      // A line that starts inside the view (at the edge of the world) is named where it starts.
      const at = crossing(l.pts, 0, x0 + px(6), y0, y1, false) ?? end(l.pts, 0, 1);
      // The corners are left alone: a name cut short says nothing.
      if (at && at[1] > y0 + px(26) && at[1] < y1 - px(22)) left.push({ l, x: at[0], y: at[1] });
      continue;
    }
    const up = crossing(l.pts, 1, y0 + px(6), x0, x1, true) ?? end(l.pts, 1, 1);
    if (up && up[0] > x0 + px(48) && up[0] < x1 - px(44)) top.push({ l, x: up[0], y: up[1] });
    const down = crossing(l.pts, 1, y1 - px(6), x0, x1, false) ?? end(l.pts, 1, -1);
    // The buttons of the map take the corner on the right.
    if (down && down[0] > x0 + px(48) && down[0] < x1 - px(96)) bottom.push({ l, x: down[0], y: down[1] });
  }
  /** The least room, in pixels, between two lines that follow one another. */
  const room = (list: Found[], axis: 'x' | 'y') => {
    list.sort((a, b) => a[axis] - b[axis]);
    let gap = Infinity;
    for (let i = 1; i < list.length; i++) gap = Math.min(gap, (list[i][axis] - list[i - 1][axis]) * k);
    return gap;
  };
  const lead = String(step).replace(/[0.]/g, '');
  const stride = (gap: number, need: number) => {
    const all = GRID_EVERY[lead] ?? GRID_EVERY[1];
    return all.find((n) => gap * n >= need) ?? all[all.length - 1];
  };
  const out: GridName[] = [];
  const write = (list: Found[], every: number, dy: number) => {
    for (const f of list) {
      if (Math.round(f.l.at / step) % every !== 0) continue;
      out.push({ key: `${f.l.kind}${f.l.at}`, x: f.x, y: f.y, text: f.l.kind === 'lat' ? fmtLat(f.l.at, digits) : fmtLon(f.l.at, digits), dy });
    }
  };
  // A name is some fifteen pixels tall and, with its letter, fifty wide.
  write(left, stride(room(left, 'y'), 17), -4);
  const above = room(top, 'x');
  const below = room(bottom, 'x');
  const onTop = top.length > 1 && (bottom.length < 2 || above >= below * 0.9);
  if (onTop || !bottom.length) write(top, stride(above, 54), 11);
  else write(bottom, stride(below, 54), -5);
  return out;
}
/**
 * The grid of parallels and meridians, and their names. The lines move and grow with the map; the names are
 * written again, at the edges of what is then in view, once the map has stopped moving.
 */
export const Grid = memo(
  forwardRef<GridHandle, { lines: GridShape[]; step: number; view(): InView | null }>(function Grid({ lines, step, view }, ref) {
    const gRef = useRef<SVGGElement>(null);
    const timer = useRef(0);
    const [win, setWin] = useState<InView | null>(null);
    useImperativeHandle(
      ref,
      () => ({
        moved(k) {
          gRef.current?.style.setProperty('--ik', String(1 / k));
          // What is in view is asked for when the names are written, not on every step of a move.
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setWin(view()), 90);
        },
      }),
      [view],
    );
    useEffect(() => () => window.clearTimeout(timer.current), []);
    const names = useMemo(() => (win ? gridLabels(lines, step, win) : []), [lines, step, win]);
    return (
      <g ref={gRef} className="m-grid">
        {lines.map((l) => (
          <path key={`${l.kind}${l.at}`} className={l.at === 0 ? 'm-grid-line zero' : 'm-grid-line'} d={l.d} />
        ))}
        {names.map((n) => (
          <g key={n.key} transform={`translate(${n.x} ${n.y})`}>
            <text className="m-grid-lbl" x={4} y={n.dy}>
              {n.text}
            </text>
          </g>
        ))}
      </g>
    );
  }),
);
