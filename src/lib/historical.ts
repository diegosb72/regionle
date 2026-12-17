/**
 * The maps of other times: the political entities of Cliopatria in some years of the past (`public/data/historical`,
 * written by scripts/data/historical.mjs). This file has what the screen needs and nothing that draws.
 */
/** The years the maps are kept for, from the first one to the last. */
export const HISTORY_YEARS: readonly number[] = [1000, 1200, 1400, 1500, 1600, 1700, 1800, 1900];

/** A ring of positions, [longitude, latitude] in degrees, closed. */
export type Ring = [number, number][];
/** A polygon: its outer ring first, then the holes. */
export type Polygon = Ring[];

export interface Entity {
  /** The name the source gives the polity in that year. */
  n: string;
  /** The first and the last year it is in the source. */
  from: number;
  to: number;
  /** Its shape: one polygon, or several. */
  g: { type: 'Polygon'; coordinates: Polygon } | { type: 'MultiPolygon'; coordinates: Polygon[] };
  /** The Wikidata item of the polity, when the source has one. */
  wd?: string;
}

export interface HistoryMap {
  v: number;
  year: number;
  licence: string;
  features: Entity[];
}

/** Credits that go with every map: what the licence asks for, in the page that shows them. */
export const CLIOPATRIA = {
  name: 'Cliopatria',
  version: 'v0.2.2',
  licence: 'CC BY 4.0',
  licenceUrl: 'https://creativecommons.org/licenses/by/4.0/',
  url: 'https://github.com/Seshat-Global-History-Databank/cliopatria',
  citation: 'Bennett, J. S. et al. (2025), Scientific Data 12, 247',
  doi: 'https://doi.org/10.1038/s41597-025-04516-9',
} as const;

/** The polygons of an entity, whichever its geometry. */
export function polygonsOf(e: Entity): Polygon[] {
  return e.g.type === 'Polygon' ? [e.g.coordinates] : e.g.coordinates;
}

/**
 * The path of an entity in an equirectangular map whose viewBox is `-180 -85 360 150`: longitude is x, and y is the
 * negative of latitude, so that north is up. Rings are filled with the even-odd rule, which makes holes.
 */
export function pathOf(e: Entity): string {
  let d = '';
  for (const polygon of polygonsOf(e)) {
    for (const ring of polygon) {
      if (ring.length === 0) continue;
      d += `M${ring.map(([x, y]) => `${x} ${-y}`).join('L')}Z`;
    }
  }
  return d;
}

/** A colour for each entity, spread over the wheel of hues so that neighbours tend to differ. */
export function colourOf(index: number): string {
  return `hsl(${Math.round((index * 137.508) % 360)} 52% 66%)`;
}

/** The year of the maps nearest to `year`. */
export function nearestYear(year: number): number {
  let best = HISTORY_YEARS[0];
  for (const y of HISTORY_YEARS) if (Math.abs(y - year) < Math.abs(best - year)) best = y;
  return best;
}

const cache = new Map<number, Promise<HistoryMap>>();

/** The map of a year, read once and kept. A year that is not one of the maps is asked for as the nearest. */
export function loadHistoryMap(year: number): Promise<HistoryMap> {
  const at = nearestYear(year);
  let asked = cache.get(at);
  if (!asked) {
    asked = fetch(`${import.meta.env.BASE_URL}data/historical/${at}.json`).then(async (res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return (await res.json()) as HistoryMap;
    });
    // A map that did not load is asked again the next time, not kept as a failure.
    asked.catch(() => cache.delete(at));
    cache.set(at, asked);
  }
  return asked;
}

/** Test helper: forgets what was read. */
export function forgetHistoryMaps(): void {
  cache.clear();
}
