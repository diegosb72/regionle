// The first-level divisions of four countries, as geoBoundaries (gbOpen) has them, in place of Natural Earth's.
//
// Why: the maps of Kenya (eight old provinces), Ghana (ten regions, before 2019) and Morocco (its regions
// before 2015) were out of date, and Natural Earth does not have the new ones. The workflow "Traer datos"
// brings geoBoundaries from its place (scripts/data/outside.mjs, source `geoboundaries-adm1`) and keeps it in
// the branch `datos`, with the Wikidata code of each division (`wikidata-iso-3166-2`). The build takes them
// from there at the commit pinned below, so what is built is the same wherever and whenever it is built.
//
// Licences (each file says its own in geoboundaries/adm1.json): Kenya public domain; South Sudan CC BY 3.0 IGO;
// Ghana CC BY-SA 2.0; Morocco ODbL. The last two are kept on the owner's decision, and their attribution goes
// with the data in the sheet of the source.
//
// Western Sahara: geoBoundaries gives Morocco the two regions that Morocco administers in it (MA-11 and MA-12,
// west of the berm). They are merged into the unit of Western Sahara (EH-WS), which is how the game has it
// (config.MERGE_INTO), so Morocco keeps ten regions and Western Sahara is one unit.

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { geoArea } from 'd3-geo';
import polygonClipping from 'polygon-clipping';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** The commit of the branch `datos` that the geoBoundaries divisions are built from. */
export const GEOBOUNDARIES = { repo: 'diegosb72/regionle', commit: 'e6aad1492c19cd747ea3566fee3fdc2c60e32ceb' };

/**
 * Natural Earth's country code (adm0_a3) of each country whose divisions come from geoBoundaries, the file of
 * geoBoundaries that holds them, and what their divisions are called. Natural Earth files South Sudan as SDS.
 */
export const ADM0 = {
  KEN: { file: 'KEN', kind: 'County' },
  GHA: { file: 'GHA', kind: 'Region' },
  MAR: { file: 'MAR', kind: 'Region' },
  SDS: { file: 'SSD', kind: 'State' },
};

/** Spanish names. The English one is geoBoundaries' own. Where missing, the Spanish is the English one. */
const ES = {
  'GH-AF': 'Ahafo',
  'GH-AH': 'Ashanti',
  'GH-BO': 'Bono',
  'GH-BE': 'Bono Oriental',
  'GH-CP': 'Central',
  'GH-EP': 'Oriental',
  'GH-AA': 'Gran Acra',
  'GH-NE': 'Nordeste',
  'GH-NP': 'Norte',
  'GH-OT': 'Oti',
  'GH-SV': 'Sabana',
  'GH-UE': 'Alto Oriental',
  'GH-UW': 'Alto Occidental',
  'GH-TV': 'Volta',
  'GH-WP': 'Occidental',
  'GH-WN': 'Occidental Norte',
  'MA-01': 'Tánger-Tetuán-Alhucemas',
  'MA-02': 'Oriental',
  'MA-03': 'Fez-Mequinez',
  'MA-04': 'Rabat-Salé-Kenitra',
  'MA-05': 'Béni Mellal-Jenifra',
  'MA-06': 'Casablanca-Settat',
  'MA-07': 'Marrakech-Safi',
  'MA-08': 'Draa-Tafilalet',
  'MA-09': 'Sus-Masa',
  'MA-10': 'Guelmim-Río Noun',
};

/**
 * The Wikidata entity of each code the divisions use, from the branch `datos`. Some codes have several entities
 * (old divisions, cities, provinces), so the one kept is the one whose type (P31) is the most common among the
 * divisions of its country, counted over the codes in use only.
 */
function wikidataOf(file, codes) {
  const items = JSON.parse(fs.readFileSync(file, 'utf8')).items.filter((it) => codes.has(it.code));
  const byCountry = new Map();
  for (const it of items) {
    const c = it.code.slice(0, 2);
    if (!byCountry.has(c)) byCountry.set(c, new Map());
    for (const k of new Set(it.kind)) byCountry.get(c).set(k, (byCountry.get(c).get(k) ?? 0) + 1);
  }
  const common = new Map();
  for (const [c, kinds] of byCountry) common.set(c, [...kinds].sort((a, b) => b[1] - a[1])[0]?.[0]);
  const out = new Map();
  for (const it of items) {
    if (out.has(it.code)) continue;
    if (it.kind.includes(common.get(it.code.slice(0, 2)))) out.set(it.code, it.wd);
  }
  return out;
}

/**
 * Downloads (once) the branch `datos` at the pinned commit, keeping only what this file reads: the folders
 * `geoboundaries` and `wikidata`. Returns the folder that holds them.
 */
