/**
 * The shapes of the map: built from the deck, drawn as memoised paths, and the rings and halos round the ones to look at.
 */

import 'd3-transition';

import { memo } from 'react';
import type { GeoPermissibleObjects } from 'd3-geo';

import { NOMINAL, coarsePath, countPoints, graticule, landBox, makeView, spotInFrame } from '../lib/geo';

import { cx } from '../lib/text';
import type { AnyGeo, Deck, LL } from '../lib/types';

import { PaintMap, Shape } from './mapTypes';
/** Items smaller than this on screen get a ring so that they can be seen and clicked. */
export const RING_BELOW = 13;
export const RING_R = 10;
/** Rings and names are reconsidered this many times per doubling of the zoom. */
export const STEPS = 4;
/** Size on screen from which a single item counts as seen and the map stops moving towards it. */
export const SEEN = 14;
/** Highlighted items whose biggest piece is smaller than this get a halo around them. */
export const HALO_BELOW = 30;
export const HALO_GONE = 46;
/** Size in view units of the biggest polygon of a multi-part shape: the larger side of its box. */
function biggestPiece(geo: AnyGeo, project: (p: LL) => [number, number] | null): number | null {
  const box = landBox(geo, project);
  return box ? Math.max(box[0], box[1], 0.02) : null;
}
/** Prefix that keeps the ids of national outlines apart from those of the shapes. */
const OUTLINE = '~';
/** Maps with more points than this are drawn in a light version until the player zooms in. */
const HEAVY = 60_000;
/** Size on screen, in pixels, of the grid the light version is rounded to when the map is seen whole. */
const LIGHT_GRID = 0.4;
export function build(deck: Deck) {
  const view = makeView(deck.frame);
  const { path, projection } = view;
  const geos = new Map(deck.items.map((it) => [it.id, it.geo]));
  // Only maps made of surfaces have a light version: lines and dots are few and cheap.
  const heavy = deck.items.every((it) => it.shape === 'area') && countPoints(deck.items.map((it) => it.geo)) > HEAVY;
  // The grid is fixed in map units; the window gives a fair idea of how large a unit will be drawn.
  const scale = typeof window === 'undefined' ? 1 : Math.max(window.innerWidth, window.innerHeight, 600) / NOMINAL;
  const grid = LIGHT_GRID / scale;
  const light = heavy ? coarsePath(projection, grid) : null;
  const shapes: Shape[] = [];
  /** A dot stands for this much of the map when something has to be brought into view. */
  const DOT = NOMINAL * 0.02;
  for (const it of deck.items) {
    if (it.shape === 'point') {
      const c = projection(it.lp);
      if (c) shapes.push({ id: it.id, name: it.name, kind: 'point', cls: it.cat, d: '', bb: null, x: c[0], y: c[1], x0: c[0] - DOT, y0: c[1] - DOT, x1: c[0] + DOT, y1: c[1] + DOT, size: DOT * 2, land: DOT * 2 });
      continue;
    }
    let d: string;
    let bb: Shape['bb'] = null;
    if (light) {
      d = light.draw(it.geo);
      bb = light.bounds();
      if (!bb) continue;
    } else {
      d = path(it.geo) || '';
      if (!d) continue;
    }
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const p of it.fp) {
      const q = projection(p);
      if (!q) continue;
      if (q[0] < x0) x0 = q[0];
      if (q[0] > x1) x1 = q[0];
      if (q[1] < y0) y0 = q[1];
      if (q[1] > y1) y1 = q[1];
    }
    let c = projection(it.lp) ?? [(x0 + x1) / 2, (y0 + y1) / 2];
    if (!Number.isFinite(x0)) {
      x0 = x1 = c[0];
      y0 = y1 = c[1];
    }
    // A feature much bigger than the map (an ocean beside a continent, a plain of half Europe on the map of one
    // country) has its name far away: it is written on the part that is in sight.
    if (it.kind === 'feature' && (c[0] < view.box[0] || c[0] > view.box[2] || c[1] < view.box[1] || c[1] > view.box[3])) c = spotInFrame(it.geo, projection, view.box) ?? c;
    const size = Math.max(x1 - x0, y1 - y0, 0.02);
    shapes.push({ id: it.id, name: it.name, kind: it.shape, cls: it.cat, under: it.under, d, bb, x: c[0], y: c[1], x0, y0, x1, y1, size, land: Math.min(size, biggestPiece(it.geo, projection) ?? size) });
  }
  // One path per country, never one for all: the browser paints in tiles and skips whatever lies
  // outside each tile, which it cannot do with a single path that spans the planet.
  const outlines: { id: string; d: string; bb: Shape['bb'] }[] = [];
  const lines = new Map<string, GeoPermissibleObjects>();
  for (const o of deck.outline) {
    const d = light ? light.draw(o.geo) : path(o.geo) || '';
    const bb = light ? light.bounds() : null;
    if (!d && !bb) continue;
    outlines.push({ id: OUTLINE + o.id, d, bb });
    lines.set(OUTLINE + o.id, o.geo);
  }
  const ctx: string[] = [];
  for (const c of deck.context) {
    const d = path(c);
    if (d) ctx.push(d);
  }
  const base: string[] = [];
  for (const c of deck.base ?? []) {
    const d = path(c);
    if (d) base.push(d);
  }
  const full = new Map<string, string>();
  return {
    view,
    shapes,
    /** What is drawn as a path, under the land (seas) and over it. */
    under: shapes.filter((s) => s.under),
    over: shapes.filter((s) => !s.under && s.kind !== 'point'),
    byId: new Map(shapes.map((s) => [s.id, s])),
    ctx,
    base,
    outlines,
    /** Zoom from which the light version starts to look blocky, or 0 when the map is not heavy. */
    detailK: light ? 0.9 / grid : 0,
    /** Full path data of a shape or an outline, worked out the first time it is asked for. */
    fullOf(id: string): string {
      let d = full.get(id);
      if (d == null) {
        const geo = geos.get(id) ?? lines.get(id);
        d = (geo && path(geo)) || '';
        full.set(id, d);
      }
      return d;
    },
    extras: deck.extras.map((e) => ({ id: e.id, name: e.name, d: path(e.geo) || '' })),
    sphere: path({ type: 'Sphere' }) || '',
    grat: path(graticule()) || '',
    minSize: shapes.reduce((m, s) => Math.min(m, s.size), Infinity),
  };
}
export const ShapePath = memo(function ShapePath({ id, d, st, cls }: { id: string; d: string; st?: string; cls?: string }) {
  return <path d={d} data-id={id} className={cx(cls && `k-${cls}`, st && `st-${st}`) || undefined} />;
});
/** A river: the line that is seen and, over it, a much wider one that takes the pointer. */
export const LinePath = memo(function LinePath({ id, d, st, cls }: { id: string; d: string; st?: string; cls?: string }) {
  return (
    <g className="m-line">
      <path d={d} data-id={id} className={cx('ln', cls && `k-${cls}`, st && `st-${st}`)} />
      <path d={d} data-id={id} className="ln-hit" />
    </g>
  );
});
export const OutlinePath = memo(function OutlinePath({ d }: { d: string }) {
  return <path className="m-outline" d={d} />;
});
/** Sea and graticule: drawn once per map. */
export const Backdrop = memo(function Backdrop({ sphere, grat }: { sphere: string; grat: string }) {
  return (
    <>
      <path className="m-sphere" d={sphere} />
      <path className="m-grat" d={grat} />
    </>
  );
});
/** The rest of the world, muted, and the land that the items lie on: drawn once per map. */
export const Land = memo(function Land({ ctx, base }: { ctx: string[]; base: string[] }) {
  return (
    <>
      <g className="m-ctx">
        {ctx.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      {base.length > 0 && (
        <g className="m-base">
          {base.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
      )}
    </>
  );
});
/**
 * Which small items get a ring at zoom `k`. A ring helps to find a speck that stands alone; where
 * dozens of specks pile up (the regions of Europe seen from a world map) rings would only bury the
 * map, so crowds get none until the player zooms in and they come apart. Items the game is pointing
 * at always keep theirs.
 */
export function pickRings(shapes: Shape[], k: number, paint: PaintMap | undefined): Shape[] {
  const small = shapes.filter((s) => s.kind === 'area' && s.size * k < RING_BELOW);
  if (small.length < 4) return small;
  const cell = RING_R * 2.4;
  const grid = new Map<string, Shape[]>();
  const cellOf = (s: Shape): [number, number] => [Math.floor((s.x * k) / cell), Math.floor((s.y * k) / cell)];
  for (const s of small) {
    const [cx, cy] = cellOf(s);
    const key = `${cx},${cy}`;
    const list = grid.get(key);
    if (list) list.push(s);
    else grid.set(key, [s]);
  }
  return small.filter((s) => {
    const st = paint?.[s.id];
    if (st && st !== 'dim') return true;
    const [cx, cy] = cellOf(s);
    let near = 0;
    for (let dx = -1; dx <= 1; dx++)
      for (let dy = -1; dy <= 1; dy++) {
        const list = grid.get(`${cx + dx},${cy + dy}`);
        if (!list) continue;
        for (const o of list) {
          if (o === s) continue;
          if (Math.hypot((o.x - s.x) * k, (o.y - s.y) * k) < cell && ++near >= 3) return false;
        }
      }
    return true;
  });
}
