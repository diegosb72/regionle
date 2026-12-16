// Brings the historical maps: the political entities of Cliopatria in some years of the past.
//
//   node scripts/data/historical.mjs --from .cache/clio/cliopatria.geojson
//
// Source: Cliopatria (Bennett et al. 2025, Scientific Data 12, 247; https://doi.org/10.1038/s41597-025-04516-9),
// version v0.2.2 of github.com/Seshat-Global-History-Databank/cliopatria, licensed CC BY 4.0 (its LICENSE.md).
// Fetched with `gh api -H "Accept: application/vnd.github.raw" repos/Seshat-Global-History-Databank/cliopatria/git/blobs/<sha>`;
// the blob is 9957104d328475236a292584349d7170aba016d4 (cliopatria.geojson.zip, 177 MB unzipped).
//
// What is kept, of each year: the polities (Type POLITY) that existed in it, whose name is not in
// parentheses. The parenthesised ones are aggregates (British Empire, Carolingian Empire…) whose members
// are already drawn, and the RELATION rows are alliances and vassalages, not territory. Overlaps between
// polities are kept: they were real, and the game draws the smaller one over the larger.
//
// Geometry is simplified with Douglas-Peucker at 0.05 degrees (about 5 km) and rounded to 0.001 degrees
// (about 100 m), which is the scale of a game map and keeps each year light.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const value = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const FROM = path.resolve(ROOT, value('from', '.cache/clio/cliopatria.geojson'));
const OUT = path.resolve(ROOT, value('out', 'public/data/historical'));

/** The years of the maps. Medieval anchors and the years of the great changes of the modern world. */
export const YEARS = [1000, 1200, 1400, 1500, 1600, 1700, 1800, 1900];
/** Douglas-Peucker tolerance, in degrees. */
const TOLERANCE = 0.05;
const ROUND = 1000;

export const LICENCE = {
  name: 'Cliopatria',
  licence: 'CC BY 4.0',
  url: 'https://creativecommons.org/licenses/by/4.0/',
  source: 'https://github.com/Seshat-Global-History-Databank/cliopatria',
  version: 'v0.2.2',
  citation: 'Bennett, J. S. et al. (2025). Cliopatria, Scientific Data 12, 247. https://doi.org/10.1038/s41597-025-04516-9',
  changes: 'Simplified to 0.05 degrees and rounded to 0.001 degrees; one feature per polity and year; names and years as in the source.',
};

/** Perpendicular distance from p to the segment a-b, in degrees. */
function distance([px, py], [ax, ay], [bx, by]) {
  const dx = bx - ax;
  const dy = by - ay;
  const len = dx * dx + dy * dy;
  if (len === 0) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

/** Douglas-Peucker on an open line of points; returns the kept points, first and last included. */
function simplifyLine(points, tol) {
  if (points.length < 3) return points;
  const keep = new Uint8Array(points.length);
  keep[0] = 1;
  keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [s, e] = stack.pop();
    let max = 0;
    let at = -1;
    for (let i = s + 1; i < e; i++) {
      const d = distance(points[i], points[s], points[e]);
      if (d > max) {
        max = d;
        at = i;
      }
    }
    if (at >= 0 && max > tol) {
      keep[at] = 1;
      stack.push([s, at], [at, e]);
    }
  }
  return points.filter((_, i) => keep[i]);
}

/** A closed ring, simplified; null when it is left with less than a triangle. */
function simplifyRing(ring, tol) {
  const open = ring.slice(0, -1);
  const kept = simplifyLine([...open, open[0]], tol);
  const pts = kept.slice(0, -1);
  if (pts.length < 3) return null;
  return [...pts, pts[0]];
}

const rounded = (ring) => ring.map(([x, y]) => [Math.round(x * ROUND) / ROUND, Math.round(y * ROUND) / ROUND]);

/** Rings of a polygon, as lists of rings (each a list of [lon, lat]), or null when nothing is left. */
function simplifyPolygon(rings, tol) {
  const out = [];
  rings.forEach((ring, i) => {
    const s = simplifyRing(ring, tol);
    if (s && (i === 0 || out.length > 0)) out.push(rounded(s));
  });
  return out.length ? out : null;
}

export function simplifyGeometry(geometry, tol = TOLERANCE) {
  if (geometry.type === 'Polygon') {
    const p = simplifyPolygon(geometry.coordinates, tol);
    return p ? { type: 'Polygon', coordinates: p } : null;
  }
  if (geometry.type === 'MultiPolygon') {
    const polys = geometry.coordinates.map((rings) => simplifyPolygon(rings, tol)).filter(Boolean);
    if (!polys.length) return null;
    return polys.length === 1 ? { type: 'Polygon', coordinates: polys[0] } : { type: 'MultiPolygon', coordinates: polys };
  }
  return null;
}

/** Whether a row is a polity of territory to draw in the year. */
export function drawable(p) {
  return p.Type === 'POLITY' && !String(p.Name).startsWith('(');
}

/** The maps of the given years, from the features of Cliopatria. */
export function mapsOf(features, years = YEARS) {
  const maps = {};
  for (const year of years) {
    const list = [];
    for (const f of features) {
      const p = f.properties;
      if (!drawable(p) || p.FromYear > year || p.ToYear < year) continue;
      const g = simplifyGeometry(f.geometry);
      if (!g) continue;
      const feature = { n: p.Name, from: p.FromYear, to: p.ToYear, g };
      if (p.Wikidata) feature.wd = p.Wikidata;
      list.push(feature);
    }
    maps[year] = list;
  }
  return maps;
}

function main() {
  if (!fs.existsSync(FROM)) {
    console.error(`No está el dato de Cliopatria en ${FROM} (ver la cabecera de este script).`);
    process.exit(1);
  }
  const data = JSON.parse(fs.readFileSync(FROM, 'utf8'));
  const maps = mapsOf(data.features);
  fs.mkdirSync(OUT, { recursive: true });
  const index = { v: 1, ...LICENCE, years: [] };
  for (const year of YEARS) {
    const list = maps[year];
    const file = path.join(OUT, `${year}.json`);
    fs.writeFileSync(file, JSON.stringify({ v: 1, year, licence: LICENCE.licence, features: list }));
    index.years.push({ year, count: list.length, bytes: fs.statSync(file).size });
    console.log(`${year}: ${list.length} entidades, ${(fs.statSync(file).size / 1024).toFixed(0)} kB`);
  }
  fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(index, null, 1) + '\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