export function datosAt() {
  const dir = path.join(ROOT, '.cache', `datos-gb-${GEOBOUNDARIES.commit.slice(0, 12)}`);
  if (fs.existsSync(path.join(dir, 'geoboundaries', 'adm1.json'))) return dir;
  const packed = path.join(ROOT, '.cache', `datos-gb-${GEOBOUNDARIES.commit.slice(0, 12)}.tgz`);
  fs.mkdirSync(path.dirname(packed), { recursive: true });
  execFileSync('curl', ['-fsSL', '-o', packed, `https://codeload.github.com/${GEOBOUNDARIES.repo}/tar.gz/${GEOBOUNDARIES.commit}`], { stdio: 'inherit' });
  fs.mkdirSync(`${dir}.part`, { recursive: true });
  execFileSync('tar', ['-xzf', packed, '-C', `${dir}.part`, '--strip-components=1', '--wildcards', '*/geoboundaries/*', '*/wikidata/*']);
  fs.renameSync(`${dir}.part`, dir);
  fs.rmSync(packed);
  return dir;
}

/**
 * The features of `features` (Natural Earth admin-1 units), with the divisions of the four countries replaced by
 * those of geoBoundaries. A division whose ISO code Natural Earth already has keeps Natural Earth's attributes
 * (its names and its Wikidata entity) and takes geoBoundaries' outline. Only in South Sudan, whose ten codes and
 * names are the same in both; the rest get their attributes from here.
 */
export function replaceAdm1(features, dir) {
  const codes = new Set();
  for (const { file } of Object.values(ADM0)) {
    for (const g of JSON.parse(fs.readFileSync(path.join(dir, 'geoboundaries', `${file}-ADM1.geojson`), 'utf8')).features) codes.add(g.properties.shapeISO);
  }
  const wd = wikidataOf(path.join(dir, 'wikidata', 'iso-3166-2.json'), codes);
  const out = features.filter((f) => !(f.properties.adm0_a3 in ADM0));
  for (const [a3, { file, kind }] of Object.entries(ADM0)) {
    const ne = features.filter((f) => f.properties.adm0_a3 === a3);
    const template = ne[0]?.properties ?? {};
    const gb = JSON.parse(fs.readFileSync(path.join(dir, 'geoboundaries', `${file}-ADM1.geojson`), 'utf8'));
    for (const g of gb.features) {
      const code = g.properties.shapeISO;
      const name = g.properties.shapeName;
      // Only where the codes mean the same thing: in Morocco and Ghana Natural Earth's old codes name other regions.
      const had = a3 === 'SDS' ? ne.find((f) => f.properties.iso_3166_2 === code) : null;
      if (had) {
        out.push({ type: 'Feature', properties: had.properties, geometry: upright(g.geometry) });
        continue;
      }
      const properties = {
        adm0_a3: a3,
        adm0_name: template.adm0_name,
        adm1_code: code,
        iso_3166_2: code,
        name,
        name_en: name,
        name_es: ES[code] ?? name,
        gn_name: name,
        type_en: kind,
        wikidataid: wd.get(code) ?? null,
        FEATURECLA: 'Admin-1 scale rank',
      };
      out.push({ type: 'Feature', properties, geometry: upright(g.geometry) });
    }
  }
  return out.map((f) => (f.properties.adm0_a3 === 'MAR' ? { ...f, geometry: upright(withoutSpain(features, f.geometry)) } : f));
}

/**
 * geoBoundaries draws Morocco over the Spanish cities of Ceuta and Melilla (and their islands) as if they were
 * Moroccan: its outline of Tangier-Tetouan-Al Hoceima and of Oriental covers part of each. Natural Earth's
 * Spanish divisions are taken out of Morocco's, so that every point of the map belongs to one unit only.
 */
function withoutSpain(features, geometry) {
  const bbox = (g) => {
    const b = [Infinity, Infinity, -Infinity, -Infinity];
    const walk = (c) => {
      if (typeof c[0] === 'number') {
        b[0] = Math.min(b[0], c[0]);
        b[1] = Math.min(b[1], c[1]);
        b[2] = Math.max(b[2], c[0]);
        b[3] = Math.max(b[3], c[1]);
      } else c.forEach(walk);
    };
    walk(g.coordinates);
    return b;
  };
  const asMulti = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);
  const mine = bbox(geometry);
  const clippers = features
    .filter((f) => f.properties.adm0_a3 === 'ESP' && f.geometry)
    .filter((f) => {
      const b = bbox(f.geometry);
      return b[0] <= mine[2] && b[2] >= mine[0] && b[1] <= mine[3] && b[3] >= mine[1];
    })
    .map((f) => asMulti(f.geometry));
  if (!clippers.length) return geometry;
  const cut = polygonClipping.difference(asMulti(geometry), ...clippers);
  return { type: 'MultiPolygon', coordinates: cut };
}

/**
 * Some rings run the other way round, and then a polygon is taken to be all of the sphere but its inside. A
 * polygon that encloses more than half the sphere is not a division: it is turned the right way round, all its
 * rings at once (so a hole still runs against its outline). Applied to each polygon of the geometry.
 */
function upright(geometry) {
  const polys = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  const fixed = polys.map((rings) => {
    const outline = geoArea({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [rings[0]] } });
    return outline > 2 * Math.PI ? rings.map((r) => [...r].reverse()) : rings;
  });
  return geometry.type === 'Polygon' ? { type: 'Polygon', coordinates: fixed[0] } : { type: 'MultiPolygon', coordinates: fixed };
}
