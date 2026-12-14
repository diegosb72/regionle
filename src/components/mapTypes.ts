/**
 * Types of the map: its handle, the paint of a shape, the marks, the trace of a game and the shapes it draws.
 */

import 'd3-transition';

import type { MultiLineString } from 'geojson';

import type { Item, LL } from '../lib/types';

/** Look of an item on the map. */
/**
 * How a piece is painted. `h1` to `h6` are the colours of a map painted by hand (lib/hand.ts), which come with
 * that tool (games/hand.css); `pa` and `pb`, those of the two players of a game by turns, and `px` what neither
 * of them got (games/duo.css).
 */
export type Paint = 'ok' | 'warn' | 'bad' | 'target' | 'from' | 'to' | 'sel' | 'near' | 'dim' | 'due' | 'stop' | 'shut' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'pa' | 'pb' | 'px';
export interface MapHandle {
  /**
   * Brings items into view, zooming in when they are too small to see. With `passing`, the view that is
   * left behind is remembered, so that `restore` can go back to it. `apart` is how many pixels several
   * things must take up between them to be left as they are (36 unless said): two names need more room
   * than two shapes. They are then brought that far apart and half as much again, and no closer.
   * `legible` is something that must stay readable with all of that in view: where it would be drawn
   * smaller than `px` pixels across, the map comes closer, around it, and leaves the rest half out.
   */
  focus(ids: string[], opts?: FocusOpts): void;
  /** Back to the whole deck. */
  reset(): void;
  /** Back to where the player was before a passing `focus`; nothing when they have moved the map since. */
  restore(): void;
  /** Whether a place is on the map: in sight when the whole of it is. */
  shows(ll: LL): boolean;
}
export type MarkKind = 'guess' | 'spot' | 'ask' | 'heat-0' | 'heat-1' | 'heat-2' | 'heat-3' | 'heat-4';
export interface FocusOpts {
  force?: boolean;
  fill?: number;
  instant?: boolean;
  passing?: boolean;
  apart?: number;
  legible?: { points: LL[]; px: number };
}
/** A line drawn over the map that is not one of its pieces: the border between two of them. */
export interface Trace {
  geo: MultiLineString;
  /** How it is painted: as what is being asked, or as the answer turned out. */
  st?: 'ask' | Paint;
}
export interface Shape {
  id: string;
  name: string;
  /** A surface, a line (rivers) or a dot (cities). */
  kind: Item['shape'];
  /** Kind of physical feature, which decides its colours. */
  cls?: string;
  /** Drawn under the land. */
  under?: boolean;
  /** Path data: the light version on heavy maps, the full one otherwise. */
  d: string;
  /** Exact bounds, known only on heavy maps, where they decide which shapes get their full detail. */
  bb: [number, number, number, number] | null;
  x: number;
  y: number;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** Larger side of the bounding box, in view units. */
  size: number;
  /** Larger side of the biggest single piece of land: what the eye actually finds in an archipelago. */
  land: number;
}
export type PaintMap = Readonly<Record<string, Paint | undefined>>;
export interface OverlayHandle {
  zoomed(k: number): void;
}
export interface OverlayProps {
  shapes: Shape[];
  paint?: PaintMap;
  labels?: ReadonlySet<string> | 'all';
  pinned?: ReadonlySet<string>;
  tags?: ReadonlyMap<string, string>;
  only?: ReadonlySet<string>;
  marks?: { x: number; y: number; kind: string }[];
  /** Keyboard: the item the cursor is on, and what may be said of it. */
  cursor?: Shape | null;
  cursorText?: string | null;
  /** Keyboard: the cross that marks a spot. */
  cross?: readonly [number, number] | null;
}
/** A line of the grid as it is drawn, and the points it goes through, to find where it leaves the view. */
export interface GridShape {
  kind: 'lat' | 'lon';
  at: number;
  d: string;
  pts: [number, number][];
}
/** What is in view, in the units of the map, and the zoom it is seen at. */
export interface InView {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  k: number;
}
export interface GridHandle {
  /** The map has moved or changed size: `k` is the zoom it is now seen at. */
  moved(k: number): void;
}
export interface GridName {
  key: string;
  x: number;
  y: number;
  text: string;
  /** Where the name is written from the point: over a parallel, and below the top edge or above the bottom one for a meridian. */
  dy: number;
}
