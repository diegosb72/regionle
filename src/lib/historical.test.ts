import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HISTORY_YEARS, colourOf, forgetHistoryMaps, loadHistoryMap, nearestYear, pathOf, polygonsOf, type Entity, type HistoryMap } from './historical';

const DIR = path.resolve(__dirname, '../../public/data/historical');

const square: Entity = {
  n: 'Square',
  from: 1000,
  to: 1100,
  g: {
    type: 'Polygon',
    coordinates: [
      [
        [0, 0],
        [10, 0],
        [10, 5],
        [0, 5],
        [0, 0],
      ],
      [
        [2, 1],
        [3, 1],
        [3, 2],
        [2, 1],
      ],
    ],
  },
};

describe('the shape of an entity', () => {
  it('draws each ring closed, and flips latitude so that north is up', () => {
    const d = pathOf(square);
    expect(d).toBe('M0 0L10 0L10 -5L0 -5L0 0ZM2 -1L3 -1L3 -2L2 -1Z');
  });

  it('reads one polygon and several alike', () => {
    expect(polygonsOf(square)).toHaveLength(1);
    const multi: Entity = { ...square, g: { type: 'MultiPolygon', coordinates: [square.g.coordinates as never, square.g.coordinates as never] } };
    expect(polygonsOf(multi)).toHaveLength(2);
    expect(pathOf(multi).match(/M/g)).toHaveLength(4);
  });

  it('gives each entity a colour, and neighbours in the list different ones', () => {
    const colours = Array.from({ length: 20 }, (_, i) => colourOf(i));
    expect(new Set(colours).size).toBe(20);
    expect(colourOf(3)).toMatch(/^hsl\(\d+ 52% 66%\)$/);
  });
});

describe('the years of the maps', () => {
  it('takes the nearest map of a year that has none', () => {
    expect(nearestYear(1000)).toBe(1000);
    expect(nearestYear(1650)).toBe(1600);
    expect(nearestYear(1651)).toBe(1700);
    expect(nearestYear(-500)).toBe(1000);
    expect(nearestYear(3000)).toBe(1900);
  });

  it('has a file for every year the screen offers, and no other', () => {
    const files = fs
      .readdirSync(DIR)
      .filter((f) => f.endsWith('.json') && f !== 'index.json')
      .map((f) => Number(f.replace('.json', '')))
      .sort((a, b) => a - b);
    expect(files).toEqual([...HISTORY_YEARS]);
  });

  it('gives each file its year, its licence and entities with the fields the screen reads', () => {
    for (const year of HISTORY_YEARS) {
      const map = JSON.parse(fs.readFileSync(path.join(DIR, `${year}.json`), 'utf8')) as HistoryMap;
      expect(map.year).toBe(year);
      expect(map.licence).toBe('CC BY 4.0');
      expect(map.features.length).toBeGreaterThan(0);
      for (const e of map.features.slice(0, 40)) {
        expect(e.from <= year && year <= e.to, `${e.n} in ${year}`).toBe(true);
        for (const polygon of polygonsOf(e)) for (const ring of polygon) {
          expect(ring[0]).toEqual(ring[ring.length - 1]);
          expect(ring.length).toBeGreaterThanOrEqual(4);
          for (const [x, y] of ring) expect(Math.abs(x) <= 180 && Math.abs(y) <= 90).toBe(true);
        }
      }
    }
  });
});

describe('loading a map', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    forgetHistoryMaps();
  });

  it('reads the file of the nearest year once, and keeps it', async () => {
    const body: HistoryMap = { v: 1, year: 1600, licence: 'CC BY 4.0', features: [square] };
    const fetch = vi.fn(async (_url: string) => new Response(JSON.stringify(body), { status: 200 }));
    vi.stubGlobal('fetch', fetch);
    const a = await loadHistoryMap(1650);
    const b = await loadHistoryMap(1600);
    expect(a).toBe(b);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(String(fetch.mock.calls[0][0])).toMatch(/data\/historical\/1600\.json$/);
  });

  it('asks again after a failure, rather than keeping it', async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(new Response('', { status: 500 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ v: 1, year: 1000, licence: 'CC BY 4.0', features: [] }), { status: 200 }));
    vi.stubGlobal('fetch', fetch);
    await expect(loadHistoryMap(1000)).rejects.toThrow('HTTP 500');
    await new Promise((r) => setTimeout(r, 0));
    await expect(loadHistoryMap(1000)).resolves.toMatchObject({ year: 1000 });
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});
