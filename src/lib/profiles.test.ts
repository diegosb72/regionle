/**
 * The sheets of the countries (lib/profiles.ts): which countries have one and how its address is written,
 * the place of a country among the States, the flags of its times and where it is on the globe; and the
 * sheets themselves, as the game is given them — that every country with a flag has one, that none says
 * anything that is not what it is said to be, that those written by hand say what was written, that every
 * photograph is there at every width it is said to have, with whose it is, that the coat of arms each shows
 * is one that may be shown, with whose its drawing is, and that the flags of its times are flags the game has.
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import { beforeEach, describe, expect, it } from 'vitest';
// @ts-expect-error a list of the build, written without types
import { ARMS as ARMS_PINNED, ARMS_AT as ARMS_PINNED_AT, ARMS_SAID as ARMS_PINNED_SAID } from '../../scripts/data/arms-pinned.mjs';
// @ts-expect-error a script of the build, written without types
import { ARMS_BOX as ARMS_BOX_SAID, LEAD_MAX as LEAD_MAX_SAID, WIDTHS as WIDTHS_SAID } from '../../scripts/data/profiles.mjs';
// @ts-expect-error a list of the build, written without types
import { PHOTOS as PINNED, PHOTOS_AT as PINNED_AT, PHOTOS_SAID as PINNED_SAID } from '../../scripts/data/photos-pinned.mjs';
// @ts-expect-error a read-only audit script, written without types
import { inspectArchive, matrixOf } from '../../scripts/data/research-tools/sigma-audit.mjs';
import { countryFlags, type CreditsFile, type FlagsFile } from './flags';
import { setLang } from './i18n';
import { SAME_FLAG } from './pairs';
import { locator } from './profileMap';
import { bordersText, flownCards, hasProfile, isDay, neighboursOf, photoSet, photoSrc, profileIn, profileRest, rankOf, regionsText, timeCards, townsText, yearOfDay, type ProfileFile, type ProfilePhoto, type ProfileTime, type Said } from './profiles';
import type { Country, Geo, Index } from './types';

const WIDTHS = WIDTHS_SAID as { head: number[]; photo: number[]; time: number[]; chosen: number[] };
const LEAD_MAX = LEAD_MAX_SAID as { about: number; flag: number };
const ARMS_BOX = ARMS_BOX_SAID as number;
const ARMS = ARMS_PINNED as [file: string, blob: string][];
const ARMS_SAID = ARMS_PINNED_SAID as [file: string, blob: string];
const ARMS_AT = ARMS_PINNED_AT as { repo: string; commit: string; dir: string };
const PHOTOS = PINNED as [file: string, blob: string, commit?: string][];
const PHOTOS_SAID = PINNED_SAID as [file: string, blob: string, commit?: string];
const PHOTOS_AT = PINNED_AT as { repo: string; commit: string; dir: string };

const ROOT = process.cwd();
const json = <T>(file: string): T => JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8')) as T;
const INDEX = json<Index>('public/data/index.json');
const FLAGS = json<FlagsFile>('public/data/flags.json');
const CREDITS = json<CreditsFile>('public/data/flag-credits.json');
const SHEETS = 'public/data/profiles';
const SOURCES = 'scripts/data/profiles';
const PICTURES = 'public/photos';

const sheetOf = (id: string) => json<ProfileFile>(`${SHEETS}/${id}.json`);
/** A sheet written by hand, as the game is given it: with everything that such a sheet has. */
type Written = ProfileFile & Required<Pick<ProfileFile, 'official' | 'about' | 'times' | 'photos' | 'read'>> & { flag: Required<Pick<NonNullable<ProfileFile['flag']>, 'adopted' | 'ratio' | 'text' | 'parts'>> & NonNullable<ProfileFile['flag']> };
/** What is written of a country by hand: the same, with each photograph named by its title in Commons. */
interface Source extends Omit<Written, 'v' | 'photos' | 'times'> {
  photos: { file: string; es: string; en: string; by?: string; focus?: [number, number] }[];
  times: (Omit<ProfileTime, 'picture'> & { picture?: { file: string; es: string; en: string } })[];
}
const sourceOf = (id: string) => json<Source>(`${SOURCES}/${id}.json`);
const photosOf = (sheet: ProfileFile): ProfilePhoto[] => [...(sheet.photos ?? []), ...(sheet.times ?? []).flatMap((time) => (time.picture ? [time.picture] : []))];
const files = (dir: string) => fs.readdirSync(path.join(ROOT, dir)).filter((name) => name.endsWith('.json')).map((name) => name.slice(0, -5)).sort();
/** The countries that have a sheet, and those of them that somebody has written of by hand. */
const LANDS = INDEX.countries.filter((c) => hasProfile(c)).map((c) => c.id);
const WRITTEN = files(SOURCES);
/** Earlier polar accounts, already sourced and unchanged by the pilot. */
const CURATED = ['AQ', 'BV', 'GS', 'HM', 'TF'] as const;
/** Editorial additions to generated sheets; some fill only flag text, not the country's introduction. */
const { _: EDITORIAL_REASON, ...EDITORIAL } = json<{ _: string } & Record<string, Partial<ProfileFile>>>('scripts/data/profiles-editorial.json');
const { _: DRAFT_REASON, ...DRAFTS } = json<{ _: string } & Record<string, Partial<ProfileFile>>>('scripts/data/profiles-editorial-drafts.json');
const AUTHORED_ABOUT = [...CURATED, ...Object.entries(EDITORIAL).filter(([, entry]) => !!entry.about).map(([id]) => id), ...Object.entries(DRAFTS).filter(([, entry]) => !!entry.about).map(([id]) => id)];
/** Small batches of Commons galleries, always after the chosen head. */
const GALLERIED = ['AQ', 'BV', 'GS', 'HM', 'KE', 'TF', 'TZ', 'UG', 'RW', 'BI', 'CD', 'ZM', 'AO', 'NA'] as const;
/** Commons gallery photographs after the chosen head, with captions/credits checked on each file's page. */
type GallerySource = { file: string; es: string; en: string; by?: string };
const GALLERY = Object.fromEntries(Object.entries(json<Record<string, unknown>>('scripts/data/profiles-gallery.json')).filter(([id]) => id !== '_')) as Record<string, GallerySource[]>;
/** Reviewed photos from the owner's archive, after all existing heads and Commons galleries. */
type ReleasePhoto = ProfilePhoto & { sha256: string };
const RELEASE_FILE = json<{ countries: Record<string, ReleasePhoto[]>; excluded: { id: string; title: string; reason: string }[] }>('scripts/data/release-gallery.json');
const RELEASE = RELEASE_FILE.countries;
const FIXES = json<Record<string, Partial<ProfileFile>>>('scripts/data/profiles-fixes.json');
/** Independent, sourced timelines: these add to the generated sheets rather than replacing them. */
const TIMELINE_FILE = json<Record<string, unknown>>('scripts/data/profiles-times.json');
type TimeSource = Omit<ProfileTime, 'picture'> & { picture?: { file: string; by?: string; es: string; en: string } };
const { _: TIMELINE_REASON, ...TIMELINES } = TIMELINE_FILE as { _: string } & Record<string, { source: string; note?: Said; times: TimeSource[] }>;
/** Bilingual researched country histories and, where there is no illustrated chronology, flag milestones. */
type ReviewedHistory = { history: NonNullable<ProfileFile['history']>; historySources?: NonNullable<NonNullable<ProfileFile['sources']>['history']>; flagHistory?: NonNullable<ProfileFile['flagHistory']>; flagHistorySources?: NonNullable<NonNullable<ProfileFile['sources']>['flagHistory']> };
const { _: HISTORY_REASON, ...HISTORIES } = json<{ _: string } & Record<string, ReviewedHistory>>('scripts/data/profiles-history.json');
const has = (id: string) => LANDS.includes(id);

beforeEach(() => setLang('es'));

describe('which countries have a sheet', () => {
  it('are all that have a flag: every State and every territory, and nothing else', () => {
    expect(LANDS).toHaveLength(249);
    expect(files(SHEETS)).toEqual([...LANDS].sort());
    for (const id of ['BR', 'ES', 'VA', 'XK', 'EH', 'GI', 'AQ']) expect(has(id), id).toBe(true);
    // The two patches of ice that are nobody's have no flag to open a sheet by.
    const none = INDEX.countries.filter((c) => !hasProfile(c)).map((c) => c.id);
    expect(none.sort()).toEqual(['X1', 'X2']);
    expect(hasProfile(undefined)).toBe(false);
    // Those written by hand are countries of the game.
    expect(WRITTEN).toEqual(['BR']);
    for (const id of WRITTEN) expect(has(id), id).toBe(true);
  });

  it('are named in the address of the gallery after the page of the countries', () => {
    expect(profileRest('BR')).toBe('paises/BR');
    expect(profileIn(profileRest('BR'), has)).toBe('BR');
    expect(profileIn('paises/br', has)).toBe('BR');
    expect(profileIn('countries/BR', has)).toBe('BR');
    expect(profileIn('Countries/Br', has)).toBe('BR');
    expect(profileIn('paises/AR', has)).toBe('AR');
    // The gallery alone, what is no country with a flag, another page of it, and what says more than a country.
    expect(profileIn('paises', has)).toBeNull();
    expect(profileIn('', has)).toBeNull();
    expect(profileIn('paises/X1', has)).toBeNull();
    expect(profileIn('paises/ZZ', has)).toBeNull();
    expect(profileIn('paises/Brasil', has)).toBeNull();
    expect(profileIn('regiones/BR', has)).toBeNull();
    expect(profileIn('ciudades/BR', has)).toBeNull();
    expect(profileIn('paises/BR/mas', has)).toBeNull();
    expect(profileIn('juegos/BR', has)).toBeNull();
    // Whoever is asked decides: with nobody that has a sheet, no address names one.
    expect(profileIn('paises/BR', () => false)).toBeNull();
  });
});

describe('the place of a country among the States', () => {
  it('is counted from the largest figure, among those that have one', () => {
    expect(rankOf(INDEX, 'BR', (c) => c.ar)).toEqual({ place: 5, among: 198 });
    expect(rankOf(INDEX, 'BR', (c) => c.pop)).toMatchObject({ place: 7 });
    expect(rankOf(INDEX, 'RU', (c) => c.ar)?.place).toBe(1);
    expect(rankOf(INDEX, 'IN', (c) => c.pop)?.place).toBe(1);
  });

  it('is none for what is no State, has no such figure or is not in the game', () => {
    // Greenland is larger than most States and is none.
    expect(INDEX.countries.find((c) => c.id === 'GL')?.cl).toBe('dep');
    expect(rankOf(INDEX, 'GL', (c) => c.ar)).toBeNull();
    expect(rankOf(INDEX, 'BR', () => undefined)).toBeNull();
    expect(rankOf(INDEX, 'ZZ', (c) => c.ar)).toBeNull();
  });

  it('is shared by two with the same figure', () => {
    const land = (id: string, pop: number): Country => ({ ...INDEX.countries[0], id, cl: 'un', pop });
    const index: Index = { ...INDEX, countries: [land('A', 30), land('B', 20), land('C', 20), land('D', 10), { ...land('E', 99), cl: 'dep' }] };
    expect(['A', 'B', 'C', 'D'].map((id) => rankOf(index, id, (c) => c.pop)?.place)).toEqual([1, 2, 2, 4]);
    expect(rankOf(index, 'D', (c) => c.pop)?.among).toBe(4);
    expect(rankOf(index, 'E', (c) => c.pop)).toBeNull();
  });
});

describe('what a sheet says in words of how many there are', () => {
  it('counts the ones a country borders by what they are, and names one alone', () => {
    expect(bordersText(4, 1)).toBe('Limita con 5 países y territorios');
    expect(bordersText(8, 0)).toBe('Limita con 8 países');
    expect(bordersText(0, 2)).toBe('Limita con 2 territorios');
    expect(bordersText(1, 0)).toBe('Limita con un país');
    expect(bordersText(0, 1)).toBe('Limita con un territorio');
    setLang('en');
    expect(bordersText(4, 1)).toBe('Borders 5 countries and territories');
    expect(bordersText(8, 0)).toBe('Borders 8 countries');
    expect(bordersText(1, 0)).toBe('Borders one country');
    expect(bordersText(0, 1)).toBe('Borders one territory');
  });

  it('says of how many of its divisions the flags are, so that the ones shown are not taken for all', () => {
    const provinces = { n: 52, es: 'provincias', en: 'provinces' };
    expect(regionsText(52, provinces)).toBe('Las de sus 52 provincias');
    expect(regionsText(43, provinces)).toBe('Las de 43 de sus 52 provincias');
    expect(regionsText(1, { n: 75, es: 'distritos', en: 'districts' })).toBe('La de 1 de sus 75 distritos');
    // With no word for its divisions, they are regions; and all the flags there are, are of them.
    expect(regionsText(7, undefined)).toBe('Las de sus 7 regiones');
    setLang('en');
    expect(regionsText(27, { n: 27, es: 'estados', en: 'states' })).toBe('Those of its 27 states');
    expect(regionsText(43, provinces)).toBe('Those of 43 of its 52 provinces');
    expect(regionsText(1, { n: 75, es: 'distritos', en: 'districts' })).toBe('That of 1 of its 75 districts');
    expect(regionsText(7, undefined)).toBe('Those of its 7 regions');
  });

  it('leads to the flags of its towns: of how many, or of its capital alone', () => {
    expect(townsText([{ kind: 'capital' }, { kind: 'city' }, { kind: 'city' }])).toBe('Ver las de 3 ciudades');
    expect(townsText([{ kind: 'capital' }])).toBe('Ver la de su capital');
    expect(townsText([{ kind: 'city' }])).toBe('Ver la de una ciudad');
    setLang('en');
    expect(townsText([{ kind: 'capital' }, { kind: 'city' }])).toBe('See those of 2 cities');
    expect(townsText([{ kind: 'capital' }])).toBe('See that of its capital');
    expect(townsText([{ kind: 'city' }])).toBe('See that of one city');
  });
});

describe('whom a country borders', () => {
  const byId = new Map(INDEX.countries.map((c) => [c.id, c]));
  const names = (id: string, lang: 'es' | 'en'): string[] => {
    setLang(lang);
    return neighboursOf(byId.get(id)!, byId).map((other) => byId.get(other)!.n[lang] ?? byId.get(other)!.n.es);
  };

  it('lists them by their name in the language of the game, and not by their code', () => {
    // As the game keeps them: Peru (PE) before Paraguay (PY), Austria (AT) before Germany (DE).
    expect(byId.get('BR')!.nb).toEqual(['AR', 'BO', 'CO', 'GF', 'GY', 'PE', 'PY', 'SR', 'UY', 'VE']);
    expect(names('BR', 'es')).toEqual(['Argentina', 'Bolivia', 'Colombia', 'Guayana Francesa', 'Guyana', 'Paraguay', 'Perú', 'Surinam', 'Uruguay', 'Venezuela']);
    expect(names('CH', 'es')).toEqual(['Alemania', 'Austria', 'Francia', 'Italia', 'Liechtenstein']);
    expect(names('CH', 'en')).toEqual(['Austria', 'France', 'Germany', 'Italy', 'Liechtenstein']);
    expect(names('BR', 'en')).toEqual(['Argentina', 'Bolivia', 'Colombia', 'French Guiana', 'Guyana', 'Paraguay', 'Peru', 'Suriname', 'Uruguay', 'Venezuela']);
    // The list of the game is left as it was.
    expect(byId.get('BR')!.nb).toEqual(['AR', 'BO', 'CO', 'GF', 'GY', 'PE', 'PY', 'SR', 'UY', 'VE']);
  });

  it('leaves out what the game does not have, and is empty for an island', () => {
    expect(neighboursOf({ nb: ['ES', 'ZZ', 'PT'] }, byId)).toEqual(['ES', 'PT']);
    expect(neighboursOf(byId.get('IS')!, byId)).toEqual([]);
    expect(neighboursOf({}, byId)).toEqual([]);
  });

  it('is every neighbour of every country, each once', () => {
    setLang('es');
    for (const country of INDEX.countries) {
      const said = neighboursOf(country, byId);
      expect([...said].sort(), country.id).toEqual([...(country.nb ?? [])].filter((id) => byId.has(id)).sort());
    }
  });
});

describe('the pictures of a photograph', () => {
  it('are named after it and their width', () => {
    expect(photoSrc('0123456789', 640, '/x/')).toBe('/x/photos/0123456789-640.webp');
    expect(photoSet({ file: '0123456789', sizes: [640, 1280] }, './')).toBe('./photos/0123456789-640.webp 640w, ./photos/0123456789-1280.webp 1280w');
  });
});

describe('a day', () => {
  it('is a year, a month and a day that there was', () => {
    expect(isDay('1889-11-19')).toBe(true);
    expect(isDay('1992-05-11')).toBe(true);
    expect(isDay('1889-11')).toBe(false);
    expect(isDay('1889-13-01')).toBe(false);
    expect(isDay('19-11-1889')).toBe(false);
    expect(isDay('')).toBe(false);
  });

  it('gives its year, as does a year alone', () => {
    expect(yearOfDay('1889-11-19')).toBe(1889);
    expect(yearOfDay('1866')).toBe(1866);
    expect(yearOfDay('')).toBeNull();
    expect(yearOfDay('hace mucho')).toBeNull();
  });
});

describe('where a country is', () => {
  const topo = json<Topology>('public/data/world.json');
  const world = new Map((feature(topo, topo.objects.c as GeometryCollection) as unknown as { features: Geo[] }).features.map((f) => [String(f.id), f]));
  const numbers = (d: string): number[] => (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

  it('is drawn in the middle of the half of the globe that faces whoever looks', () => {
    const brazil = INDEX.countries.find((c) => c.id === 'BR')!;
    const drawn = locator(world, 'BR', brazil.lp, 200)!;
    expect(drawn.globe).toMatch(/^M/);
    expect(drawn.land).toMatch(/^M/);
    expect(drawn.own).toMatch(/^M/);
    // The country is whole, and well inside the square: its outline is not that of the globe.
    const own = numbers(drawn.own);
    expect(own.length).toBeGreaterThan(40);
    expect(Math.min(...own)).toBeGreaterThan(40);
    expect(Math.max(...own)).toBeLessThan(160);
    // The others are one shape, far heavier than its own, and none of it is drawn beyond the square.
    expect(drawn.land.length).toBeGreaterThan(drawn.own.length * 3);
    const land = numbers(drawn.land);
    expect(Math.min(...land)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...land)).toBeLessThanOrEqual(200);
    // What is on the far side is not drawn: Japan adds nothing to the land around Brazil.
    const less = new Map(world);
    less.delete('JP');
    expect(locator(less, 'BR', brazil.lp, 200)!.land).toBe(drawn.land);
    less.delete('AR');
    expect(locator(less, 'BR', brazil.lp, 200)!.land).not.toBe(drawn.land);
  });

  it('is nothing for what the map does not have', () => {
    expect(locator(world, 'ZZ', [0, 0], 200)).toBeNull();
  });

  it('is told by a ring where the country is too small to be seen', () => {
    const at = (id: string) => locator(world, id, INDEX.countries.find((c) => c.id === id)!.lp, 220)!;
    // A spot of colour that the eye finds needs none.
    for (const id of ['BR', 'ES', 'RU', 'UY', 'IE', 'AT', 'KR']) expect(at(id).ring, id).toBeNull();
    // Kiribati is specks over an ocean as wide as a continent: what counts is how much is drawn, not how far apart.
    expect(at('KI').ring).not.toBeNull();
    for (const id of ['VA', 'MC', 'SM', 'NR', 'TV', 'MT', 'SG', 'LU', 'LB', 'GI']) {
      const drawn = at(id);
      expect(drawn.ring, id).not.toBeNull();
      // Where the country is: on the line down the middle of the globe, which is turned to face it, above
      // its middle if the country is north of the equator and below if south.
      const [x, y] = drawn.ring!;
      const north = INDEX.countries.find((c) => c.id === id)!.lp[1] > 0;
      expect(Math.abs(x - 110), id).toBeLessThan(6);
      expect(y, id).toBeGreaterThan(20);
      expect(y, id).toBeLessThan(200);
      expect(y < 110, id).toBe(north);
    }
  }, 30_000); // Multiple projected globes are CPU-heavy; do not mistake a 5 s limit for a failed assertion.

  it('is drawn for countries of every kind: across the line where the day changes, at a pole, an island', () => {
    for (const id of ['FJ', 'KI', 'NZ', 'US', 'AQ', 'GL', 'SJ', 'BV', 'PN', 'EH', 'XK', 'PS', 'TF', 'HM', 'UM'].filter(has)) {
      const country = INDEX.countries.find((c) => c.id === id)!;
      const drawn = locator(world, id, country.lp, 220);
      expect(drawn, id).not.toBeNull();
      expect(drawn!.own.length > 0 || drawn!.ring !== null, id).toBe(true);
    }
  }, 30_000);
});

describe('the flags a country flew before', () => {
  it('are those the game has of it, the oldest first', () => {
    const cards = flownCards('BR', FLAGS, INDEX, '/');
    expect(cards.map((card) => card.years)).toEqual([
      [1889, 1889],
      [1889, 1960],
      [1960, 1968],
      [1968, 1992],
    ]);
    for (const card of cards) expect(card).toMatchObject({ kind: 'past', id: 'BR' });
    const all = flownCards('US', FLAGS, INDEX, '/');
    expect(all.length).toBeGreaterThan(20);
    const from = all.map((card) => card.years![0]);
    expect(from).toEqual([...from].sort((a, b) => a - b));
  });

  it('are none for a country the game has no earlier flag of', () => {
    expect(FLAGS.past?.AD).toBeUndefined();
    expect(flownCards('AD', FLAGS, INDEX, '/')).toEqual([]);
    expect(flownCards('ZZ', FLAGS, INDEX, '/')).toEqual([]);
  });
});

/** A text that says something, with no space at its ends nor two together, and nothing left of how a wiki writes. */
const clean = (text: unknown, what: string) => {
  expect(typeof text, what).toBe('string');
  const said = text as string;
  expect(said.length, what).toBeGreaterThan(0);
  expect(said, what).toBe(said.trim());
  expect(said, what).not.toMatch(/\s{2}|[{}[\]<>|=]|\n|https?:|&\w+;|''/);
};
/** A text in one language of the game or in both, each clean. */
const cleanIn = (said: { es?: string; en?: string } | undefined, what: string) => {
  if (said === undefined) return;
  expect(Object.keys(said).length, what).toBeGreaterThan(0);
  for (const [lang, text] of Object.entries(said)) {
    expect(['es', 'en'], what).toContain(lang);
    clean(text, `${what} (${lang})`);
  }
};

describe('the sheet of every country', () => {
  const sheets = LANDS.map((id) => sheetOf(id));

  it('keeps reviewed accounts distinct from provisional manuscript sections, including inherited flags', () => {
    expect(DRAFT_REASON).toContain('sin cotejo exhaustivo');
    expect(Object.keys(DRAFTS)).toHaveLength(160);
    expect(Object.values(DRAFTS).filter((entry) => !!entry.about)).toHaveLength(160);
    expect(Object.values(DRAFTS).filter((entry) => !!entry.flag)).toHaveLength(149);
    for (const id of LANDS) {
      const sheet = sheetOf(id);
      const draft = DRAFTS[id];
      expect(sheet.reviewPending?.about, `${id} intro status`).toBe(draft?.about ? true : undefined);
      expect(sheet.reviewPending?.flag, `${id} flag status`).toBe(draft?.flag || ['BQ', 'SH'].includes(id) ? true : undefined);
      for (const [section, text, links] of [
        ['about', draft?.about, sheet.sources?.about],
        ['flag', draft?.flag?.text, sheet.sources?.flag],
      ] as const) {
        if (!text) continue;
        expect(section === 'about' ? sheet.about : sheet.flag?.text, `${id} ${section}`).toEqual(text);
        expect(text.es.length, `${id} ${section}`).toBe(text.en.length);
        expect(links, `${id} ${section} references`).toEqual(draft?.sources?.[section]);
        for (const lang of ['es', 'en'] as const) for (const paragraph of text[lang]) clean(paragraph, `${id} ${section} ${lang}`);
      }
      expect(sheet.lead, id).toBeUndefined();
      expect(sheet.flag?.lead, id).toBeUndefined();
    }
    for (const [territory, country] of [['BQ', 'NL'], ['SH', 'GB']] as const) {
      expect(sheetOf(territory).flag?.text).toEqual(sheetOf(country).flag?.text);
      expect(sheetOf(territory).sources?.flag).toEqual(sheetOf(country).sources?.flag);
    }
    expect(sheetOf('ES').reviewPending).toBeUndefined();
    expect(sheetOf('BR').reviewPending).toBeUndefined();
    expect(sheetOf('ZA').reviewPending).toBeUndefined(); // Already corrected independently, not imported from the draft.
  });

  it('is of its country, and says only what a sheet says', () => {
    const known = ['v', 'id', 'official', 'local', 'localLang', 'motto', 'anthem', 'sources', 'reviewPending', 'about', 'history', 'lead', 'flag', 'times', 'flagHistory', 'timeSource', 'timeNote', 'photos', 'arms', 'read', 'readFlag'];
    const ofFlag = ['of', 'status', 'adopted', 'changed', 'changedKind', 'ratio', 'colours', 'called', 'by', 'drawing', 'text', 'lead', 'parts'];
    for (const [i, sheet] of sheets.entries()) {
      expect(sheet.v, LANDS[i]).toBe(1);
      expect(sheet.id).toBe(LANDS[i]);
      for (const key of Object.keys(sheet)) expect(known, `${sheet.id}.${key}`).toContain(key);
      for (const key of Object.keys(sheet.flag ?? {})) expect(ofFlag, `${sheet.id}.flag.${key}`).toContain(key);
      // Brazil alone has a complete hand-written sheet; authored summaries do not invent flag periods or photos.
      if (!WRITTEN.includes(sheet.id)) {
        if (!AUTHORED_ABOUT.includes(sheet.id)) expect(sheet.about, `${sheet.id}.about`).toBeUndefined();
        if (TIMELINES[sheet.id]) expect(sheet.times?.length, `${sheet.id}.times`).toBe(TIMELINES[sheet.id].times.length);
        else expect(sheet.times, `${sheet.id}.times`).toBeUndefined();
        expect(sheet.photos?.length ?? 0, `${sheet.id}.photos`).toBeLessThanOrEqual(1 + (GALLERY[sheet.id]?.length ?? 0) + (RELEASE[sheet.id]?.length ?? 0));
      }
    }
  });

  it('has at its head the photograph that was chosen for it, as it was chosen, light enough and with whose it is', () => {
    const { _: note, ...chosen } = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/data/profiles-heads.json'), 'utf8')) as Record<string, { file: string; es: string; en: string; by?: string; byUrl?: string; focus?: [number, number] }> & { _: string };
    expect(typeof note).toBe('string');
    const ids = Object.keys(chosen);
    // The file is written by hand, one country to a line and in order; and every country it names is one of the game.
    expect(ids).toEqual([...ids].sort());
    for (const id of ids) expect(LANDS, id).toContain(id);
    // Every State and territory now has a photograph (Brazil's is in its hand-written sheet).
    const states = INDEX.countries.filter((c) => c.cl !== 'dep' && hasProfile(c)).map((c) => c.id);
    const territories = INDEX.countries.filter((c) => c.cl === 'dep' && hasProfile(c)).map((c) => c.id);
    expect(states).toHaveLength(198);
    expect(territories).toHaveLength(51);
    expect(ids).toHaveLength(248);
    expect([...WRITTEN, ...ids].sort()).toEqual([...states, ...territories].sort());
    for (const id of territories) expect(ids, id).toContain(id);
    // The Åland attachment calls it «ala»; the game's sheet is AX.
    expect(chosen.AX.file).toBe('Аландские острова - panoramio.jpg');
    // The search for Kingston returned Canadian places, so Norfolk's file was verified directly in Commons.
    expect(chosen.NF.file).toBe('Kingston, Norfolk Island.jpg');
    // Credits that Commons explicitly requires, not merely the uploader's account name.
    expect(chosen.MO).toMatchObject({ by: 'Diego Delso, delso.photo', byUrl: 'https://delso.photo/' });
    expect(chosen.MS.by).toBe('Andrew Shiva / Wikipedia');
    // The first lot: the Spanish-speaking countries and the most populous of the rest. The second: the rest of Europe, and ten more. The third: the next fifty by population.
    for (const id of ['ES', 'MX', 'AR', 'CO', 'PE', 'CL', 'US', 'CN', 'IN', 'JP', 'DE', 'FR', 'GB', 'IT']) expect(ids, id).toContain(id);
    for (const id of ['PT', 'NL', 'GR', 'SE', 'PL', 'CH', 'AT', 'IE', 'VA', 'XK', 'CA', 'MA', 'SA']) expect(ids, id).toContain(id);
    // Nobody is silently skipped, even when the search for a place's name returned pictures of another place.
    const third = 'MG CI CM NP NE AU KP SY ML BF TW MW ZM LK TD KZ SO SN KH ZW GN BJ RW BI TN SS HT JO AE TJ PG AZ IL SL TG LA TM LY KG CG SG LB LR CF OM PS NZ MR KW GE'.split(' ');
    expect(third).toHaveLength(50);
    for (const id of third) expect(ids, id).toContain(id);
    expect(chosen.LK.file).toBe('Sigiriya Rock fortress.jpg');
    expect(chosen.PS.by).toBe('Andrew Shiva / Wikipedia');
    // Every State of Europe has one.
    const europe = INDEX.countries.filter((c) => c.ct === 'EU' && c.cl !== 'dep' && hasProfile(c)).map((c) => c.id);
    expect(europe.length).toBeGreaterThanOrEqual(44);
    for (const id of europe) expect(ids, id).toContain(id);
    const seen = new Set<string>();
    for (const sheet of sheets) {
      if (WRITTEN.includes(sheet.id)) continue;
      const head = chosen[sheet.id];
      expect(head, sheet.id).toBeDefined();
      expect(sheet.photos, sheet.id).toHaveLength(1 + (GALLERY[sheet.id]?.length ?? 0) + (RELEASE[sheet.id]?.length ?? 0));
      const photo = sheet.photos![0];
      expect(photo.title, sheet.id).toBe(head.file);
      expect([photo.es, photo.en], sheet.id).toEqual([head.es, head.en]);
      for (const text of [photo.es, photo.en]) {
        expect(text.length, `${sheet.id}: ${text}`).toBeGreaterThan(3);
        expect(text.length, `${sheet.id}: ${text}`).toBeLessThanOrEqual(100);
        // What is seen, said as a name is: no full stop.
        expect(text, sheet.id).toMatch(/^\p{Lu}.*[^.]$/u);
      }
      expect(photo.focus, sheet.id).toEqual(head.focus);
      if (head.by) expect(photo.by, sheet.id).toBe(head.by);
      expect(photo.byUrl, sheet.id).toBe(head.byUrl);
      if (photo.byUrl) expect(photo.byUrl, sheet.id).toMatch(/^https:\/\//);
      // Each country its own: no photograph is at the head of two sheets.
      expect(seen.has(photo.file), `${sheet.id}: ${photo.title}`).toBe(false);
      seen.add(photo.file);
      expect(photo.file, photo.title).toMatch(/^[0-9a-f]{10}$/);
      expect(photo.title).toMatch(/\.jpe?g$/i);
      // Twice as wide as tall is how it is shown on a wide screen: one much taller or much wider than that loses most of itself.
      expect(photo.w / photo.h, photo.title).toBeGreaterThanOrEqual(1.25);
      expect(photo.w / photo.h, photo.title).toBeLessThanOrEqual(2.4);
      expect(photo.sizes, photo.title).toEqual(WIDTHS.chosen.filter((w) => w <= photo.w));
      expect(photo.sizes.at(-1), photo.title).toBe(1280);
      for (const w of photo.sizes) {
        const file = path.join(ROOT, PICTURES, `${photo.file}-${w}.webp`);
        expect(fs.existsSync(file), file).toBe(true);
        const bytes = fs.statSync(file).size;
        expect(bytes, `${photo.title} ${w}`).toBeGreaterThan(2_000);
        expect(bytes, `${photo.title} ${w}`).toBeLessThan(300_000);
        expect(fs.readFileSync(file).subarray(8, 12).toString('latin1')).toBe('WEBP');
      }
      // Free to show and to make smaller, and said as its licence asks.
      expect(photo.licence, photo.title).toMatch(/^(CC0|CC BY(-SA)? \d\.\d|Public domain)/);
      if (photo.licence.startsWith('CC')) expect(photo.licenceUrl, photo.title).toMatch(/^https:\/\/creativecommons\.org\//);
      if (/^CC BY/.test(photo.licence)) expect(photo.by?.trim(), photo.title).toBeTruthy();
      // A name, not all that the page of the file tells of how it was made.
      if (photo.by) {
        expect(photo.by.length, photo.by).toBeLessThanOrEqual(60);
        expect(photo.by, photo.title).not.toMatch(/\(\s|\s\)|\s,|\.jpe?g|talk|more photos/i);
      }
    }
    expect(seen.size).toBe(ids.filter((id) => !WRITTEN.includes(id)).length);
  });

  it('names the country in full, and says its motto and its anthem, in words that read clean', () => {
    for (const sheet of sheets) {
      const { id } = sheet;
      cleanIn(sheet.official, `${id} official`);
      cleanIn(sheet.anthem, `${id} anthem`);
      if (sheet.local !== undefined) {
        clean(sheet.local, `${id} local`);
        expect(sheet.localLang, id).toMatch(/^[a-z]{2,3}$/);
      } else expect(sheet.localLang, id).toBeUndefined();
      if (sheet.motto) {
        const { text, lang, ...means } = sheet.motto;
        clean(text, `${id} motto`);
        if (lang !== undefined) expect(lang, id).toMatch(/^[a-z]{2,3}$/);
        if (Object.keys(means).length) cleanIn(means, `${id} motto means`);
        // A motto said in a language of the game means what it says.
        if (lang === 'es') expect(means.es, id).toBe(text);
        if (lang === 'en') expect(means.en, id).toBe(text);
        // No slogan of a tourist board, which is what Wikidata often calls a motto.
        expect(text, id).not.toMatch(/visit|discover|tourism|experience|magical|wonder|timeless|inspired by/i);
      }
    }
    const count = (of: (sheet: ProfileFile) => unknown) => sheets.filter((sheet) => of(sheet)).length;
    // As many as the sources give: a fall here is a source read worse than it was.
    expect(count((s) => s.official?.es)).toBeGreaterThanOrEqual(232);
    expect(count((s) => s.official?.en)).toBeGreaterThanOrEqual(236);
    expect(count((s) => s.motto)).toBeGreaterThanOrEqual(160);
    expect(count((s) => s.motto?.es)).toBeGreaterThanOrEqual(158);
    expect(count((s) => s.motto?.en)).toBeGreaterThanOrEqual(155);
    expect(count((s) => s.anthem)).toBeGreaterThanOrEqual(233);
    // Every State of the United Nations is named in full in both languages.
    for (const sheet of sheets) if (INDEX.countries.find((c) => c.id === sheet.id)?.cl === 'un') expect(Object.keys(sheet.official ?? {}).sort(), sheet.id).toEqual(['en', 'es']);
  });

  it('says of its flag the day it was adopted, its proportions and its colours as they are written', () => {
    for (const sheet of sheets) {
      const { id, flag } = sheet;
      if (!flag) continue;
      if (flag.adopted !== undefined) {
        expect(yearOfDay(flag.adopted), `${id} ${flag.adopted}`).not.toBeNull();
        expect(flag.adopted.length === 4 || isDay(flag.adopted), `${id} ${flag.adopted}`).toBe(true);
        // No flag is said to be adopted after today, nor before any flag was.
        expect(yearOfDay(flag.adopted)!, id).toBeGreaterThan(1200);
        expect(yearOfDay(flag.adopted)!, id).toBeLessThanOrEqual(2026);
      }
      if (flag.changedKind !== undefined) {
        expect(flag.changedKind, id).toBe('shades');
        expect(flag.changed, id).toBeDefined();
        expect(flag.text, id).toBeDefined();
        expect(sheet.sources?.flag?.length, id).toBeGreaterThan(0);
      }
      if (flag.changed !== undefined) {
        expect(flag.changed.length === 4 || isDay(flag.changed), `${id} ${flag.changed}`).toBe(true);
        expect(flag.adopted, id).toBeDefined();
        // A year-only revision must follow the adoption year; an exact day must follow an exact day.
        if (flag.changed.length === 4 || flag.adopted?.length === 4)
          expect(yearOfDay(flag.changed)!, id).toBeGreaterThan(yearOfDay(flag.adopted!)!);
        else expect(flag.changed > flag.adopted!, id).toBe(true);
        expect(yearOfDay(flag.changed)!, id).toBeLessThanOrEqual(2026);
      }
      if (flag.ratio !== undefined) {
        expect(flag.ratio, id).toMatch(/^\d+(\.\d+)?:\d+(\.\d+)?$/);
        const [h, w] = flag.ratio.split(':').map(Number);
        // Height to width: no flag of a country is taller than it is wide but for a hair, and none is four times as wide.
        expect(h / w, `${id} ${flag.ratio}`).toBeGreaterThan(0.35);
        expect(h / w, `${id} ${flag.ratio}`).toBeLessThanOrEqual(1);
      }
      if (flag.colours) {
        expect(flag.colours.es.length, id).toBeGreaterThanOrEqual(2);
        expect(flag.colours.en, id).toHaveLength(flag.colours.es.length);
        for (const name of [...flag.colours.es, ...flag.colours.en]) expect(name, id).toMatch(/^[a-záéíóúñ ]+$/);
        expect(new Set(flag.colours.es).size, id).toBe(flag.colours.es.length);
      }
      cleanIn(flag.by, `${id} flag by`);
    }
    const count = (of: (sheet: ProfileFile) => unknown) => sheets.filter((sheet) => of(sheet)).length;
    expect(count((s) => s.flag?.adopted)).toBeGreaterThanOrEqual(228);
    expect(count((s) => s.flag?.ratio)).toBeGreaterThanOrEqual(238);
    expect(count((s) => s.flag?.colours)).toBeGreaterThanOrEqual(225);
  });

  it('relates a design change to the last catalogue drawing only when that range really dates the change', () => {
    for (const sheet of sheets) {
      if (!sheet.flag?.changed || WRITTEN.includes(sheet.id)) continue;
      // HN's 1949 statute specified today's turquoise and arrangement; the catalogue's 2022–2026
      // range records governments switching between shades, not a new legal national flag.
      if (sheet.id === 'HN') {
        expect(sheet.flag.changed).toBe('1949'); // Publication was 26 January; commencement was later.
        expect(sheet.timeNote?.en).toContain('not new adoptions of national flags');
        continue;
      }
      // IT's catalogue drawing ends in 2006, but the decree cites a 2004 *shade specification*.
      // Neither the catalogue range nor the SVG identifies the day those shades took effect.
      if (sheet.id === 'IT') {
        expect(sheet.flag).toMatchObject({ adopted: '1946-06-19', changed: '2004', changedKind: 'shades' });
        expect(sheet.times?.at(-1)).toMatchObject({ now: true, from: 2004 });
        expect(sheet.timeNote?.en).toContain('2006');
        expect(sheet.timeNote?.en).toContain('nor are its SVGs certified Pantone samples');
        expect(sheet.sources?.flag?.some((src) => src.url.includes('dpcm_20060414_precedenze.pdf'))).toBe(true);
        continue;
      }
      const lowered = (FLAGS.past?.[sheet.id] ?? []).map((row) => row[3]);
      if (!lowered.length) {
        // A change can be documented in the written history without an available catalogue drawing.
        const year = yearOfDay(sheet.flag.changed)!;
        expect(sheet.flagHistory?.some((event) => event.year === year || event.when.es.includes(String(year)) && event.when.en.includes(String(year))), sheet.id).toBe(true);
        continue;
      }
      expect(Math.abs(yearOfDay(sheet.flag.changed)! - Math.max(...lowered)), sheet.id).toBeLessThanOrEqual(1);
    }
  });

  it('says whose flag it is of the territories that the game draws with the flag of their country, and of that flag the same as that country', () => {
    const byId = new Map(INDEX.countries.map((c) => [c.id, c]));
    // The game knows which they are (lib/pairs.ts): the territories among the flags that are the same as another.
    const drawn = Object.entries(SAME_FLAG).filter(([id]) => byId.get(id)?.cl === 'dep');
    expect(drawn.map(([id]) => id).sort()).toEqual(['BL', 'BQ', 'BV', 'GF', 'GP', 'HM', 'MF', 'PM', 'RE', 'SH', 'SJ', 'WF', 'YT']);
    const said = sheets.filter((sheet) => sheet.flag?.of !== undefined).map((sheet) => [sheet.id, sheet.flag!.of]);
    expect(said.sort()).toEqual(drawn.sort());
    for (const [id, of] of drawn) {
      // The country it depends on, whose sheet it leads to.
      expect(byId.get(id)?.sov, id).toBe(of);
      expect(has(of), of).toBe(true);
      const mine = sheetOf(id);
      const theirs = sheetOf(of);
      expect(theirs.flag?.of, of).toBeUndefined();
      const { of: _whose, ...flag } = mine.flag!;
      // The territory keeps the owner's flag facts and, where authored, its sourced flag explanation.
      const { text, parts, called: _called, ...facts } = theirs.flag!;
      const { text: mineText, parts: mineParts, ...mineFacts } = flag;
      expect(mineFacts, id).toEqual(facts);
      expect(mineText, id).toEqual(text);
      expect(mineParts, id).toEqual(parts);
      expect(mine.sources?.flag, id).toEqual(theirs.sources?.flag);
      expect(Object.keys(flag).length, id).toBeGreaterThanOrEqual(2);
      expect(mine.readFlag, id).toEqual(theirs.readFlag);
      // Of the territory itself, its own page.
      expect(mine.read, id).not.toEqual(theirs.read);
    }
    expect(sheetOf('RE').flag).toMatchObject({ of: 'FR', adopted: '1794-02-15', ratio: '2:3' });
    // The game draws the FLNKS symbol, which is not a legally adopted territorial flag.
    expect(sheetOf('NC').flag).toMatchObject({ status: 'unofficial', ratio: '1:2' });
    expect(sheetOf('NC').flag?.adopted).toBeUndefined();
    expect(sheetOf('NC').flag?.of).toBeUndefined();
    expect(sheetOf('NC').readFlag?.en).toBe('https://en.wikipedia.org/wiki/Flags_of_New_Caledonia');
  });

  it('leads to the page of the country and of its flag in the Wikipedia of each language', () => {
    for (const sheet of sheets) {
      for (const key of ['read', 'readFlag'] as const) {
        for (const [lang, url] of Object.entries(sheet[key] ?? {})) {
          expect(['es', 'en'], sheet.id).toContain(lang);
          expect(url, sheet.id).toMatch(new RegExp(`^https://${lang}\\.wikipedia\\.org/wiki/[^ ?#]+$`));
        }
      }
      // Every country has a page in both.
      expect(Object.keys(sheet.read ?? {}).sort(), sheet.id).toEqual(['en', 'es']);
    }
  });

  it('never shows Wikipedia excerpts alongside authored country and flag text, retaining both reference links', () => {
    const count = { about: { es: 0, en: 0 }, flag: { es: 0, en: 0 } };
    /** A text of Wikipedia as a sheet may show it: a few paragraphs of whole sentences, with nothing of what plain text leaves behind. */
    const told = (lead: ProfileFile['lead'], links: { es?: string; en?: string } | undefined, max: number, what: string, n: { es: number; en: number }) => {
      if (lead === undefined) return;
      expect(Object.keys(lead).length, what).toBeGreaterThan(0);
      for (const [lang, text] of Object.entries(lead) as ['es' | 'en', string[]][]) {
        const here = `${what} (${lang})`;
        expect(['es', 'en'], here).toContain(lang);
        // The page it is from is the one the sheet leads to in that language.
        expect(links?.[lang], here).toMatch(new RegExp(`^https://${lang}\\.wikipedia\\.org/wiki/`));
        expect(text.length, here).toBeGreaterThanOrEqual(1);
        expect(text.length, here).toBeLessThanOrEqual(3);
        for (const paragraph of text) {
          expect(paragraph, here).toBe(paragraph.trim());
          expect(paragraph.length, here).toBeGreaterThanOrEqual(12);
          // It begins as a sentence does and ends where one ends.
          expect(paragraph, here).toMatch(/^[\p{Lu}\p{N}«“"¿¡(]/u);
          expect(paragraph, here).toMatch(/[.!?…][»”"')\]]*$/);
          // Nothing of what turning a page into plain text leaves: a mark that is not seen, the place of a note, a bracket left empty, a space before a comma.
          expect(paragraph, here).not.toMatch(/[\u200b-\u200f\u202a-\u202e\u00a0\u2060\ufeff]|\s{2}|\n|\[\d+\]|\[cita|\[citation|\(\s*\)|\(\s*[;,:]|[;,:]\s*\)| [,;:.!?]|[{}<>|]|https?:/);
          expect(paragraph.split('(').length, here).toBe(paragraph.split(')').length);
        }
        // As long as there is room for, and no longer; a first sentence that is longer than that is kept whole, up to a point.
        const length = text.join(' ').length;
        expect(length, here).toBeLessThanOrEqual(Math.round(max * 1.6));
        if (/[.!?…][»”"')\]]* \p{Lu}/u.test(text.join(' '))) expect(length, here).toBeLessThanOrEqual(max);
        n[lang]++;
      }
    };
    for (const sheet of sheets) {
      told(sheet.lead, sheet.read, LEAD_MAX.about, `${sheet.id} lead`, count.about);
      told(sheet.flag?.lead, sheet.readFlag, LEAD_MAX.flag, `${sheet.id} flag lead`, count.flag);
      // What somebody wrote for the game is told instead of it, never beside it.
      if (sheet.about) expect(sheet.lead, sheet.id).toBeUndefined();
      if (sheet.flag?.text) expect(sheet.flag.lead, sheet.id).toBeUndefined();
    }
    for (const id of WRITTEN) expect([sheetOf(id).lead, sheetOf(id).flag?.lead], id).toEqual([undefined, undefined]);
    // Every displayed introduction and flag account is now original ES/EN prose, rather than a Wikipedia
    // quotation. Manuscript-derived accounts carry a separate pending-review marker; their references are provisional.
    expect(AUTHORED_ABOUT).toHaveLength(248);
    expect(count.about).toEqual({ es: 0, en: 0 });
    expect(count.flag).toEqual({ es: 0, en: 0 });
    expect(sheets.filter((sheet) => !!sheet.about)).toHaveLength(249);
    expect(sheets.filter((sheet) => !!sheet.flag?.text)).toHaveLength(249);
    expect(sheets.filter((sheet) => !!sheet.flag?.lead)).toHaveLength(0);
    expect(sheets.filter((sheet) => !!sheet.reviewPending?.about)).toHaveLength(160);
    expect(sheets.filter((sheet) => !!sheet.reviewPending?.flag)).toHaveLength(151);
    expect(sheetOf('ST').flag?.lead).toBeUndefined(); // Contradictory exact adoption dates in the two languages.
    expect(sheetOf('TK').flag?.lead).toBeUndefined(); // The old Spanish lead said official approval was still pending.
    expect(LEAD_MAX).toEqual({ about: 640, flag: 480 });
  });

  it('tells of the flag of a territory that flies that of its country what it tells of that flag, and of Palestine and Antarctica what was decided by hand', () => {
    for (const sheet of sheets) if (sheet.flag?.of) expect(sheet.flag.lead, sheet.id).toEqual(sheetOf(sheet.flag.of).flag?.lead);
    expect(sheetOf('RE').flag?.lead).toBeUndefined();
    expect(sheetOf('RE').flag?.text).toEqual(sheetOf('FR').flag?.text); // Inherits the sourced national account.
    expect(sheetOf('RE').sources?.flag).toEqual(sheetOf('FR').sources?.flag);
    expect(sheetOf('RE').lead).toBeUndefined();
    expect(sheetOf('RE').about?.es[0]).toMatch(/^Reunión /);
    expect(sheetOf('RE').reviewPending).toEqual({ about: true });
    // Palestine's encyclopedia links are retained, but its new territorial account is original and cited.
    expect(sheetOf('PS').read).toEqual({ es: 'https://es.wikipedia.org/wiki/Palestina', en: 'https://en.wikipedia.org/wiki/Palestine' });
    expect(sheetOf('PS').lead).toBeUndefined();
    expect(sheetOf('PS').about?.es[0]).toMatch(/^Palestina se refiere a las comunidades y al Estado proclamado/);
    expect(sheetOf('PS').about?.en[0]).toMatch(/^Palestine refers to Palestinian communities and the state proclaimed/);
    expect(sheetOf('PS').sources?.about?.length).toBeGreaterThan(0);
    // Neither Wikipedia flag lead explains the particular Bartram proposal as accurately as the sourced account.
    expect(sheetOf('AQ').flag?.lead).toBeUndefined();
    expect(sheetOf('AQ').lead).toBeUndefined();
    expect(sheetOf('AQ').flag?.text?.en[0]).toContain('not the Antarctic Treaty emblem');
    // Formerly one-sided Wikipedia extracts give way to sourced accounts in both languages.
    for (const id of ['AF', 'GQ', 'HN', 'LV', 'RW', 'TK']) expect(sheetOf(id).flag?.lead, id).toBeUndefined();
    expect(sheetOf('JE').flag?.lead).toBeUndefined(); // The full bilingual account replaces both excerpts.
    expect(sheetOf('JE').flag?.text).toEqual(EDITORIAL.JE.flag?.text);
    expect(sheetOf('RS').flag?.lead).toBeUndefined(); // Original text supersedes the clipped Wikipedia excerpt.
    expect(sheetOf('RS').flag?.text?.es.join(' ')).not.toMatch(/delegación.*Rusia/i); // No unverified delegation.
    expect(sheetOf('TN').flag?.lead).toBeUndefined();
  });

  it('tells of a few what their pages are known to begin with, without the brackets of how they are called elsewhere', () => {
    const first = (id: string, lang: 'es' | 'en') => sheetOf(id).lead?.[lang]?.[0] ?? '';
    expect(first('ES', 'es')).toBe(''); // An original introduction replaces the Wikipedia excerpt.
    expect(first('ES', 'en')).toBe('');
    expect(first('IT', 'es')).toBe(''); // Its cited introduction now replaces the old excerpt.
    expect(sheetOf('IT').about?.es[0]).toMatch(/^Italia se extiende /);
    expect(first('JP', 'es')).toBe(''); // Sigma's sourced bilingual introduction replaces Wikipedia.
    expect(sheetOf('JP').about?.es[0]).toMatch(/^Japón es un archipiélago /);
    expect(first('QA', 'es')).toBe(''); // Chepin T3 replaces the excerpt with sourced prose.
    expect(sheetOf('QA').about?.es[0]).toMatch(/^Catar es una península del golfo Pérsico/);
    expect(first('GI', 'en')).toBe(''); // A sourced introduction replaces the older Wikipedia excerpt.
    expect(sheetOf('GI').about?.en?.[0]).toMatch(/^Gibraltar occupies a narrow rocky peninsula /);
    expect(first('NR', 'en')).toBe(''); // The old excerpt asserted a misleading population superlative.
    expect(sheetOf('NR').about?.en[0]).toMatch(/^Nauru is a small island republic /);
    expect(sheetOf('IT').flag?.lead).toBeUndefined();
    expect(sheetOf('IT').flag?.text?.es[0]).toMatch(/^La bandera republicana /);
    expect(sheetOf('ES').flag?.lead).toBeUndefined();
    expect(sheetOf('LK').flag?.lead).toBeUndefined(); // No stale «teal» Wiki excerpt remains.
  });

  it('says what a few are known to be', () => {
    const of = (id: string) => sheetOf(id);
    expect(of('ES')).toMatchObject({
      official: { es: 'Reino de España', en: 'Kingdom of Spain' },
      local: 'Reino de España',
      localLang: 'es',
      motto: { text: 'Plus ultra', lang: 'la', es: 'Más allá' },
      anthem: { es: 'Marcha Real' },
      flag: { adopted: '1843-10-13', changed: '1981-12-19', ratio: '2:3', colours: { es: ['rojo', 'amarillo'], en: ['red', 'yellow'] } },
    });
    expect(of('US').flag).toMatchObject({ adopted: '1777-06-14', changed: '1960-07-04', ratio: '10:19' });
    expect(of('FR')).toMatchObject({ official: { es: 'República Francesa', en: 'French Republic' }, local: 'République française', localLang: 'fr', motto: { text: 'Liberté, égalité, fraternité', lang: 'fr' } });
    expect(of('CH')).toMatchObject({ official: { es: 'Confederación Suiza' }, flag: { ratio: '1:1' } });
    expect(of('JP').local).toBe('日本国');
    expect(of('LK').official?.en).toBe('Democratic Socialist Republic of Sri Lanka');
    expect(of('IE')).toMatchObject({ local: 'Éire', localLang: 'ga' });
    expect(of('NO')).toMatchObject({ local: 'Kongeriket Norge', localLang: 'nb' });
    expect(of('AR').flag?.ratio).toBe('9:14');
    expect(of('GI')).toMatchObject({ motto: { lang: 'la' }, anthem: { es: 'Himno de Gibraltar · God Save the King' } });
    // Nepal's is no rectangle, and nothing is said of its proportions.
    expect(of('NP').flag?.ratio).toBeUndefined();
    // Whoever has no motto is given none.
    for (const id of ['AU', 'IT', 'MX', 'JP']) expect(of(id).motto, id).toBeUndefined();
  });
});

describe('reviewed histories of all 249 countries and their flags', () => {
  it('keeps a separately cited bilingual country history for every sheet without replacing its introduction', () => {
    expect(typeof HISTORY_REASON).toBe('string');
    expect(Object.keys(HISTORIES).sort()).toEqual([...LANDS].sort());
    for (const id of LANDS) {
      const sheet = sheetOf(id);
      const story = HISTORIES[id];
      expect(sheet.history, id).toEqual(story.history);
      expect(sheet.history?.es.length, id).toBeGreaterThan(0);
      expect(sheet.history?.en.length, id).toBe(sheet.history?.es.length);
      for (const lang of ['es', 'en'] as const) for (const paragraph of sheet.history?.[lang] ?? []) clean(paragraph, `${id} country history (${lang})`);
      expect(sheet.sources?.history?.length, id).toBeGreaterThan(0);
      for (const source of sheet.sources?.history ?? []) {
        cleanIn(source.title, `${id} history reference`);
        expect(new URL(source.url).protocol, id).toBe('https:');
      }
      for (const source of story.historySources ?? []) expect(sheet.sources?.history, id).toContainEqual(source);
      if (WRITTEN.includes(id) || AUTHORED_ABOUT.includes(id)) expect(sheet.about, id).toBeDefined();
      else expect(sheet.about, id).toBeUndefined();
    }
    expect(sheetOf('BR').times).toHaveLength(6);
    expect(sheetOf('BR').photos?.map((photo) => photo.title)).toEqual(sourceOf('BR').photos.map((photo) => photo.file));
  });

  it('has either a researched illustrated chronology or cited milestones, never a catalogue-only succession', () => {
    expect(Object.values(HISTORIES).filter((story) => story.flagHistory).length).toBe(162);
    for (const id of LANDS) {
      const sheet = sheetOf(id);
      const story = HISTORIES[id];
      expect(!!sheet.times, id).toBe(!story.flagHistory);
      if (sheet.times) {
        expect(sheet.flagHistory, id).toBeUndefined();
        expect(sheet.sources?.flagHistory, id).toBeUndefined();
        continue;
      }
      expect(sheet.flagHistory, id).toEqual(story.flagHistory);
      expect(sheet.flagHistory?.length, id).toBeGreaterThan(0);
      let previous = 0;
      for (const milestone of sheet.flagHistory ?? []) {
        expect(milestone.year, id).toBeGreaterThanOrEqual(previous);
        previous = milestone.year;
        cleanIn(milestone.when, `${id} milestone date`);
        cleanIn(milestone.text, `${id} milestone account`);
        if (milestone.status) expect(['proposal', 'unofficial'], id).toContain(milestone.status);
      }
      expect(sheet.sources?.flagHistory?.length, id).toBeGreaterThan(0);
      for (const source of sheet.sources?.flagHistory ?? []) {
        cleanIn(source.title, `${id} flag reference`);
        expect(new URL(source.url).protocol, id).toBe('https:');
      }
      for (const source of story.flagHistorySources ?? []) expect(sheet.sources?.flagHistory, id).toContainEqual(source);
    }
    expect(sheetOf('AQ').flag?.status).toBe('proposal');
    expect(sheetOf('AQ').flagHistory?.some((event) => event.status === 'proposal')).toBe(true);
    expect(sheetOf('SH').flag?.of).toBe('GB');
    expect(sheetOf('SH').flagHistory?.[1].text.en).toContain('Saint Helena');
    expect(sheetOf('ST').flagHistory?.[0].text.es).toContain('no acreditan un único acto legal');
    expect(sheetOf('TK').flagHistory?.at(-1)?.text.en).toContain('royal licence');
  });
});

describe('Chepin’s P0 editorial accounts', () => {
  it('adds sourced ES/EN prose while keeping the earlier histories, photographs, flags and illustrations', () => {
    expect(typeof EDITORIAL_REASON).toBe('string');
    const pilot = ['ES', 'AU', 'UG', 'LK'] as const;
    for (const id of pilot) expect(EDITORIAL[id], id).toBeDefined();
    const photos = { ES: 8, AU: 8, UG: 8, LK: 6 } as const;
    const heads = { ES: 'Granada - View from Mirador de San Nicolás - 02.jpg', AU: 'Sydney (AU), Opera House -- 2019 -- 2280.jpg', UG: 'Kasubi Tombs 20250815 1.jpg', LK: 'Sigiriya Rock fortress.jpg' } as const;
    for (const id of pilot) {
      const sheet = sheetOf(id);
      const entry = EDITORIAL[id];
      expect(sheet.about, id).toEqual(entry.about);
      expect(sheet.sources?.about, id).toEqual(entry.sources?.about);
      expect(sheet.lead, id).toBeUndefined();
      expect(sheet.history, id).toEqual(HISTORIES[id].history);
      expect(sheet.photos, id).toHaveLength(photos[id]);
      expect(sheet.photos?.[0].title, id).toBe(heads[id]);
      expect(sheet.photos?.every((photo) => !!photo.licence && !!photo.title), id).toBe(true);
      if (entry.flag) {
        expect(sheet.flag?.text, id).toEqual(entry.flag.text);
        expect(sheet.flag?.parts, id).toEqual(entry.flag.parts);
        expect(sheet.sources?.flag, id).toEqual(entry.sources?.flag);
        expect(sheet.flag?.lead, id).toBeUndefined();
      } else {
        expect(sheet.flag?.text, id).toEqual(FIXES.UG.flag?.text); // Existing Uganda explanation is not overwritten.
        expect(sheet.sources?.flag, id).toEqual(FIXES.UG.sources?.flag);
      }
    }
    expect(sheetOf('ES').times).toHaveLength(9);
    expect(sheetOf('ES').flag).toMatchObject({ adopted: '1843-10-13', changed: '1981-12-19' });
    expect(sheetOf('AU').flagHistory?.map((event) => event.year)).toEqual([1901, 1903, 1908, 1953]);
    expect(sheetOf('UG').flagHistory?.[1].status).toBe('proposal');
    expect(sheetOf('LK').flag?.text?.en.join(' ')).toContain('green and orange stripes');
    expect(JSON.stringify(sheetOf('LK')).toLowerCase()).not.toContain('teal');
    const antarctica = sheetOf('AQ');
    expect(antarctica.about).toEqual(FIXES.AQ.about);
    expect(antarctica.flag?.text).toEqual(FIXES.AQ.flag?.text);
    expect(antarctica.flag?.status).toBe('proposal');
    expect(antarctica.photos).toHaveLength(6);
    expect(antarctica.flagHistory?.map((event) => event.year)).toEqual([1996, 2002]);
  });
});

describe('Chepin’s first T1 European sheets', () => {
  it('adds reviewed bilingual sources and prose without replacing the existing photos, arms or flag stages', () => {
    const photos = { AL: 8, BA: 6, BY: 6, CZ: 7, DE: 8 } as const;
    const stages = { AL: 6, BA: 2, BY: 8, CZ: 4, DE: 5 } as const;
    for (const id of Object.keys(photos) as (keyof typeof photos)[]) {
      const sheet = sheetOf(id);
      expect(sheet.about, id).toEqual(EDITORIAL[id].about);
      expect(sheet.flag?.text, id).toEqual(EDITORIAL[id].flag?.text);
      expect(sheet.flag?.parts, id).toEqual(EDITORIAL[id].flag?.parts);
      expect(sheet.sources?.about, id).toEqual(EDITORIAL[id].sources?.about);
      expect(sheet.sources?.flag, id).toEqual(EDITORIAL[id].sources?.flag);
      expect(sheet.sources?.history, id).toEqual(expect.arrayContaining(HISTORIES[id].historySources ?? []));
      expect(sheet.history, id).toEqual(HISTORIES[id].history);
      expect(sheet.photos, id).toHaveLength(photos[id]);
      expect(sheet.photos?.every((photo) => !!photo.title && !!photo.licence && photo.sizes.every((size) => fs.existsSync(path.join(ROOT, PICTURES, `${photo.file}-${size}.webp`))), id)).toBe(true);
      expect(sheet.arms, id).toBeDefined();
      expect(sheet.times, id).toHaveLength(stages[id]);
      expect(sheet.times?.map((time) => ({ past: time.past, pastFile: time.pastFile, gone: time.gone, now: time.now, picture: time.picture })), id)
        .toEqual(TIMELINES[id].times.map((time, i) => ({ past: time.past, pastFile: time.pastFile, gone: time.gone, now: time.now, picture: i === 0 && id === 'AL' ? sheet.times?.[0].picture : undefined })));
      expect(sheet.lead, id).toBeUndefined();
      expect(sheet.flag?.lead, id).toBeUndefined();
    }
    expect(sheetOf('BA').times?.[0]).toMatchObject({ past: [0, 1998], from: 1992, to: 1998 });
    expect(sheetOf('BA').timeNote?.en).toContain('zero is not a historical date');
    expect(sheetOf('DE').times?.[2]).toMatchObject({ past: [1947, 1949], from: 1946, to: 1950 });
    expect(sheetOf('DE').timeNote?.en).toContain('not a national flag');
    expect(sheetOf('BY').flag).toMatchObject({ adopted: '1995-06-07', changed: '2012' });
  });
});

describe('Chepin’s complete first T1 batch', () => {
  const ids = ['AL', 'BA', 'BY', 'CZ', 'DE', 'DK', 'EE', 'FO', 'FR', 'GI', 'HR', 'IM', 'IS', 'JE', 'LI', 'MC', 'MT'] as const;
  const photoCount: Record<(typeof ids)[number], number> = {
    AL: 8, BA: 6, BY: 6, CZ: 7, DE: 8, DK: 6, EE: 8, FO: 8, FR: 8,
    GI: 8, HR: 8, IM: 7, IS: 8, JE: 4, LI: 7, MC: 8, MT: 6,
  };
  const illustrated: Record<string, number> = { AL: 6, BA: 2, BY: 8, CZ: 4, DE: 5, FR: 6, HR: 2, IS: 2, JE: 2 };
  const milestones: Record<string, number> = { DK: 2, EE: 6, FO: 4, GI: 2, IM: 3, LI: 3, MC: 2, MT: 3 };

  it('keeps every researched account and citation in sync with its sheet, without losing photographs or flag stages', () => {
    const { rounds } = json<{ rounds: { agent: string[] }[] }>('scripts/data/profiles-completion-batches.json');
    expect(ids).toEqual(rounds[0].agent); // Never report the other person’s list as delivered.
    for (const id of ids) {
      const research = fs.readFileSync(path.join(ROOT, `scripts/data/profiles-research/${id}.md`), 'utf8');
      const sheet = sheetOf(id);
      const editorial = EDITORIAL[id];
      const story = HISTORIES[id];
      expect(research, id).toContain('**Tanda:** T1');
      expect(research, id).toContain('**Responsable:** Chepin');
      expect(sheet.about, id).toEqual(editorial.about);
      expect(sheet.flag?.text, id).toEqual(editorial.flag?.text);
      expect(sheet.flag?.parts, id).toEqual(editorial.flag?.parts);
      expect(sheet.history, id).toEqual(story.history);
      expect(sheet.lead, id).toBeUndefined();
      expect(sheet.flag?.lead, id).toBeUndefined();
      for (const lang of ['es', 'en'] as const) {
        for (const paragraph of editorial.about![lang]!) expect(research, `${id} ${lang} about`).toContain(paragraph);
        for (const paragraph of editorial.flag!.text![lang]!) expect(research, `${id} ${lang} flag`).toContain(paragraph);
      }
      const citations = [
        ...(editorial.sources?.about ?? []), ...(editorial.sources?.flag ?? []),
        ...(story.historySources ?? []), ...(story.flagHistorySources ?? []),
      ];
      if (TIMELINES[id]) expect(research, id).toContain(TIMELINES[id].source);
      for (const source of citations) {
        expect(source.url, id).toMatch(/^https:\/\/[^\s]+$/);
        expect(research, `${id} ${source.url}`).toContain(source.url);
      }
      expect(sheet.sources?.about, id).toEqual(editorial.sources?.about);
      expect(sheet.sources?.flag, id).toEqual(editorial.sources?.flag);
      expect(sheet.sources?.history, id).toEqual(expect.arrayContaining(story.historySources ?? []));
      expect(sheet.photos, id).toHaveLength(photoCount[id]);
      for (const photo of sheet.photos ?? []) {
        expect(photo.title && photo.by && photo.licence && photo.es && photo.en, id).toBeTruthy();
        expect(photo.sizes.every((size) => fs.existsSync(path.join(ROOT, PICTURES, `${photo.file}-${size}.webp`))), id).toBe(true);
      }
      if (illustrated[id]) {
        expect(sheet.times, id).toHaveLength(illustrated[id]);
        expect(sheet.flagHistory, id).toBeUndefined();
        expect(sheet.timeSource, id).toBe(TIMELINES[id].source);
      } else {
        expect(sheet.times, id).toBeUndefined();
        expect(sheet.flagHistory, id).toHaveLength(milestones[id]);
        expect(sheet.flagHistory, id).toEqual(story.flagHistory);
        expect(sheet.sources?.flagHistory, id).toEqual(expect.arrayContaining(story.flagHistorySources ?? []));
      }
    }
    expect(sheetOf('MT').flagHistory?.map((event) => event.year)).toEqual([1942, 1943, 1964]);
    expect(sheetOf('DK').photos?.find((photo) => photo.title === 'Landscape seen from Ellemandsbjerg.jpg')).toMatchObject({
      by: 'Old Dane', licence: 'CC BY-SA 3.0',
      es: 'Vista desde Ellemandsbjerg, península de Helgenæs, Dinamarca',
      en: 'View from Ellemandsbjerg on the Helgenæs peninsula, Denmark',
    });
    expect(sheetOf('FO').flag?.adopted).toBe('1948'); // 1940 was a maritime authorisation.
    expect(sheetOf('IM').flag?.adopted).toBeUndefined(); // Rival sources do not establish an exact day.
    expect(sheetOf('IS').flag).toMatchObject({ adopted: '1918-12-01', changed: '1944' });
    expect(sheetOf('LI').flag?.adopted).toBe('1937');
    expect(sheetOf('FR').sources?.flag?.some((source) => source.url.includes('bbc.com/news/world-europe-59283134'))).toBe(true);
    expect(sheetOf('FR').times?.[4]).toMatchObject({ past: [1974, 2020], from: 1976 });
    expect(sheetOf('HR').flag?.adopted).toBe('1990-12-21');
    expect(sheetOf('GI').flagHistory?.[0].text.en).toContain('does not mean the flag was adopted in 1502');
  });
});

describe('Sigma T1: independently checked AT and AX, without importing their manuscripts', () => {
  it('keeps two researched bilingual revisions and only links sources actually opened in this review', () => {
    for (const id of ['AT', 'AX']) {
      const reviewed = fs.readFileSync(path.join(ROOT, `scripts/data/profiles-research/${id}.md`), 'utf8');
      const original = fs.readFileSync(path.join(ROOT, `scripts/data/profiles-research/sigma-uploads/batch-01/${id}.md`), 'utf8');
      const sheet = sheetOf(id);
      const entry = EDITORIAL[id];
      expect(reviewed, id).toContain('revisión parcial');
      expect(original, id).toContain('2026-11-29'); // Declared by the attachment, NOT certified as an access date.
      expect(reviewed, id).toContain('no registrada');
      expect(entry.about?.es, id).toHaveLength(2);
      expect(entry.about?.en, id).toHaveLength(2);
      expect(entry.flag?.text?.es, id).toHaveLength(2);
      expect(entry.flag?.text?.en, id).toHaveLength(2);
      expect(sheet.about, id).toEqual(entry.about);
      expect(sheet.flag?.text, id).toEqual(entry.flag?.text);
      expect(sheet.flag?.parts, id).toEqual(entry.flag?.parts);
      expect(sheet.sources?.about, id).toEqual(entry.sources?.about);
      expect(sheet.sources?.flag, id).toEqual(entry.sources?.flag);
      expect(sheet.lead, id).toBeUndefined();
      expect(sheet.flag?.lead, id).toBeUndefined();
      expect(sheet.flag?.text?.es[0], id).toContain('4:3'); // Standard icons, not the legal ratios.
      expect(sheet.flag?.text?.en[0], id).toContain('4:3');
      expect(fs.readFileSync(path.join(ROOT, 'node_modules/flag-icons/flags/4x3', `${id.toLowerCase()}.svg`), 'utf8')).toContain('viewBox="0 0 640 480"');
      expect(sheet.history, id).toEqual(HISTORIES[id].history);
      expect(sheet.sources?.history, id).toEqual(expect.arrayContaining(HISTORIES[id].historySources ?? []));
    }
    const aland = sheetOf('AX');
    expect(aland.sources?.flag?.some((source) => source.url.includes('regeringen.ax'))).toBe(false); // Not opened directly.
    expect(aland.sources?.flagHistory?.some((source) => source.url.includes('regeringen.ax'))).toBe(false);
  });

  it('does not mistake medieval arms for a national flag or a 1918 plan for a successful hoisting', () => {
    const austria = sheetOf('AT');
    expect(austria.flag).toMatchObject({ adopted: '1945-05-01', ratio: '2:3' });
    expect(austria.about?.en[1]).toContain('does not mean');
    expect(austria.flag?.text?.en[0]).toContain('not for every civilian flag');
    expect(austria.timeSource).toBe(TIMELINES.AT.source);
    expect(austria.times).toMatchObject([
      { past: [1804, 1867], from: 1804, to: 1918 },
      { now: true, from: 1945, when: { en: '1918–1938 and since 1945' } },
    ]);
    expect(austria.timeNote?.en).toContain('not a single modern national flag');
    expect(austria.photos).toHaveLength(7);
    expect(austria.photos?.find((p) => p.title === 'Winter snow in Kitzbühel.jpg')).toMatchObject({
      es: 'Una calle nevada de Austria', en: 'A snow-covered street in Austria', by: 'Valerii Tkachenko', licence: 'CC BY 2.0',
    });
    expect(austria.photos?.find((p) => p.title === 'Catedral de San Esteban, Viena, Austria, 2020-01-31, DD 84.jpg')).toMatchObject({
      by: 'Diego Delso', byUrl: 'https://delso.photo/', licence: 'CC BY-SA 4.0',
    });
  });

  it('distinguishes Åland’s unofficial triband, right to a flag, first hoisting and act', () => {
    const aland = sheetOf('AX');
    expect(aland.flag).toMatchObject({ adopted: '1954', ratio: '17:26' });
    expect(aland.flag?.text?.en[1]).toContain('3 April 1954');
    expect(aland.flag?.text?.en[1]).toContain('7 April');
    expect(aland.flag?.text?.en[1]).toContain('proposed 1992 legislation');
    expect(aland.flagHistory?.map((event) => event.year)).toEqual([1922, 1952, 1954]);
    expect(aland.flagHistory?.[0].status).toBe('unofficial');
    expect(aland.flagHistory?.[0].text.en).toContain('1935');
    expect(aland.sources?.flagHistory).toEqual(expect.arrayContaining(HISTORIES.AX.flagHistorySources ?? []));
    expect(FLAGS.past?.AX).toBeUndefined(); // No historical SVG inserted without rights and provenance.
    expect(aland.photos).toHaveLength(4);
    expect(aland.photos?.find((p) => p.title === 'Jomala church 2 retouched.jpg')).toMatchObject({
      by: 'MrFinland / AlMare (retoque)', licence: 'CC BY-SA 3.0',
    });
  });
});

describe('Sigma’s 15 uploads: local audit, not historical approval', () => {
  it('retains the 283 archived bytes, correct ownership, future-dated access claims and a reproducible review matrix', () => {
    const audit = inspectArchive() as {
      entries: { rel: string; sha: string; kind: string }[];
      byCode: Map<string, { urls: string[]; dates: (string | null)[]; photoClaim: number | null; photos: number }>;
      counts: { total: number }[];
    };
    const manifest = fs.readFileSync(path.join(ROOT, 'scripts/data/profiles-research/sigma-uploads/MANIFEST-LOCAL-SHA256.txt'), 'utf8');
    const matrix = fs.readFileSync(path.join(ROOT, 'scripts/data/profiles-research/sigma-uploads/MATRIZ-DE-COTEJO.md'), 'utf8');
    expect(audit.entries).toHaveLength(283);
    expect(audit.entries.filter((row) => row.kind === 'aux')).toHaveLength(34);
    expect(audit.byCode.size).toBe(249);
    expect(manifest).toBe(audit.entries.map(({ rel, sha }) => `${sha}  ${rel}`).join('\n') + '\n');
    for (const { rel, sha } of audit.entries) {
      const bytes = fs.readFileSync(path.join(ROOT, 'scripts/data/profiles-research/sigma-uploads', rel));
      expect(createHash('sha256').update(bytes).digest('hex'), rel).toBe(sha);
    }
    expect(matrix).toBe(matrixOf(audit));
    const { pilot, rounds } = json<{ pilot: { user: string[]; agent: string[] }; rounds: { user: string[]; agent: string[] }[] }>('scripts/data/profiles-completion-batches.json');
    const sigma = [...pilot.user, ...rounds.flatMap((round) => round.user)];
    expect(sigma).toHaveLength(124);
    expect(sigma.filter((id) => pilot.agent.includes(id) || rounds.some((round) => round.agent.includes(id)))).toEqual([]);
    expect(sigma.flatMap((id) => audit.byCode.get(id)!.dates)).toHaveLength(451);
    for (const id of sigma) {
      const row = audit.byCode.get(id)!;
      expect(row.dates, id).toHaveLength(row.urls.length);
      expect(row.dates.every((date) => date === '2026-11-29'), id).toBe(true); // Future as of 15 November 2026.
    }
    expect(sigma.filter((id) => { const row = audit.byCode.get(id)!; return row.photoClaim !== null && row.photoClaim !== row.photos; })).toHaveLength(10);
    expect(matrix).toContain('Los otros 110 aún no se han integrado selectivamente desde sus borradores');
    for (const id of ['AT', 'AX', 'BE', 'BG', 'CH', 'FI', 'IE', 'IT', 'LU']) {
      expect(matrix, id).toContain(`[Revisión parcial](../${id}.md)`);
    }
    expect(matrix).toContain('no del ZIP de GitHub');
  });

  it('keeps BE’s only supported changes local and its constitutional ratio and adoption claims cautious', () => {
    const sheet = sheetOf('BE');
    const entry = EDITORIAL.BE;
    const research = fs.readFileSync(path.join(ROOT, 'scripts/data/profiles-research/BE.md'), 'utf8');
    expect(research).toContain('parcial');
    expect(sheet.about).toEqual(entry.about);
    expect(sheet.flag?.text).toEqual(entry.flag?.text);
    expect(sheet.flag?.parts).toEqual(entry.flag?.parts);
    expect(sheet.sources?.about).toEqual(entry.sources?.about);
    expect(sheet.sources?.flag).toEqual(entry.sources?.flag);
    expect(sheet.sources?.history).toEqual(expect.arrayContaining(HISTORIES.BE.historySources ?? []));
    expect(sheet.sources?.flagHistory).toEqual(expect.arrayContaining(HISTORIES.BE.flagHistorySources ?? []));
    expect(sheet.flag).toMatchObject({ adopted: '1831', ratio: '13:15' });
    expect(sheet.flag?.text?.es[0]).toContain('artículo 193');
    expect(sheet.flag?.text?.en[1]).toContain('4:3');
    expect(sheet.flag?.text?.en.join(' ')).not.toContain('constitutional ratio');
    expect(sheet.flagHistory?.map((event) => event.year)).toEqual([1830, 1831]);
    expect(sheet.lead).toBeUndefined();
    expect(sheet.flag?.lead).toBeUndefined();
    expect(sheet.photos).toHaveLength(8);
    expect(sheet.photos?.[0]).toMatchObject({ file: 'ab8ec3a93d', by: 'Diego Delso', byUrl: 'https://delso.photo/', licence: 'CC BY-SA 4.0' });
    // The eight Commons file pages were checked individually; keep their existing author and licence attached to each WebP.
    expect(sheet.photos?.map(({ file, by, licence }) => [file, by, licence])).toEqual([
      ['ab8ec3a93d', 'Diego Delso', 'CC BY-SA 4.0'],
      ['856e589c33', 'Trougnouf (Benoit Brummer)', 'CC BY 4.0'],
      ['627845ae04', 'EmDee', 'CC BY-SA 4.0'],
      ['979a5f9b7e', 'Akinom', 'Public domain'],
      ['65baa56253', 'Jean-Pol GRANDMONT', 'CC BY 3.0'],
      ['8ad2fe4305', 'Fred Romero from Paris, France', 'CC BY 2.0'],
      ['2549ddf96a', 'Stemgée, Daan', 'CC BY 4.0'],
      ['03442627ed', 'William Murphy from Dublin, Ireland', 'CC BY-SA 2.0'],
    ]);
    expect(fs.readFileSync(path.join(ROOT, 'docs/flags/be.svg'), 'utf8')).toContain('viewBox="0 0 640 480"');
  });

  it('blocks TF’s claim that the game draws France rather than the TAAF emblem', () => {
    const original = fs.readFileSync(path.join(ROOT, 'scripts/data/profiles-research/sigma-uploads/batch-11/TF.md'), 'utf8');
    const review = fs.readFileSync(path.join(ROOT, 'scripts/data/profiles-research/TF.md'), 'utf8');
    const tf = fs.readFileSync(path.join(ROOT, 'docs/flags/tf.svg'), 'utf8');
    const fr = fs.readFileSync(path.join(ROOT, 'docs/flags/fr.svg'), 'utf8');
    expect(original).toContain('**bandera de Francia**');
    expect(review).toContain('sin integrar');
    const sheet = sheetOf('TF');
    expect(sheet.flag?.of).toBeUndefined();
    expect(sheet.flag?.text?.en[0]).toContain('TAAF monogram');
    // These seven Commons credits were compared separately, not inferred from the manuscript's blanket approval.
    expect(sheet.photos?.map(({ file, by, licence }) => [file, by, licence])).toEqual([
      ['270696928b', 'Cousin jf', 'CC BY-SA 4.0'],
      ['db364ec3cb', 'franek2', 'CC BY-SA 3.0'],
      ['6e7f24b9b6', 'franek2', 'CC BY-SA 3.0'],
      ['921d07fe15', 'franek2', 'CC BY-SA 3.0'],
      ['876c2dc8d9', 'Antoine Lamielle', 'CC BY-SA 4.0'],
      ['4b11e656cf', 'Antoine Lamielle', 'CC BY-SA 4.0'],
      ['32e32972e0', 'NASA Earth Observatory', 'Public domain'],
    ]);
    expect(tf).toContain('flag-icons-tf');
    expect(tf).not.toBe(fr);
  });
});

describe('Chepin’s second T2 batch', () => {
  const ids = ['NO', 'PT', 'RO', 'RS', 'SE', 'SM', 'UA', 'VA', 'AM', 'BN', 'BT', 'CX', 'GE', 'ID', 'IL', 'IN', 'IQ'] as const;
  const photoCount: Record<(typeof ids)[number], number> = {
    NO: 8, PT: 8, RO: 6, RS: 8, SE: 8, SM: 6, UA: 8, VA: 8, AM: 7,
    BN: 3, BT: 7, CX: 4, GE: 8, ID: 7, IL: 7, IN: 8, IQ: 5,
  };
  const illustrated: Record<string, number> = { PT: 5, RO: 6, RS: 6, UA: 4, IN: 2, IQ: 6 };
  const milestones: Record<string, number> = { NO: 4, SE: 2, SM: 1, VA: 3, AM: 2, BN: 2, BT: 5, CX: 2, GE: 1, ID: 1, IL: 2 };

  it('preserves the existing gallery and flag succession while publishing cited bilingual prose for all seventeen', () => {
    const { rounds } = json<{ rounds: { agent: string[]; user: string[] }[] }>('scripts/data/profiles-completion-batches.json');
    expect(ids).toEqual(rounds[1].agent);
    expect(ids.filter((id) => rounds[1].user.includes(id))).toEqual([]); // A Sigma delivery is separate.
    for (const id of ids) {
      const research = fs.readFileSync(path.join(ROOT, `scripts/data/profiles-research/${id}.md`), 'utf8');
      const sheet = sheetOf(id);
      const entry = EDITORIAL[id];
      const story = HISTORIES[id];
      expect(research, id).toContain('**Tanda:** T2');
      expect(research, id).toContain('**Responsable:** Chepin');
      expect(entry?.about?.es, id).toHaveLength(2);
      expect(entry?.about?.en, id).toHaveLength(2);
      expect(entry?.flag?.text?.es, id).toHaveLength(2);
      expect(entry?.flag?.text?.en, id).toHaveLength(2);
      expect(sheet.about, id).toEqual(entry.about);
      expect(sheet.flag?.text, id).toEqual(entry.flag?.text);
      expect(sheet.flag?.parts, id).toEqual(entry.flag?.parts);
      expect(sheet.lead, id).toBeUndefined();
      expect(sheet.flag?.lead, id).toBeUndefined();
      expect(sheet.history, id).toEqual(story.history);
      expect(sheet.sources?.about, id).toEqual(entry.sources?.about);
      expect(sheet.sources?.flag, id).toEqual(entry.sources?.flag);
      expect(sheet.sources?.history, id).toEqual(expect.arrayContaining(story.historySources ?? []));
      for (const lang of ['es', 'en'] as const) {
        for (const paragraph of entry.about![lang]!) expect(research, `${id} ${lang} intro`).toContain(paragraph);
        for (const paragraph of entry.flag!.text![lang]!) expect(research, `${id} ${lang} flag`).toContain(paragraph);
      }
      const citations = [...(entry.sources?.about ?? []), ...(entry.sources?.flag ?? []), ...(story.historySources ?? []), ...(story.flagHistorySources ?? [])];
      if (TIMELINES[id]) expect(research, id).toContain(TIMELINES[id].source);
      for (const source of citations) {
        expect(source.url, id).toMatch(/^https:\/\/[^\s]+$/);
        expect(research, `${id} ${source.url}`).toContain(source.url);
      }
      expect(sheet.photos, id).toHaveLength(photoCount[id]);
      for (const photo of sheet.photos ?? []) {
        expect(photo.title && photo.by && photo.licence && photo.es && photo.en, id).toBeTruthy();
        expect(photo.sizes.every((size) => fs.existsSync(path.join(ROOT, PICTURES, `${photo.file}-${size}.webp`))), id).toBe(true);
      }
      if (illustrated[id]) {
        expect(sheet.times, id).toHaveLength(illustrated[id]);
        expect(sheet.flagHistory, id).toBeUndefined();
        expect(sheet.timeSource, id).toBe(TIMELINES[id].source);
        expect(sheet.times?.map(({ picture: _picture, ...time }) => time), id)
          .toEqual(TIMELINES[id].times.map(({ picture: _picture, ...time }) => time));
      } else {
        expect(sheet.times, id).toBeUndefined();
        expect(sheet.flagHistory, id).toHaveLength(milestones[id]);
        expect(sheet.flagHistory, id).toEqual(story.flagHistory);
        expect(sheet.sources?.flagHistory, id).toEqual(expect.arrayContaining(story.flagHistorySources ?? []));
      }
    }
  });

  it('keeps dates and kinds of flags distinct without changing technical image identifiers', () => {
    expect(sheetOf('PT').flag?.adopted).toBe('1911-06-19'); // Ratification, not the 30 June specification.
    expect(sheetOf('RS').flag).toMatchObject({ adopted: '2004-08-17', changed: '2010-11-23' });
    expect(sheetOf('SM').flag?.adopted).toBe('2011-08-09'); // Effective after publication.
    expect(sheetOf('VA').flag?.adopted).toBe('1929'); // The first raising was on 8 June, not adoption on 7 June.
    expect(sheetOf('IQ').flag?.adopted).toBe('2008'); // 22 January was a vote, not a proved effective date.
    expect(sheetOf('BT').flag?.adopted).toBeUndefined(); // FIAV does not establish an adoption in 1969.
    for (const id of ['AM', 'IN']) expect(sheetOf(id).flag?.by, id).toBeUndefined();
    expect(sheetOf('IN').times?.[0]).toMatchObject({ past: [1858, 1947], from: 1880, to: 1947 });
    expect(sheetOf('IN').timeNote?.en).toContain('colonial Red Ensign');
    expect(sheetOf('RO').times?.[1].text.en).toContain('actual flying is unverified');
    expect(sheetOf('UA').times?.[0].text.en).toContain('variations in stripe order');
    expect(sheetOf('CX').flagHistory?.[1].text.en).toContain('territorial');
    expect(sheetOf('ID').flag?.parts?.[0].en[1]).toContain('courage'); // Law 24/2009 elucidation.
    for (const id of ['BV', 'SJ']) {
      expect(sheetOf(id).flag?.text, id).toEqual(sheetOf('NO').flag?.text);
      expect(sheetOf(id).sources?.flag, id).toEqual(sheetOf('NO').sources?.flag);
    }
  });
});

describe('Chepin’s third T3 batch, still local for review', () => {
  const ids = ['KH', 'KP', 'LB', 'MN', 'MO', 'MY', 'OM', 'PK', 'PS', 'QA', 'SA', 'SY', 'TL', 'TM', 'TW', 'UZ', 'YE'] as const;
  const illustrated: Record<string, number> = { KH: 6, MN: 2, MY: 2, SA: 3, SY: 6, TM: 4, TW: 2, YE: 4 };
  const milestones: Record<string, number> = { KP: 2, LB: 2, MO: 2, OM: 3, PK: 1, PS: 6, QA: 4, TL: 2, UZ: 1 };
  const photoCount: Record<(typeof ids)[number], number> = {
    KH: 8, KP: 8, LB: 8, MN: 8, MO: 4, MY: 5, OM: 6, PK: 7, PS: 8,
    QA: 8, SA: 8, SY: 8, TL: 4, TM: 6, TW: 8, UZ: 8, YE: 8,
  };

  it('preserves all seventeen galleries and publishes only cited bilingual accounts and reviewed flag events', () => {
    const { rounds } = json<{ rounds: { agent: string[]; user: string[] }[] }>('scripts/data/profiles-completion-batches.json');
    expect(ids).toEqual(rounds[2].agent);
    expect(ids.every((id) => !rounds[2].user.includes(id))).toBe(true);
    for (const id of ids) {
      const research = fs.readFileSync(path.join(ROOT, `scripts/data/profiles-research/${id}.md`), 'utf8');
      const sheet = sheetOf(id), entry = EDITORIAL[id], story = HISTORIES[id];
      expect(research, id).toContain('**Tanda:** Chepin T3');
      expect(research, id).toContain('**Responsable:** Chepin');
      expect(entry.about?.es, id).toHaveLength(2);
      expect(entry.about?.en, id).toHaveLength(2);
      expect(entry.flag?.text?.es, id).toHaveLength(2);
      expect(entry.flag?.text?.en, id).toHaveLength(2);
      expect(sheet.about, id).toEqual(entry.about);
      expect(sheet.flag?.text, id).toEqual(entry.flag?.text);
      expect(sheet.flag?.parts, id).toEqual(entry.flag?.parts);
      expect(sheet.lead, id).toBeUndefined();
      expect(sheet.flag?.lead, id).toBeUndefined();
      expect(sheet.history, id).toEqual(story.history);
      expect(sheet.sources?.about, id).toEqual(entry.sources?.about);
      expect(sheet.sources?.flag, id).toEqual(entry.sources?.flag);
      for (const lang of ['es', 'en'] as const) {
        for (const paragraph of entry.about![lang]!) expect(research, `${id} ${lang} intro`).toContain(paragraph);
        for (const paragraph of entry.flag!.text![lang]!) expect(research, `${id} ${lang} flag`).toContain(paragraph);
      }
      for (const source of [...(entry.sources?.about ?? []), ...(entry.sources?.flag ?? [])]) {
        expect(source.url, id).toMatch(/^https:\/\/[^\s]+$/);
        expect(research, `${id} ${source.url}`).toContain(source.url);
      }
      expect(sheet.photos, id).toHaveLength(photoCount[id]);
      for (const photo of sheet.photos ?? []) {
        expect(photo.title && photo.by && photo.licence && photo.es && photo.en, id).toBeTruthy();
        expect(photo.sizes.every((size) => fs.existsSync(path.join(ROOT, PICTURES, `${photo.file}-${size}.webp`))), id).toBe(true);
      }
      if (illustrated[id]) {
        expect(sheet.times, id).toHaveLength(illustrated[id]);
        expect(sheet.flagHistory, id).toBeUndefined();
        expect(sheet.timeSource, id).toBe(TIMELINES[id].source);
        expect(research, id).toContain(TIMELINES[id].source);
        expect(sheet.times?.map(({ picture: _picture, ...time }) => time), id)
          .toEqual(TIMELINES[id].times.map(({ picture: _picture, ...time }) => time));
      } else {
        expect(sheet.times, id).toBeUndefined();
        expect(sheet.flagHistory, id).toHaveLength(milestones[id]);
        expect(sheet.flagHistory, id).toEqual(story.flagHistory);
        expect(sheet.sources?.flagHistory, id).toEqual(expect.arrayContaining(story.flagHistorySources ?? []));
      }
    }
  });

  it('keeps design, use, legal change and territorial status distinct', () => {
    expect(sheetOf('KH').flag?.adopted).toBe('1948'); // Design, before readoption in 1993.
    expect(sheetOf('KP').flag?.changed).toBe('2026'); // Proportions published in 2026, not first adoption.
    expect(sheetOf('MN').flag?.changed).toBeUndefined(); // A technical standard is not a new flag.
    expect(sheetOf('MO').flagHistory?.[1].year).toBe(1999); // Regional design approved in 1993.
    expect(sheetOf('OM').history?.es[0]).toContain('nunca fue colonia británica');
    expect(sheetOf('OM').history?.en[0]).toContain('never a British colony');
    expect(sheetOf('OM').flag?.ratio).toBe('4:7');
    expect(sheetOf('PS').flag?.adopted).toBe('1964-12-01');
    expect(sheetOf('QA').flag).toMatchObject({ adopted: '1960', ratio: '11:28' });
    expect(sheetOf('QA').flag?.by).toBeUndefined();
    expect(sheetOf('SY').flag?.adopted).toBe('2025-03-13');
    expect(sheetOf('TL').flagHistory?.[1].year).toBe(2002); // Restoration, not new design.
    expect(sheetOf('TM').flag).toMatchObject({ adopted: '1992-02-19', changed: '2001-01-24', ratio: '2:3' });
    expect(sheetOf('TM').timeSource).toBe('https://www.crwflags.com/fotw/flags/tm.html');
    expect(sheetOf('TM').times?.at(-1)?.text.es).not.toContain('pasó de la proporción 1:2');
    expect(sheetOf('TW').flag?.adopted).toBe('1928-12-17');
  });
});

describe('Chepin’s corrected blockers, staged locally for review', () => {
  const photoCount = { LR: 5, NC: 4, NF: 4, TN: 6, YT: 8, ZA: 8 } as const;

  it('uses sourced original introductions, retains existing galleries and never treats uploaded drafts as published', () => {
    for (const [id, total] of Object.entries(photoCount)) {
      const sheet = sheetOf(id), entry = EDITORIAL[id];
      expect(sheet.about, id).toEqual(entry.about);
      expect(sheet.lead, id).toBeUndefined();
      expect(sheet.sources?.about, id).toEqual(entry.sources?.about);
      expect(sheet.photos, id).toHaveLength(total);
      expect(sheet.photos?.slice(1 + (GALLERY[id]?.length ?? 0)), id)
        .toEqual(RELEASE[id].map(({ sha256: _hash, ...photo }) => photo));
      for (const photo of sheet.photos ?? []) {
        expect(photo.title && photo.by && photo.licence && photo.es && photo.en, `${id}: ${photo.title}`).toBeTruthy();
        expect(photo.sizes.every((w) => fs.existsSync(path.join(ROOT, PICTURES, `${photo.file}-${w}.webp`))), id).toBe(true);
      }
      if (entry.flag) {
        expect(sheet.flag?.text, id).toEqual(entry.flag.text);
        expect(sheet.flag?.parts, id).toEqual(entry.flag.parts);
        expect(sheet.flag?.lead, id).toBeUndefined();
        expect(sheet.sources?.flag, id).toEqual(entry.sources?.flag);
      }
    }
  });

  it('separates legal status, provenance and distinct dates of use', () => {
    const nc = sheetOf('NC');
    expect(nc.flag).toMatchObject({ status: 'unofficial', ratio: '1:2' });
    expect(nc.flag?.adopted).toBeUndefined();
    expect(nc.flag?.of).toBeUndefined(); // The drawing is of the FLNKS, not the French tricolour.
    expect(nc.flag?.text?.es.join(' ')).toContain('no fue vinculante');
    expect(nc.flag?.text?.en.join(' ')).toContain('not to an enacted standard'); // The 1:2 drawing is not a legal ratio.
    expect(nc.flagHistory?.map((event) => [event.year, event.status])).toEqual([[1984, 'unofficial'], [2010, 'unofficial']]);
    expect(nc.sources?.flagHistory?.map((source) => source.url)).toContain('https://questions.assemblee-nationale.fr/q17/17-3732QE.htm');

    const yt = sheetOf('YT');
    expect(yt.flag?.of).toBe('FR');
    expect(yt.flag?.text).toEqual(sheetOf('FR').flag?.text);
    expect(yt.sources?.flag).toEqual(sheetOf('FR').sources?.flag);
    expect(yt.about?.es.join(' ')).toContain('el juego muestra la tricolor francesa');
    expect(yt.about?.en.join(' ')).toContain('the French tricolour');
    expect(yt.about?.es.join(' ')).not.toContain('Yibuti'); // The uploaded draft's mix-up belongs in the review, not the public sheet.

    const za = sheetOf('ZA');
    expect(za.flag).toMatchObject({ adopted: '1994-04-27', ratio: '2:3' });
    expect(za.flag?.by?.en).toMatch(/Brownell/);
    expect(za.flag?.text?.es.join(' ')).toContain('triángulo negro');
    expect(za.flag?.text?.en.join(' ')).toContain('no colour has a universal meaning');
    expect(za.times?.map((time) => time.from)).toEqual(TIMELINES.ZA.times.map((time) => time.from));
    expect(za.photos?.find((photo) => photo.file === 'fcbedabe07')?.en).toContain('geotag conflicts');

    const tn = sheetOf('TN');
    expect(tn.flag?.adopted).toBeUndefined(); // 1959: constitutional description, 1999: design specifications.
    expect(tn.flag?.ratio).toBe('2:3');
    expect(tn.flag?.text?.en.join(' ')).toContain('does not reproduce every legal dimension to scale');
    expect(tn.sources?.flag?.map((source) => source.url)).toContain('https://lake.jort.tn/journal-officiel/fr/1999/054.pdf');
    expect(tn.times?.map((time) => time.from)).toEqual([1831, 1999]);

    const lr = sheetOf('LR');
    expect(lr.flag).toMatchObject({ adopted: '1847', ratio: '10:19' });
    expect(lr.flag?.by?.en).toContain('Susannah Lewis');
    expect(lr.flag?.text?.en.join(' ')).toContain('24 August 1847');
    expect(lr.flag?.text?.en.join(' ')).toContain('According to that account'); // Neither the 1847 act nor an eyewitness report was checked.
    expect(lr.flag?.text?.es.join(' ')).toContain('26 de julio');
    expect(lr.flagHistory?.[0].when.en).toContain('first unfurled');
    expect(lr.flagHistory?.[0].text.en).toContain('According to the accounts');
    expect(lr.sources?.flag?.map((source) => source.url)).toContain('https://fiav.org/wp-content/uploads/2021/03/ICV02-19.pdf');
    expect(lr.sources?.flagHistory?.map((source) => source.url)).toContain('https://www.crwflags.com/fotw/flags/lr.html');

    const nf = sheetOf('NF');
    expect(nf.flag).toMatchObject({ adopted: '1980', ratio: '1:2' }); // Two government booklets call 11 January proclamation/adoption; the law commenced on the 17th.
    expect(nf.flag?.text?.es.join(' ')).toContain('11 de enero de 1980');
    expect(nf.flag?.text?.en.join(' ')).toContain('17 January');
    expect(nf.flag?.lead).toBeUndefined(); // The old Spanish and English Wikipedia leads disagreed on the date.
    expect(nf.flagHistory?.map((event) => event.when.en)).toEqual([
      '11 January 1980 · proclamation in a government booklet',
      '17 January 1980 · the Act takes effect',
    ]);
    expect(nf.sources?.flag?.map((source) => source.url)).toContain('https://www.legislation.gov.au/C2015Q00187/asmade/text');
    expect(nf.sources?.flagHistory?.map((source) => source.url)).toContain('https://www.legislation.gov.au/C2015Q00187/asmade/text');
    expect(fs.readFileSync(path.join(ROOT, 'docs/flags/nf.svg'), 'utf8')).toContain('viewBox="0 0 640 480"'); // Icon, not statutory 1:2 flag.

    const as = sheetOf('AS');
    expect(as.flag).toMatchObject({ adopted: '1960', ratio: '1:2' }); // The 1:2 figure is from FOTW, not a law checked here.
    expect(as.about?.en.join(' ')).toContain('Rose and Swains atolls');
    expect(as.history?.es.join(' ')).toContain('17 de octubre de 1960');
    expect(as.history?.en.join(' ')).toContain('revised in 1967');
    expect(as.flag?.text?.es.join(' ')).toContain('FOTW señala el 27');
    expect(as.flag?.text?.en.join(' ')).toContain('FOTW gives the 27th');
    expect(as.flag?.lead).toBeUndefined(); // Previous ES lead asserted 24 April; the flag fact asserted 17.
    expect(as.lead).toBeUndefined(); // Previous introduction was a Wikipedia quotation.
    expect(as.times?.map((time) => time.past)).toEqual([[1912, 1959], [1959, 1960], undefined]);
    expect(as.times?.at(-1)?.text.es).not.toContain('17 de abril de 1960');
    expect(as.times?.at(-1)?.text.en).toContain('sources disagree');
    expect(as.timeSource).toBe('https://www.govinfo.gov/content/pkg/CDOC-108hdoc97/html/CDOC-108hdoc97.htm');
    expect(as.sources?.flag?.map((source) => source.url)).toContain('https://radewagen.house.gov/media-center/press-releases/amata-requests-presidential-proclamation-honor-american-samoa-flag-day');
    expect(as.sources?.history?.map((source) => source.url)).toContain('https://asbar.org/revised-constitution-of-american-samoa/');
    expect(as.photos).toHaveLength(6);
    expect(as.photos?.find((photo) => photo.title === 'Pola island.jpg')?.en).toContain('camera geotag conflicts');
    expect(fs.readFileSync(path.join(ROOT, 'docs/flags/as.svg'), 'utf8')).toContain('viewBox="0 0 640 480"');
  });
});

describe('GW, ST and MS: independently researched proposals, not approved submissions', () => {
  const ids = ['GW', 'ST', 'MS'] as const;
  const photoCounts = { GW: 5, ST: 7, MS: 5 } as const;

  it('replaces contradictory or absent excerpts with original cited prose without replacing photos', () => {
    for (const id of ids) {
      const sheet = sheetOf(id);
      const entry = EDITORIAL[id];
      const dossier = fs.readFileSync(path.join(ROOT, `scripts/data/profiles-research/${id}.md`), 'utf8');
      expect(dossier, id).toContain('no aprobada ni publicada');
      expect(entry?.about?.es, id).toHaveLength(2);
      expect(entry?.about?.en, id).toHaveLength(2);
      expect(entry?.flag?.text?.es, id).toHaveLength(2);
      expect(entry?.flag?.text?.en, id).toHaveLength(2);
      expect(sheet.about, id).toEqual(entry.about);
      expect(sheet.flag?.text, id).toEqual(entry.flag?.text);
      expect(sheet.flag?.parts, id).toEqual(entry.flag?.parts);
      expect(sheet.sources?.about, id).toEqual(entry.sources?.about);
      expect(sheet.sources?.flag, id).toEqual(entry.sources?.flag);
      expect(sheet.lead, id).toBeUndefined();
      expect(sheet.flag?.lead, id).toBeUndefined();
      for (const section of ['about', 'flag'] as const) for (const source of entry.sources?.[section] ?? []) {
        expect(dossier, `${id} ${section}: ${source.url}`).toContain(source.url);
      }
      expect(sheet.history, id).toEqual(HISTORIES[id].history);
      expect(sheet.sources?.history, id).toEqual(expect.arrayContaining(HISTORIES[id].historySources ?? []));
      expect(sheet.sources?.flagHistory, id).toEqual(expect.arrayContaining(HISTORIES[id].flagHistorySources ?? []));
      expect(sheet.flagHistory, id).toEqual(HISTORIES[id].flagHistory);
      expect(sheet.photos, id).toHaveLength(photoCounts[id]);
      expect(sheet.photos?.slice(1), id).toEqual(RELEASE[id].map(({ sha256: _hash, ...photo }) => photo));
      expect(sheet.photos?.every((photo) => photo.sizes.every((w) => fs.existsSync(path.join(ROOT, PICTURES, `${photo.file}-${w}.webp`)))), id).toBe(true);
    }
  });

  it('does not mistake independence, first raising, shield or later redesign for one adoption day', () => {
    const gw = sheetOf('GW');
    expect(gw.flag).toMatchObject({ adopted: '1973', ratio: '1:2' });
    expect(gw.flag?.text?.en.join(' ')).toContain('Portugal recognised the new state in 1974');
    expect(gw.flag?.text?.es.join(' ')).toContain('1973');
    expect(gw.flagHistory?.[0].text.es).toContain('constitución fechada el 24 de septiembre');
    expect(gw.photos?.[0].es).toContain('isla de Orango');
    expect(gw.photos?.at(-1)?.en).toContain('identified on Commons');

    const st = sheetOf('ST');
    expect(st.flag).toMatchObject({ adopted: '1975', ratio: '1:2' });
    expect(st.flag?.text?.en.join(' ')).toContain('only 1975 is given');
    expect(st.flagHistory?.[0].text.en).toContain('5 November');
    expect(st.flagHistory?.[0].text.es).toContain('18 de septiembre');
    expect(st.flagHistory?.[0].text.es).not.toContain('adoptó el 12');
    expect(st.sources?.flag?.map((s) => s.url)).toContain('https://media.un.org/photo/en/asset/oun7/oun7595040');

    const ms = sheetOf('MS');
    expect(ms.flag).toMatchObject({ adopted: '1962', changed: '1999' });
    expect(ms.flag?.text?.en.join(' ')).toContain('not an original order examined here');
    expect(ms.flag?.text?.es.join(' ')).toContain('escudo, que el Gobierno fecha en 1909');
    expect(ms.flagHistory?.map((event) => event.year)).toEqual([1962, 1999]);
    expect(ms.flagHistory?.[0].when.en).toContain('according to government');
    expect(ms.photos?.find((p) => p.title === 'Panorama---Montserrat.jpg')?.en).toContain('Northwestern coast');
    expect(ms.photos?.[0].by).toBe('Andrew Shiva / Wikipedia');
  });
});

describe('GF, GP, MF and WF: distinct territories sharing the French national flag', () => {
  const ids = ['GF', 'GP', 'MF', 'WF'] as const;
  const photoCounts = { GF: 8, GP: 8, MF: 3, WF: 5 } as const;
  const fr = sheetOf('FR');

  it('uses independent introductions but inherits one sourced national flag explanation', () => {
    for (const id of ids) {
      const sheet = sheetOf(id), entry = EDITORIAL[id], story = HISTORIES[id];
      const dossier = fs.readFileSync(path.join(ROOT, `scripts/data/profiles-research/${id}.md`), 'utf8');
      expect(dossier, id).toContain('no aprobada ni publicada');
      expect(entry.about?.es, id).toHaveLength(2);
      expect(entry.about?.en, id).toHaveLength(2);
      expect(entry.flag, id).toBeUndefined(); // One explanation is inherited from France, not copied into four entries.
      expect(sheet.about, id).toEqual(entry.about);
      expect(sheet.sources?.about, id).toEqual(entry.sources?.about);
      expect(sheet.lead, id).toBeUndefined();
      expect(sheet.flag?.of, id).toBe('FR');
      expect(sheet.flag?.adopted, id).toBe('1794-02-15'); // A French national date, not local adoption.
      expect(sheet.flag?.text, id).toEqual(fr.flag?.text);
      expect(sheet.flag?.parts, id).toEqual(fr.flag?.parts);
      expect(sheet.sources?.flag, id).toEqual(fr.sources?.flag);
      expect(sheet.flag?.lead, id).toBeUndefined();
      expect(sheet.history, id).toEqual(story.history);
      expect(sheet.sources?.history, id).toEqual(expect.arrayContaining(story.historySources ?? []));
      expect(sheet.flagHistory, id).toEqual(story.flagHistory);
      expect(sheet.sources?.flagHistory, id).toEqual(expect.arrayContaining(story.flagHistorySources ?? []));
      for (const source of entry.sources?.about ?? []) expect(dossier, `${id}: ${source.url}`).toContain(source.url);
      expect(sheet.photos, id).toHaveLength(photoCounts[id]);
      expect(sheet.photos?.slice(1), id).toEqual(RELEASE[id].map(({ sha256: _hash, ...photo }) => photo));
      for (const photo of RELEASE[id]) {
        const file = path.join(ROOT, PICTURES, `${photo.file}-640.webp`);
        expect(fs.existsSync(file), `${id}: ${photo.title}`).toBe(true);
        expect(createHash('sha256').update(fs.readFileSync(file)).digest('hex'), `${id}: ${photo.title}`).toBe(photo.sha256);
      }
    }
  });

  it('does not erase regional symbols, Dutch autonomy, or cautious photo credits', () => {
    const gf = sheetOf('GF');
    expect(gf.about?.es.join(' ')).toContain('antiguo Consejo General en 2010');
    expect(gf.about?.en.join(' ')).toContain('local green-and-yellow flag');
    expect(gf.photos?.find((p) => p.title === "Panorama depuis l'île Royale.jpg")?.en).toContain('Saint-Joseph');
    expect(gf.photos?.find((p) => p.title === 'Ariane 5ES rolls out.jpg')?.by).toContain('Thilo Kranz');

    const gp = sheetOf('GP');
    expect(gp.about?.es.join(' ')).toContain('actos culturales o deportivos');
    expect(gp.photos?.find((p) => p.title === 'Sommet de la Soufrière.jpg')?.en).toContain('Fumaroles');
    expect(gp.photos?.find((p) => p.title === 'Sommet de la Soufrière.jpg')?.es).not.toContain('cráter');

    const mf = sheetOf('MF');
    expect(mf.about?.es.join(' ')).toContain('país autónomo del Reino');
    expect(mf.about?.en.join(' ')).toContain('Sint Maarten');
    expect(mf.sources?.history?.map((source) => source.url)).toContain('https://www.crwflags.com/fotw/flags/mf.html');

    const wf = sheetOf('WF');
    expect(wf.about?.es.join(' ')).toContain('cuatro triángulos blancos');
    expect(wf.flagHistory?.[0].text.es).toContain('sobre todo fuera de las islas');
    expect(wf.sources?.flagHistory?.map((source) => source.url)).toContain('https://www.crwflags.com/fotw/flags/wf.html');
    expect(fs.readFileSync(path.join(ROOT, 'scripts/data/profiles-research/WF.md'), 'utf8')).toContain('contradictoria');
  });
});

describe('six previously monolingual flag leads, replaced by sourced bilingual explanations', () => {
  const ids = ['AF', 'GQ', 'HN', 'LV', 'RW', 'TK'] as const;
  const photoCounts = { AF: 7, GQ: 8, HN: 8, LV: 6, RW: 8, TK: 6 } as const;

  it('keeps the introductions, histories, photos and encyclopaedia links while replacing only flag leads', () => {
    for (const id of ids) {
      const sheet = sheetOf(id), entry = EDITORIAL[id], history = HISTORIES[id];
      const dossier = fs.readFileSync(path.join(ROOT, `scripts/data/profiles-research/${id}.md`), 'utf8');
      expect(dossier, id).toContain('no aprobada ni publicada');
      expect(entry.about, id).toBeUndefined(); // The earlier flag correction remains independent of the later draft introduction.
      expect(sheet.about, id).toEqual(DRAFTS[id].about);
      expect(sheet.reviewPending?.about, id).toBe(true);
      expect(sheet.reviewPending?.flag, id).toBeUndefined();
      expect(sheet.lead, id).toBeUndefined();
      expect(sheet.flag?.text, id).toEqual(entry.flag?.text);
      expect(sheet.flag?.text?.es, id).toHaveLength(2);
      expect(sheet.flag?.text?.en, id).toHaveLength(2);
      expect(sheet.flag?.lead, id).toBeUndefined(); // Including the formerly hidden, misleading language.
      expect(sheet.sources?.flag, id).toEqual(entry.sources?.flag);
      expect(sheet.readFlag?.es, id).toMatch(/^https:\/\/es\.wikipedia\.org\/wiki\//);
      expect(sheet.readFlag?.en, id).toMatch(/^https:\/\/en\.wikipedia\.org\/wiki\//);
      for (const source of entry.sources?.flag ?? []) expect(dossier, `${id}: ${source.url}`).toContain(source.url);
      expect(sheet.history, id).toEqual(history.history);
      if (sheet.times) expect(sheet.times, id).toHaveLength(TIMELINES[id].times.length);
      else expect(sheet.flagHistory, id).toEqual(history.flagHistory);
      expect(sheet.photos, id).toHaveLength(photoCounts[id]);
    }
  });

  it('now has flag prose in both languages for all 249, without equating votes, publication or re-use with adoption', () => {
    for (const id of LANDS) {
      const flag = sheetOf(id).flag;
      const prose = flag?.text ?? flag?.lead;
      expect(prose?.es?.length, `${id} flag.es`).toBeGreaterThan(0);
      expect(prose?.en?.length, `${id} flag.en`).toBeGreaterThan(0);
    }
    const af = sheetOf('AF');
    expect(af.flag).toMatchObject({ adopted: '1997', drawing: { file: 'af.svg' } });
    expect(af.flag?.changed).toBeUndefined();
    expect(af.flag?.text?.en.join(' ')).toContain('1996');
    expect(af.flag?.text?.en.join(' ')).toContain('August 2021');
    expect(af.flag?.text?.en.join(' ')).toContain('de facto');

    const gq = sheetOf('GQ');
    expect(gq.flag?.adopted).toBe('1979-08-21');
    expect(gq.flag?.text?.es.join(' ')).toContain('1968 sin escudo');
    expect(gq.flag?.text?.es.join(' ')).not.toMatch(/1973|1978/); // Disputed intermediate arms date stays unfixed.

    const hn = sheetOf('HN');
    expect(hn.flag).toMatchObject({ adopted: '1866-02-16', changed: '1949' });
    expect(hn.flag?.text?.en.join(' ')).toContain('ten days after publication');
    expect(hn.flag?.text?.es.join(' ')).toContain('UNAH izó turquesa');
    expect(hn.flag?.text?.en.join(' ')).toContain('original issue of La Gaceta has not been checked');

    const lv = sheetOf('LV');
    expect(lv.flag).toMatchObject({ adopted: '1921-06-15', changed: '1990' });
    expect(lv.flag?.text?.es.join(' ')).toContain('15 de febrero de 1990');
    expect(lv.flag?.text?.es.join(' ')).toContain('4 de marzo');
    expect(lv.flag?.text?.es.join(' ')).toContain('27 de febrero');

    const rw = sheetOf('RW');
    expect(rw.flag?.adopted).toBe('2001-12-31');
    expect(rw.flag?.text?.en.join(' ')).toContain('voted to change');
    expect(rw.flag?.text?.en.join(' ')).toContain('launched on 31 December');
    expect(rw.flag?.text?.es.join(' ')).not.toContain('riqueza mineral'); // Not in the opened flag law.

    const tk = sheetOf('TK');
    expect(tk.flag?.adopted).toBeUndefined();
    expect(tk.flag?.text?.es.join(' ')).toContain('2008 y febrero de 2009');
    expect(tk.flag?.text?.en.join(' ')).toContain('royal licence in August 2009');
    expect(tk.flag?.text?.en.join(' ')).toContain('launched in Tokelau in October');
  });
});

describe('six Sigma T1 accounts proposed locally, not approved submissions', () => {
  const ids = ['BG', 'CH', 'FI', 'IE', 'IT', 'LU'] as const;
  const photoCounts = { BG: 5, CH: 8, FI: 6, IE: 8, IT: 8, LU: 6 } as const;

  it('replaces both Wikipedia excerpts with cited bilingual prose without displacing history or photos', () => {
    for (const id of ids) {
      const sheet = sheetOf(id), entry = EDITORIAL[id], history = HISTORIES[id];
      const dossier = fs.readFileSync(path.join(ROOT, `scripts/data/profiles-research/${id}.md`), 'utf8');
      expect(dossier, id).toContain('no aprobada ni publicada');
      expect(dossier, id).not.toContain('fecha exacta de acceso: 15-11-2026');
      expect(dossier, id).toContain('fecha exacta de acceso no consta');
      expect(sheet.lead, id).toBeUndefined();
      expect(sheet.flag?.lead, id).toBeUndefined();
      expect(sheet.about, id).toEqual(entry.about);
      expect(sheet.flag?.text, id).toEqual(entry.flag?.text);
      expect(sheet.flag?.parts, id).toEqual(entry.flag?.parts);
      expect(sheet.sources?.about, id).toEqual(entry.sources?.about);
      expect(sheet.sources?.flag, id).toEqual(entry.sources?.flag);
      for (const source of [...entry.sources!.about!, ...entry.sources!.flag!]) expect(dossier, `${id}: ${source.url}`).toContain(source.url);
      expect(sheet.read?.es, id).toMatch(/^https:\/\/es\.wikipedia\.org\/wiki\//);
      expect(sheet.readFlag?.en, id).toMatch(/^https:\/\/en\.wikipedia\.org\/wiki\//);
      expect(sheet.history, id).toEqual(history.history);
      expect(sheet.photos, id).toHaveLength(photoCounts[id]);
      expect(sheet.photos?.slice(1).map((photo) => photo.file), id).toEqual(RELEASE[id].map((photo) => photo.file));
    }
  });

  it('separates origins, laws, provisional drawings and shade specifications from adoption', () => {
    const bg = sheetOf('BG');
    expect(bg.flag).toMatchObject({ adopted: '1879-04-16', changed: '1990' });
    expect(bg.times?.[0].when?.en).toContain('use unverified');
    expect(bg.times?.at(-1)).toMatchObject({ now: true, from: 1990 });
    expect(bg.photos?.[0].by).toBe('© Plamen Agov • studiolemontree');

    const ch = sheetOf('CH');
    expect(ch.flag).toMatchObject({ adopted: '1848', ratio: '1:1' });
    expect(ch.flagHistory?.at(-1)?.when.en).toContain('coat-of-arms');
    const fi = sheetOf('FI');
    expect(fi.flag).toMatchObject({ adopted: '1918', ratio: '11:18' });
    expect(fi.flag?.text?.en.join(' ')).toContain('28 May');
    expect(fi.flag?.text?.en.join(' ')).toContain('29');
    expect(fi.photos?.find((photo) => photo.title === 'Smoke Sauna (395139052).jpg'))
      .toMatchObject({ es: 'Una sauna de humo tradicional en Finlandia', en: 'A traditional smoke sauna in Finland' });
    const ie = sheetOf('IE');
    expect(ie.flag).toMatchObject({ adopted: '1922', ratio: '1:2' });
    expect(ie.flagHistory?.map((item) => item.year)).toEqual([1848, 1922, 1937]);

    const it = sheetOf('IT');
    expect(it.flag).toMatchObject({ adopted: '1946-06-19', changed: '2004', changedKind: 'shades', ratio: '2:3' });
    expect(it.times?.[2]).toMatchObject({ past: [2003, 2006], from: 2003, to: 2006 });
    expect(it.times?.[2].when?.en).toContain('shades not dated');
    expect(it.timeNote?.en).toContain('nor are its SVGs certified Pantone samples');
    expect(it.photos?.[0].by).toBe('Diliff; edited by Vassil');
    const lu = sheetOf('LU');
    expect(lu.flag?.adopted).toBe('1972-06-23');
    expect(lu.flag?.text?.en.join(' ')).toContain('2:1');
    expect(lu.photos?.[0]).toMatchObject({ by: 'Diego Delso, delso.photo', byUrl: 'https://delso.photo/' });
  });
});

describe('Sigma’s reviewed P0 pilot, kept local for approval', () => {
  const ids = ['AD', 'CA', 'JP', 'SH', 'NZ'] as const;
  const heads = {
    AD: 'Vista de Andorra la Vieja, Andorra, 2013-12-30, DD 01.JPG',
    CA: 'Peyto Lake-Banff NP-Canada.jpg',
    JP: 'Kodaki fuji frm shojinko refurb.jpg',
    SH: "View of Sandy Bay from Diana's Peak.jpg",
    NZ: 'MilfordSound.jpg',
  } as const;
  const photoCount = { AD: 5, CA: 8, JP: 8, SH: 6, NZ: 6 } as const;
  const originals = {
    AD: 'd60b3aafdc3ed55ba9645d29aa74c8586231dfaffc7e746c99b6c54675a5f225',
    CA: '96e6e84273807f5b5a4e765cdeb876a5b9758259c78b3301e4f9c8524f985d0d',
    JP: '8d8f7c5619f0e96a27e6547e7c7b8b06c6b110ba57119aa82667bac0bbf51a4f',
    NZ: '6d97be240de10af838f9e4b3c183512c003172a495e24964ee6abb1014926f82',
    SH: 'da127aa0d530ca75f1b7785aa3f71041569cacc869897ff6b644944cc721a479',
  } as const;

  it('keeps the five Sigma submissions byte-for-byte and links each revised dossier to its original', () => {
    for (const id of ids) {
      const original = fs.readFileSync(path.join(ROOT, `scripts/data/profiles-research/sigma-p0-originals/${id}.md`));
      const revised = fs.readFileSync(path.join(ROOT, `scripts/data/profiles-research/${id}.md`), 'utf8');
      expect(createHash('sha256').update(original).digest('hex'), id).toBe(originals[id]);
      expect(revised, id).toContain(`](sigma-p0-originals/${id}.md)`);
      expect(revised, id).toContain('**Fechas de acceso por URL:** no registradas.');
      expect(revised, id).not.toMatch(/\| 2026-11-(15|29) \|/);
    }
  });

  it('publishes the reviewed bilingual accounts and checked citations without displacing any photos or arms', () => {
    const { pilot } = json<{ pilot: { user: string[]; agent: string[] } }>('scripts/data/profiles-completion-batches.json');
    expect(ids).toEqual(pilot.user);
    for (const id of ids) {
      expect(pilot.agent, id).not.toContain(id); // Sigma and Chepin have distinct pilots.
      const research = fs.readFileSync(path.join(ROOT, `scripts/data/profiles-research/${id}.md`), 'utf8');
      const entry = EDITORIAL[id];
      const story = HISTORIES[id];
      const sheet = sheetOf(id);
      expect(research, id).toContain('**Tanda:** P0');
      expect(research, id).toContain('**Responsable:** Sigma');
      expect(entry.about?.es, id).toHaveLength(2);
      expect(entry.about?.en, id).toHaveLength(2);
      expect(sheet.about, id).toEqual(entry.about);
      expect(sheet.lead, id).toBeUndefined();
      expect(sheet.history, id).toEqual(story.history);
      expect(sheet.sources?.about, id).toEqual(entry.sources?.about);
      expect(sheet.sources?.history, id).toEqual(expect.arrayContaining(story.historySources ?? []));
      for (const lang of ['es', 'en'] as const) {
        for (const paragraph of entry.about?.[lang] ?? []) expect(research, `${id} ${lang} introduction`).toContain(paragraph);
        for (const paragraph of entry.flag?.text?.[lang] ?? []) expect(research, `${id} ${lang} flag`).toContain(paragraph);
      }
      const citations = [...(entry.sources?.about ?? []), ...(entry.sources?.flag ?? []), ...(story.historySources ?? []), ...(story.flagHistorySources ?? [])];
      for (const source of citations) {
        expect(source.url, id).toMatch(/^https:\/\/[^\s]+$/);
        expect(research, `${id}: ${source.url}`).toContain(source.url);
      }
      expect(sheet.photos, id).toHaveLength(photoCount[id]);
      expect(sheet.photos?.[0].title, id).toBe(heads[id]);
      for (const photo of sheet.photos ?? []) {
        expect(photo.title && photo.by && photo.licence && photo.es && photo.en, id).toBeTruthy();
        expect(photo.sizes.every((w) => fs.existsSync(path.join(ROOT, PICTURES, `${photo.file}-${w}.webp`))), `${id}: ${photo.title}`).toBe(true);
      }
      if (id === 'SH') expect(sheet.arms, id).toBeUndefined(); // Borrowed British flag, not the local shield.
      else expect(sheet.arms?.by, id).toBeTruthy();
      if (entry.flag) {
        expect(entry.flag.text?.es, id).toHaveLength(2);
        expect(entry.flag.text?.en, id).toHaveLength(2);
        expect(sheet.flag?.text, id).toEqual(entry.flag.text);
        expect(sheet.flag?.parts, id).toEqual(entry.flag.parts);
        expect(sheet.flag?.lead, id).toBeUndefined();
        expect(sheet.sources?.flag, id).toEqual(entry.sources?.flag);
      } else {
        expect(id).toBe('SH'); // Inherited flag explanation cannot be overridden locally.
        expect(sheet.flag?.of).toBe('GB');
        expect(sheet.flag?.lead).toEqual(sheetOf('GB').flag?.lead);
        expect(sheet.sources?.flag).toEqual(sheetOf('GB').sources?.flag);
        expect(sheet.about?.es.join(' ')).toContain('no la bandera propia de la isla');
        expect(sheet.about?.en.join(' ')).toContain("not the island's own flag");
      }
    }
  });

  it('distinguishes origin, maritime use, official declaration and first raising in the displayed adoption date', () => {
    expect(sheetOf('AD').flag?.adopted).toBe('1942-12-22'); // 1866 was the tricolour's origin.
    expect(sheetOf('CA').flag?.adopted).toBe('1965-01-28'); // First raised on 15 February.
    expect(sheetOf('JP').flag?.adopted).toBe('1999-08-13'); // 1870 was a merchant-ship order.
    expect(sheetOf('NZ').flag?.adopted).toBe('1902-03-24'); // Proclaimed on 12 June; 1981 act reaffirmed it.
    const andorra = sheetOf('AD');
    expect(andorra.flagHistory?.map((event) => event.year)).toEqual([1866, 1930, 1942, 1993, 1996]);
    expect(andorra.flagHistory?.[2].text.en).toContain('declared');
    expect(andorra.flagHistory?.[4].text.en).toContain('provisionally');
    const japan = sheetOf('JP');
    expect(japan.flagHistory?.map((event) => event.year)).toEqual([1870, 1999]);
    expect(japan.flagHistory?.[0].text.en).toContain('merchant');
    expect(japan.flag?.text?.en[1]).toContain('older 7:10 design');
    const nz = sheetOf('NZ');
    expect(nz.flagHistory?.map((event) => event.year)).toEqual([1834, 1840, 1869, 1902, 1982, 2016]);
    expect(nz.flagHistory?.[3].text.en).toContain('24 March');
    expect(nz.flagHistory?.[4].text.en).toContain('1981 act');
    expect(nz.flagHistory?.[5].status).toBe('proposal');
    expect(nz.about?.es[0]).toContain('Nueva Zelanda, o Aotearoa');
    const saintHelena = sheetOf('SH');
    expect(saintHelena.flag).toMatchObject({ of: 'GB', adopted: sheetOf('GB').flag?.adopted });
    const shownSH = fs.readFileSync(path.join(ROOT, 'docs/flags/sh.svg'), 'utf8');
    const shownGB = fs.readFileSync(path.join(ROOT, 'docs/flags/gb.svg'), 'utf8');
    expect(shownSH.replace('flag-icons-sh', 'flag-icons-gb')).toBe(shownGB); // Same drawing under the territory's code.
    expect(saintHelena.flagHistory?.map((event) => event.year)).toEqual([1801, 1984, 2002, 2013, 2019]);
    expect(saintHelena.flagHistory?.[0].text.en).toContain('UK flag shown by the game');
    expect(JSON.stringify(saintHelena.flagHistory)).not.toContain('4 October 1984'); // Not sourced officially.
  });

  it('retains all four credited Canadian flag pictures and warns that the first SVG is a later variant', () => {
    const canada = sheetOf('CA');
    expect(canada.times?.map((time) => time.past ?? time.now)).toEqual([[1868, 1921], [1921, 1957], [1957, 1965], true]);
    expect(canada.times?.[0]).toMatchObject({ from: 1871, to: 1921, when: { en: expect.stringContaining('later drawing') } });
    expect(canada.timeNote?.es).toContain('no está acreditado como dibujo exacto de 1868');
    expect(canada.timeSource).toBe('https://www.canada.ca/en/canadian-heritage/services/flag-canada-history/timeline-national-flag.html');
    expect(canada.flag?.text?.es[0]).toContain('15 de febrero');
    for (const [i, time] of canada.times!.entries()) {
      expect(time.picture, `CA ${i}`).toBeUndefined(); // Flags are SVGs, not new uncredited photographs.
      if (!time.past) continue;
      const file = FLAGS.past?.CA?.[i][0];
      expect(file, `CA ${i}`).toBeDefined();
      expect(fs.existsSync(path.join(ROOT, 'docs/flags/commons', file!)), file).toBe(true);
      expect(CREDITS.files[file!]?.[0], file).toMatch(/^Flag of Canada/);
      expect(CREDITS.files[file!]?.[1], file).toBeTruthy();
    }
    expect(FLAGS.past?.CA?.[0][0]).toBe('5ead80d525.svg');
    expect(CREDITS.files['5ead80d525.svg'][0]).toBe('Flag of Canada (1868–1921).svg'); // Commons title, not historical proof.
    expect(CREDITS.files['5ead80d525.svg'][1]).toBe('Greentubing~commonswiki');
  });
});

describe('sourced polar accounts and additional Commons galleries', () => {
  it('adds bilingual text and its real sources without replacing a photograph, an emblem or a Wikipedia link', () => {
    for (const id of CURATED) {
      const sheet = sheetOf(id);
      const fix = FIXES[id];
      expect(sheet.about, id).toEqual(fix.about);
      expect(sheet.about?.es, id).toHaveLength(2);
      expect(sheet.about?.en, id).toHaveLength(2);
      expect(sheet.lead, id).toBeUndefined(); // Authored accounts are not labelled as Wikipedia excerpts.
      expect(sheet.sources, id).toMatchObject(fix.sources!);
      expect(sheet.sources?.about?.length, id).toBeGreaterThan(0);
      for (const sources of Object.values(sheet.sources ?? {})) for (const source of sources ?? []) {
        cleanIn(source.title, `${id} source`);
        expect(new URL(source.url).protocol, id).toBe('https:');
      }
      expect(sheet.read?.es, id).toMatch(/^https:\/\/es\.wikipedia\.org\/wiki\//);
      expect(sheet.read?.en, id).toMatch(/^https:\/\/en\.wikipedia\.org\/wiki\//);
      expect(sheet.photos, id).toHaveLength(1 + GALLERY[id].length + (RELEASE[id]?.length ?? 0));
      expect(sheet.photos?.[0].by, id).toBeTruthy();
      expect(sheet.photos?.[0].licence, id).toMatch(/^(CC BY(-SA)? \d|Public domain)/);
      expect(JSON.stringify(sheet), id).not.toContain('Placeholder');
      // The upload's dated historical events are not flag periods; no earlier flag exists in the catalogue.
      expect(FLAGS.past?.[id], id).toBeUndefined();
      expect(sheet.times, id).toBeUndefined();
    }
    for (const id of ['GS', 'TF']) expect(sheetOf(id).arms, id).toBeDefined();
  });

  it('keeps each chosen head and adds only the bilingual, licensed Commons photographs in the gallery', () => {
    expect(Object.keys(GALLERY).sort()).toEqual([...GALLERIED].sort());
    const heads = json<Record<string, { file: string; es: string; en: string }>>('scripts/data/profiles-heads.json');
    const used = new Set<string>();
    for (const id of GALLERIED) {
      const [hero, ...photos] = sheetOf(id).photos!.slice(0, 1 + GALLERY[id].length);
      expect(hero.title, id).toBe(heads[id].file);
      expect([hero.es, hero.en], id).toEqual([heads[id].es, heads[id].en]);
      expect(photos, id).toHaveLength(['RW', 'BI', 'CD', 'ZM', 'AO', 'NA'].includes(id) ? 4 : 2);
      expect(photos.length + 1, id).toBeGreaterThanOrEqual(3);
      expect(photos.length + 1, id).toBeLessThanOrEqual(8);
      for (const [i, photo] of photos.entries()) {
        const source = GALLERY[id][i];
        expect([photo.title, photo.es, photo.en, photo.by], id).toEqual([source.file, source.es, source.en, source.by]);
        expect(used.has(photo.file), photo.title).toBe(false);
        used.add(photo.file);
        expect(photo.file, photo.title).toMatch(/^[0-9a-f]{10}$/);
        expect(photo.sizes, photo.title).toEqual(WIDTHS.photo.filter((w) => w <= photo.w));
        expect(photo.licence, photo.title).toMatch(/^(CC BY(-SA)? \d|Public domain)/);
        if (photo.licence.startsWith('CC')) expect(photo.licenceUrl, photo.title).toMatch(/^https:\/\/creativecommons\.org\//);
        for (const width of photo.sizes) {
          const file = path.join(ROOT, PICTURES, `${photo.file}-${width}.webp`);
          expect(fs.existsSync(file), file).toBe(true);
          expect(fs.statSync(file).size, file).toBeLessThanOrEqual(300_000);
          expect(fs.readFileSync(file).subarray(8, 12).toString('latin1')).toBe('WEBP');
        }
      }
    }
  });

  it('keeps Rwanda’s existing timeline, does not invent one for Burundi and identifies the palace as a reconstruction', () => {
    const rwanda = sheetOf('RW');
    const burundi = sheetOf('BI');
    expect(rwanda.photos?.length).toBe(5 + (RELEASE.RW?.length ?? 0));
    expect(burundi.photos?.length).toBe(5 + (RELEASE.BI?.length ?? 0));
    expect(rwanda.times).toHaveLength(3);
    expect(rwanda.timeSource).toBe(TIMELINES.RW.source);
    expect(burundi.times).toBeUndefined();
    const palace = rwanda.photos?.find((photo) => photo.title === 'Rwanda Nyanza Mwami Palace.jpg');
    expect(palace?.es).toMatch(/^Reconstrucción del palacio/);
    expect(palace?.en).toMatch(/^Reconstruction of the traditional/);
    expect(rwanda.photos?.slice(1, 5).map((photo) => photo.licence)).toEqual(['CC BY-SA 4.0', 'CC BY-SA 4.0', 'CC BY-SA 4.0', 'CC BY-SA 3.0']);
    expect(burundi.photos?.slice(1, 5).map((photo) => photo.licence)).toEqual(['CC BY-SA 4.0', 'CC BY-SA 4.0', 'CC BY-SA 4.0', 'CC BY 2.0']);
  });

  it('keeps DR Congo’s six flag periods and Zambia’s lack of a timeline alongside their new photographs', () => {
    const congo = sheetOf('CD');
    const zambia = sheetOf('ZM');
    expect(congo.photos?.length).toBe(5 + (RELEASE.CD?.length ?? 0));
    expect(zambia.photos?.length).toBe(5 + (RELEASE.ZM?.length ?? 0));
    expect(congo.photos?.[0].title).toBe('Virunga 01.jpg');
    expect(zambia.photos?.[0].title).toBe('Cataratas Victoria, Zambia-Zimbabue, 2018-07-27, DD 05.jpg');
    expect(congo.times).toHaveLength(6);
    expect(congo.timeSource).toBe(TIMELINES.CD.source);
    expect(zambia.times).toBeUndefined();
    expect(congo.photos?.slice(1, 5).map((photo) => photo.licence)).toEqual(['CC BY-SA 3.0', 'CC BY-SA 3.0', 'CC BY 3.0', 'CC BY-SA 3.0']);
    expect(zambia.photos?.slice(1, 5).map((photo) => photo.licence)).toEqual(['CC BY 2.0', 'CC BY-SA 4.0', 'CC BY-SA 4.0', 'CC BY-SA 4.0']);
  });

  it('keeps Angola and Namibia’s chosen heads and flag dates, adding photos but no unsourced timelines', () => {
    const expected = {
      AO: {
        head: 'Quedas-Kalandula 07 queda LWS-2011-08 QD18 (cropped).jpg',
        adopted: '1975-11-11',
        licences: ['CC BY-SA 3.0', 'CC BY 2.0', 'CC BY-SA 3.0', 'CC BY-SA 2.0'],
      },
      NA: {
        head: 'Dead Vlei, Sossusvlei, Namibia, 2018-08-06, DD 086.jpg',
        adopted: '1990-03-21',
        licences: ['CC BY-SA 2.5', 'CC BY-SA 3.0', 'CC BY 3.0', 'CC BY-SA 4.0'],
      },
    };
    for (const [id, { head, adopted, licences }] of Object.entries(expected)) {
      const sheet = sheetOf(id);
      expect(sheet.photos?.length, id).toBe(5 + (RELEASE[id]?.length ?? 0));
      expect(sheet.photos?.[0].title, id).toBe(head);
      expect(sheet.photos?.slice(1, 5).map((photo) => photo.licence), id).toEqual(licences);
      expect(sheet.flag?.adopted, id).toBe(adopted);
      expect(sheet.times, id).toBeUndefined();
    }
  });

  it('distinguishes the Bartram proposal, the borrowed Norwegian/Australian flags and the TAAF emblem', () => {
    const aq = sheetOf('AQ');
    expect(aq.flag?.text).toEqual(FIXES.AQ.flag?.text);
    expect(aq.flag?.parts).toEqual(FIXES.AQ.flag?.parts);
    expect(aq.flag?.lead).toBeUndefined();
    expect(aq.flag?.adopted).toBeUndefined(); // 2002 is the Treaty emblem, not this flag.
    expect(aq.flag?.text?.es[0]).toContain('No es el emblema del Tratado Antártico');
    for (const [id, owner] of [['BV', 'NO'], ['HM', 'AU']] as const) {
      const sheet = sheetOf(id);
      expect(sheet.flag?.of, id).toBe(owner);
      expect(sheet.flag?.adopted, id).toBe(sheetOf(owner).flag?.adopted);
      expect(sheet.flag?.ratio, id).toBe(sheetOf(owner).flag?.ratio);
      expect(sheet.flag?.lead, id).toEqual(sheetOf(owner).flag?.lead);
      expect(sheet.flag?.text, id).toEqual(sheetOf(owner).flag?.text);
      expect(sheet.sources?.flag, id).toEqual(sheetOf(owner).sources?.flag);
      expect(sheet.arms, id).toBeUndefined();
    }
    expect(sheetOf('BV')).toMatchObject({ local: 'Bouvetøya', localLang: 'nb' });
    for (const id of ['GS', 'TF'] as const) {
      const sheet = sheetOf(id);
      expect(sheet.flag?.text, id).toEqual(FIXES[id].flag?.text);
      expect(sheet.flag?.parts, id).toEqual(FIXES[id].flag?.parts);
      expect(sheet.flag?.lead, id).toBeUndefined();
      expect(sheet.sources?.flag?.length, id).toBeGreaterThan(0);
    }
    expect(sheetOf('GS').flag?.adopted).toBeUndefined(); // 1992 dates the arms, not an attested adoption of today's ensign.
    expect(sheetOf('GS').flag?.parts?.[1].en[1]).toContain('not native wildlife');
    expect(sheetOf('TF').flag?.adopted).toBe('2007-02-23');
    expect(sheetOf('TF').flag?.text?.en[0]).toContain('decree sets no proportions');
    expect(sheetOf('TF').flag?.parts?.[2].es[1]).toContain('el decreto no establece ese significado');
    expect(sheetOf('TF').motto).toBeUndefined(); // The motto of France is not a motto of this territory.
  });
});

describe('the sourced correction to Uganda’s flag description', () => {
  it('uses the 1962 law rather than the incorrect 1969 Spanish introduction without inventing a flag period', () => {
    const sheet = sheetOf('UG');
    const fix = FIXES.UG;
    expect(sheet.flag?.adopted).toBe('1962-10-09');
    expect(sheet.flag?.text).toEqual(fix.flag?.text);
    expect(sheet.flag?.parts).toEqual(fix.flag?.parts);
    expect(sheet.flag?.lead).toBeUndefined();
    expect(sheet.flag?.text?.es[0]).toContain('9 de octubre de 1962');
    expect(sheet.flag?.text?.es[0]).not.toContain('1969');
    expect(sheet.sources?.flag).toEqual(fix.sources?.flag);
    expect(sheet.sources?.flag?.[0].url).toBe('https://ulii.org/akn/ug/act/ord/1962/64');
    expect(sheet.lead).toBeUndefined(); // The country's introduction is now original and separately sourced.
    expect(sheet.about).toEqual(EDITORIAL.UG.about);
    expect(sheet.readFlag?.es).toMatch(/^https:\/\/es\.wikipedia\.org\/wiki\//);
    expect(sheet.times).toBeUndefined(); // The catalogue's 1962 drawing was a proposal, not this national flag.
  });
});

describe('the reviewed WebPs from the owner’s photo release', () => {
  it('preserves every chosen head and earlier gallery, then adds only the pinned bilingual photos across 248 more sheets', () => {
    expect(Object.keys(RELEASE).sort()).toEqual(LANDS.filter((id) => id !== 'BR').sort());
    expect(Object.values(RELEASE).flat()).toHaveLength(1330);
    expect(RELEASE_FILE.excluded).toHaveLength(15); // Eight too-wide panoramas, seven with uncertain rights.
    for (const id of LANDS) {
      const sheet = sheetOf(id);
      if (id === 'BR') { expect(RELEASE[id]).toBeUndefined(); continue; }
      const prior = 1 + (GALLERY[id]?.length ?? 0);
      const rows = RELEASE[id];
      expect(sheet.photos?.length, id).toBe(prior + rows.length);
      expect(sheet.photos?.length, id).toBeLessThanOrEqual(8);
      expect(new Set(sheet.photos?.map((photo) => photo.title)).size, id).toBe(sheet.photos?.length);
      const approved = rows.map(({ sha256: _hash, ...photo }) => photo);
      expect(sheet.photos?.slice(prior), id).toEqual(approved);
      for (const photo of rows) {
        expect(photo.sizes, photo.title).toEqual([640]);
        const file = path.join(ROOT, PICTURES, `${photo.file}-640.webp`);
        expect(fs.existsSync(file), file).toBe(true);
        expect(createHash('sha256').update(fs.readFileSync(file)).digest('hex'), file).toBe(photo.sha256);
      }
    }
    for (const excluded of RELEASE_FILE.excluded) expect(sheetOf(excluded.id).photos?.map((p) => p.title), excluded.title).not.toContain(excluded.title);
  });
});

describe('researched timelines layered over the generated sheets', () => {
  it('covers eighty-six real countries without replacing their photograph or attributing corrected text to Wikipedia', () => {
    expect(typeof TIMELINE_REASON).toBe('string');
    const ids = Object.keys(TIMELINES);
    expect(ids).toEqual([...ids].sort());
    expect(ids).toHaveLength(86);
    expect(ids).not.toContain('BR');
    expect(ids.every(has)).toBe(true);
    expect(ids.reduce((n, id) => n + TIMELINES[id].times.length, 0)).toBe(342);
    for (const id of ids) {
      const sheet = sheetOf(id);
      const source = TIMELINES[id];
      expect(sheet.about, id).toEqual(EDITORIAL[id]?.about ?? DRAFTS[id]?.about ?? FIXES[id]?.about);
      // Timelines do not replace the chosen head or any separately curated gallery (TZ has both).
      expect(sheet.photos, id).toHaveLength(1 + (GALLERY[id]?.length ?? 0) + (RELEASE[id]?.length ?? 0));
      expect(sheet.lead, id).toBeUndefined();
      // Provisional or reviewed flag text replaces quotations, without masquerading as a Wikipedia excerpt.
      expect(sheet.flag?.lead, id).toBeUndefined();
      expect(sheet.timeSource, id).toBe(source.source);
      expect(sheet.timeNote, id).toEqual(source.note);
      // Period photographs are turned into light, credited WebP files rather than copied verbatim.
      expect(sheet.times?.map(({ picture: _picture, ...time }) => time), id).toEqual(source.times.map(({ picture: _picture, ...time }) => time));
      for (const [i, one] of source.times.entries()) {
        const photo = sheet.times?.[i].picture;
        if (!one.picture) {
          expect(photo, `${id} ${i}`).toBeUndefined();
          continue;
        }
        expect(photo, `${id} ${i}`).toMatchObject({ title: one.picture.file, es: one.picture.es, en: one.picture.en, sizes: WIDTHS.time });
        expect(photo?.licence, `${id} ${i}`).toMatch(/^(Public domain|CC0|CC BY(-SA)? \d)/);
        if (one.picture.by) expect(photo?.by, `${id} ${i}`).toBe(one.picture.by);
        if (/^CC BY/.test(photo?.licence ?? '')) expect(photo?.by, `${id} ${i} author`).toBeTruthy();
        for (const width of photo?.sizes ?? []) {
          const file = path.join(ROOT, PICTURES, `${photo?.file}-${width}.webp`);
          expect(fs.existsSync(file), file).toBe(true);
          expect(fs.statSync(file).size, file).toBeLessThan(300_000);
        }
      }
      expect(new URL(sheet.timeSource!).protocol, id).toBe('https:');
      cleanIn(sheet.timeNote, `${id} timeline note`);
    }
    expect(sheetOf('BR').timeSource).toBeUndefined();
    expect(sheetOf('GI').times).toBeUndefined();
  });

  it('serves the Commons shahada drawing in the games and sheet, while preserving the republic’s tricolour in the history', () => {
    const profile = sheetOf('AF');
    const drawing = profile.flag?.drawing;
    expect(drawing).toMatchObject({ file: 'af.svg', title: 'Flag of the Taliban.svg', by: 'Lexicon', licence: 'Public domain' });
    expect(drawing?.note.es).toContain('ficha y los juegos');
    expect(drawing?.note.en).toContain('tricolour');
    const expectedSha = 'fbfe78dee5dbaefbd21b488c0ae0231f3c5e2c9e';
    for (const file of ['scripts/data/flag-overrides/af.svg', 'docs/flags/af.svg']) {
      const svg = fs.readFileSync(path.join(ROOT, file));
      expect(createHash('sha1').update(svg).digest('hex'), file).toBe(expectedSha);
      expect(svg.toString()).not.toContain('flag-icons-af');
    }
    expect(INDEX.countries.find((c) => c.id === 'AF')?.fl).toBe('af');
    expect(countryFlags(INDEX, '/').find((card) => card.id === 'AF')).toMatchObject({ src: '/flags/af.svg', ratio: 2 });
    expect(timeCards(profile, FLAGS, INDEX, '/').at(-1)).toMatchObject({ kind: 'country', id: 'AF', src: '/flags/af.svg', ratio: 2 });
    expect(timeCards(profile, FLAGS, INDEX, '/').at(-2)?.src).toMatch(/^\/flags\/commons\//);
    expect(profile.flag?.lead?.en).toBeUndefined(); // Wikipedia dates the first adoption to the 2021 return.
    expect(profile.readFlag?.en).toBe('https://en.wikipedia.org/wiki/Flag_of_Afghanistan');
  });

  it('has Commons provenance and an author and licence link for every drawing needing attribution', () => {
    for (const id of Object.keys(TIMELINES)) {
      for (const card of timeCards(sheetOf(id), FLAGS, INDEX, '/')) {
        if (!card?.file) continue;
        const record = CREDITS.files[card.file];
        expect(record, `${id}: ${card.file}`).toBeDefined();
        const licence = CREDITS.licences[record[2]];
        expect(licence, `${id}: ${card.file}`).toBeDefined();
        if (licence[0] === 'Public domain' || licence[0] === 'CC0') continue;
        expect(record[1], `${id}: ${card.file} author`).not.toBe('');
        expect(new URL(licence[1].replace(/^http:/, 'https:')).protocol).toBe('https:');
      }
    }
    expect(CREDITS.files['2a344f84d8.svg'][0]).toBe('Flag of Cambodia (1992–1993).svg');
    expect(CREDITS.licences[CREDITS.files['2a344f84d8.svg'][2]][0]).toBe('CC BY-SA 3.0');
  });

  it('shows the flag of each period from the catalogue, even where its historical years differ from the catalogue row', () => {
    for (const id of Object.keys(TIMELINES)) {
      const sheet = sheetOf(id);
      const times = sheet.times!;
      const cards = timeCards(sheet, FLAGS, INDEX, '/');
      expect(cards, id).toHaveLength(times.length);
      expect(times.length, id).toBeGreaterThanOrEqual(2);
      expect(times.filter((t) => t.now), id).toHaveLength(1);
      expect(times.at(-1)?.now, id).toBe(true);
      for (const [i, time] of times.entries()) {
        const here = `${id} ${i}`;
        const card = cards[i];
        expect(card, here).not.toBeNull();
        expect([time.past, time.gone, time.now].filter((flag) => flag !== undefined), here).toHaveLength(1);
        if (time.past) {
          const rows = FLAGS.past?.[id]?.filter((row) => row[2] === time.past![0] && row[3] === time.past![1] && (!time.pastFile || row[0] === time.pastFile));
          expect(rows, here).toHaveLength(1);
          expect(card, here).toMatchObject({ kind: 'past', id, file: rows![0][0] });
        } else if (time.gone) {
          const row = (FLAGS.gone ?? []).find((row) => row[0] === time.gone);
          expect(row, here).toBeDefined();
          expect(card, here).toMatchObject({ kind: 'gone', id: time.gone, file: row![3] });
        } else expect(card, here).toMatchObject({ kind: 'country', id });
        expect(time.from, here).toBeGreaterThan(0);
        if (i) expect(time.from, here).toBeGreaterThanOrEqual(times[i - 1].from);
        if (!time.now) expect(time.to, here).toBeGreaterThanOrEqual(time.from);
        cleanIn(time.name, `${here} name`);
        cleanIn(time.text, `${here} text`);
        expect(time.text.es, here).toMatch(/[.!?]$/);
        expect(time.text.en, here).toMatch(/[.!?]$/);
        if (time.when) cleanIn(time.when, `${here} when`);
      }
    }
    // These ranges are verified independently: the catalogue range chooses the drawing, not the caption.
    expect(sheetOf('ES').times?.[1]).toMatchObject({ past: [1760, 1843], from: 1760, to: 1785 });
    expect(sheetOf('DE').times?.[2]).toMatchObject({ past: [1947, 1949], from: 1946, to: 1950, when: { es: 'Noviembre de 1946–agosto de 1950 · solo mercante', en: 'November 1946–August 1950 · merchant ships only' } });
    expect(sheetOf('UA').times?.[1]).toMatchObject({ gone: 'Q133356', from: 1949, to: 1991 });
    expect(sheetOf('CR').times?.slice(2, 4)).toMatchObject([
      { past: [1824, 1824], pastFile: '19d0666629.svg', from: 1824, to: 1824 },
      { past: [1824, 1824], pastFile: '0987a89723.svg', from: 1824, to: 1824 },
    ]);
    const costaRica = sheetOf('CR');
    expect(timeCards({ id: 'CR', times: [{ ...costaRica.times![2], pastFile: undefined }] }, FLAGS, INDEX, '/')).toEqual([null]);
    expect(timeCards({ id: 'CR', times: costaRica.times!.slice(2, 4) }, FLAGS, INDEX, '/').map((card) => card?.file)).toEqual(['19d0666629.svg', '0987a89723.svg']);
    expect(sheetOf('NI').times?.[2]).toMatchObject({ past: [1839, 1858], from: 1854, to: 1856 });
    expect(sheetOf('NI').times?.[5]).toMatchObject({ past: [1858, 1896], from: 1893, to: 1896 });
    expect(sheetOf('PY').times?.[1]).toMatchObject({ past: [1826, 1879], from: 1826, to: 1842 });
    expect(sheetOf('ET').times?.[4]).toMatchObject({ past: [1996, 1996], from: 1996, to: 2009 });
    expect(sheetOf('RO').times?.[1]).toMatchObject({ past: [1947, 1949], from: 1948, when: { es: 'Primeros meses de 1948', en: 'Early 1948' } });
    expect(sheetOf('RO').times?.[2]).toMatchObject({ past: [1949, 1952], from: 1948, when: { es: '1948–1952', en: '1948–1952' } });
    expect(sheetOf('SV').times?.at(-1)).toMatchObject({ now: true, from: 1922, when: { es: '1916–1921 y desde 1922', en: '1916–1921 and since 1922' } });
    expect(sheetOf('IQ').times?.[0]).toMatchObject({ past: [0, 1958], from: 1924, to: 1959 });
    expect(sheetOf('EG').times?.[4]).toMatchObject({ past: [1958, 1999], from: 1958, to: 1972 });
    expect(sheetOf('TM').times?.[0]).toMatchObject({ past: [1925, 1992], from: 1974, to: 1992 });
    expect(sheetOf('MZ').times?.[2]).toMatchObject({ past: [0, 1983], when: { es: 'abril–1 de mayo de 1983', en: 'April–1 May 1983' } });
    expect(sheetOf('US').times?.at(-1)).toMatchObject({ now: true, from: 1960 });
    expect(sheetOf('AL').times?.[2]).toMatchObject({ past: [1928, 1939], from: 1934, to: 1939 });
    expect(sheetOf('AT').times?.[0]).toMatchObject({ past: [1804, 1867], from: 1804, to: 1918 });
    expect(sheetOf('BA').times?.[0]).toMatchObject({ past: [0, 1998], from: 1992, to: 1998 });
    expect(sheetOf('CY').times?.at(-1)).toMatchObject({ now: true, from: 2006 });
    expect(sheetOf('GR').times?.[1]).toMatchObject({ past: [1822, 1978], from: 1822, to: 1978 });
    expect(sheetOf('HR').times?.[0]).toMatchObject({ past: [1990, 1990], when: { es: 'Julio–diciembre de 1990', en: 'July–December 1990' } });
    expect(sheetOf('HU').times?.[0]).toMatchObject({ past: [1848, 1869], when: { es: '1848–1849 y 1867–1869', en: '1848–1849 and 1867–1869' } });
    expect(sheetOf('IR').times?.[0]).toMatchObject({ past: [1964, 1980], from: 1964, to: 1979 });
    expect(sheetOf('LT').times?.[1]).toMatchObject({ past: [1990, 2004], from: 1988, to: 2004 });
    expect(sheetOf('MN').times?.at(-1)).toMatchObject({ now: true, from: 1992 });
    expect(sheetOf('NL').times?.[1]).toMatchObject({ past: [1795, 1806], from: 1796, to: 1806 });
    expect(sheetOf('PH').times?.[0]).toMatchObject({ past: [1936, 1998], from: 1955, to: 1985 });
    expect(sheetOf('PL').times?.at(-1)).toMatchObject({ now: true, from: 1980 });
    expect(sheetOf('SA').times?.[0]).toMatchObject({ past: [0, 1932], from: 1921, to: 1932 });
    // Dates on catalogue drawings can describe a badge's approval, a choice made before the first hoisting,
    // or simply a bad import. Neither a union flag nor a contemporaneous civil ensign is the next national flag.
    expect(sheetOf('AF').times).toHaveLength(17);
    expect(sheetOf('AF').times?.[0]).toMatchObject({ past: [1709, 1901], from: 1881, to: 1901 });
    expect(sheetOf('AF').times?.some((time) => time.past?.[0] === 1747)).toBe(false); // Herat, not the whole emirate.
    expect(sheetOf('AF').times?.[12]).toMatchObject({ past: [1996, 1997], from: 1996, to: 1997 });
    expect(sheetOf('AF').times?.[11]).toMatchObject({ past: [1992, 1996], from: 1992, to: 2001 }); // Rival governments overlapped.
    expect(sheetOf('AF').times?.[6].text.es).toContain('1348 del calendario islámico lunar'); // Solar 1348 would be 1969–70.
    expect(sheetOf('AF').times?.[6].text.en).toContain('1348 in the lunar Islamic calendar');
    expect(sheetOf('AF').times?.at(-2)).toMatchObject({ past: [2013, 2021], from: 2004, to: 2021 }); // 2013 is NOT a new flag adoption.
    expect(sheetOf('AF').timeNote?.en).toContain('the red 1978–1980 flag');
    expect(sheetOf('AF').flag?.adopted).toBe('1997'); // Exact October day disputed; 2021 was a return.
    expect(sheetOf('AF').flag?.changed).toBeUndefined();
    expect(sheetOf('AG').times?.[0]).toMatchObject({ past: [1956, 1962], when: { es: 'Hacia 1956–1962', en: 'Around 1956–1962' } });
    expect(sheetOf('AS').times?.map((time) => time.past)).toEqual([[1912, 1959], [1959, 1960], undefined]);
    expect(sheetOf('AS').flag?.adopted).toBe('1960'); // 17/24/27 April are disputed, though the year is corroborated.
    expect(sheetOf('AZ').times?.[0]).toMatchObject({ past: [0, 2013], from: 1991, to: 2013 });
    expect(sheetOf('BH').times?.[0]).toMatchObject({ past: [1932, 1972], from: 1933 });
    expect(sheetOf('BS').times?.[0]).toMatchObject({ past: [1964, 1973], when: { es: 'Insignia aprobada en 1964 · hasta 1973', en: 'Badge approved in 1964 · through 1973' } });
    expect(sheetOf('CK').times?.[0]).toMatchObject({ past: [1973, 1979], from: 1974 });
    expect(sheetOf('DM').times?.[0]).toMatchObject({ past: [1961, 1978], from: 1965 });
    expect(sheetOf('DM').times?.[1].from).toBe(1981); // The first 1978 independence design is missing.
    expect(sheetOf('FK').times?.[2].when?.en).toBe('1948–1999, except April–June 1982');
    expect(sheetOf('GH').times?.map((time) => time.past)).toEqual([[1964, 1966], undefined]);
    expect(sheetOf('GH').times?.at(-1)?.when?.en).toBe('1957–1964 and since 1966');
    expect(sheetOf('HT').flag?.adopted).toBeUndefined(); // Britannica and Wikipedia differ by one day.
    expect(sheetOf('MR').flag?.adopted).toBe('2017-10-25');
    expect(sheetOf('MW').times?.at(-1)?.when?.en).toBe('1964–2010 and since 2012');
    // The sixth batch distinguishes autonomous and colonial flags, non-national ensigns, missing
    // independence designs and dates taken from a first hoisting rather than a catalogue filename.
    expect(sheetOf('BB').times?.[0]).toMatchObject({ past: [0, 1966], from: 1885, when: { en: 'Late nineteenth century–1966' } });
    expect(sheetOf('GA').times?.at(-1)).toMatchObject({ now: true, from: 1960 });
    expect(sheetOf('GG').times?.[0]).toMatchObject({ past: [1936, 1985], from: 1936 });
    expect(sheetOf('JE').times?.[0]).toMatchObject({ past: [0, 1981], from: 1820, when: { en: 'From the 1820s until 1981' } });
    expect(sheetOf('KM').times?.[0]).toMatchObject({ past: [1996, 2002], from: 1996, to: 2001 });
    expect(sheetOf('KW').times?.[0].when?.en).toBe('1956–1961 · maritime ensign');
    expect(sheetOf('LC').times?.map((time) => time.from)).toEqual([1939, 1979, 2002]); // The 1967 design is missing.
    expect(sheetOf('LS').times?.[0]).toMatchObject({ past: [1987, 2006], from: 1987 });
    expect(sheetOf('MY').times?.[0]).toMatchObject({ past: [1950, 1963], from: 1950 });
    expect(sheetOf('RW').times?.[0].when?.en).toBe('January–September 1961');
    expect(sheetOf('RW').flag?.adopted).toBe('2001-12-31'); // October was only a parliamentary vote.
    expect(sheetOf('TG').times?.map((time) => time.past)).toEqual([[1957, 1958], [1958, 1960], undefined]);
    expect(sheetOf('TN').times?.[0]).toMatchObject({ past: [0, 1999], from: 1831, when: { en: 'Nineteenth century–1999 · pre-law version' } });
    expect(sheetOf('TN').flag?.adopted).toBeUndefined(); // The battle in 1827 was not adoption.
    // This batch does not promote technical catalogue ranges, alternative tones, civil flags or union
    // flags to a seamless sequence of independent national flags.
    expect(sheetOf('GQ').times?.[0]).toMatchObject({ past: [1968, 1973], from: 1968, to: 1968, when: { en: 'From 12 October 1968 · duration uncertain' } });
    expect(sheetOf('GQ').timeNote?.en).toContain('FOTW dates their introduction to 1973 and Britannica to 1978');
    expect(sheetOf('HN').times?.map((time) => time.past)).toEqual([[1839, 1866], [1866, 1898], undefined]);
    expect(sheetOf('HN').flag).toMatchObject({ adopted: '1866-02-16', changed: '1949' });
    expect(sheetOf('HN').timeNote?.en).toContain('government returned to turquoise in 2022 and to navy blue in 2026');
    expect(sheetOf('RS').times?.[0]).toMatchObject({ past: [1835, 1882], from: 1839 });
    expect(sheetOf('RS').times?.[2]).toMatchObject({ past: [1946, 1992], from: 1947 });
    expect(sheetOf('RS').timeNote?.en).toContain('constituent republic');
    expect(sheetOf('SY').times?.map((time) => time.past)).toEqual([[1961, 1963], [1963, 1972], [1961, 1963], [1972, 1980], [1963, 1972], undefined]);
    expect(sheetOf('SY').times?.[1]).toMatchObject({ past: [1963, 1972], from: 1958, to: 1961 }); // The drawing has TWO stars.
    expect(sheetOf('SY').times?.[4]).toMatchObject({ past: [1963, 1972], from: 1980, to: 2024 });
    expect(sheetOf('SY').timeNote?.en).toContain('the 1963–1972 three-green-star flag are omitted');
    expect(sheetOf('SY').flag?.adopted).toBe('2025-03-13'); // 2024 was only de facto state use.
    expect(sheetOf('TW').times?.[0]).toMatchObject({ past: [1912, 1928], from: 1912 });
    expect(sheetOf('TW').timeNote?.en).toContain('not a sequence of flags flown on the island');
    expect(sheetOf('TW').flag).toMatchObject({ adopted: '1928-12-17', by: { en: 'Lu Haodong (canton) and Sun Yat-sen (red field)' } }); // National promulgation, not first design.
    expect(sheetOf('VE').times?.[0]).toMatchObject({ past: [1817, 1899], from: 1811, to: 1812 });
    expect(sheetOf('VE').times?.[1]).toMatchObject({ past: [1903, 1905], from: 1817, to: 1819 });
    expect(sheetOf('VE').times?.[2]).toMatchObject({ past: [1905, 1917], from: 1830, to: 1836 });
    expect(sheetOf('VE').times?.at(-2)).toMatchObject({ past: [1930, 1954], from: 1930, to: 2006 });
    expect(sheetOf('VE').flag?.adopted).toBe('2006-03-09'); // Publication of the eight-star law.
    expect(sheetOf('VE').timeNote?.en).toContain('not successive civil-to-state replacements');
    expect(sheetOf('VE').times?.some((time) => time.from === 1859)).toBe(false); // Federalist rebel flags.
    // A contested occupation flag and a rejected proposal are not historical national flags.
    expect(sheetOf('KH').times?.some((time) => time.past?.[0] === 1942)).toBe(false);
    expect(sheetOf('IQ').times?.some((time) => time.name.en.includes('blue'))).toBe(false);
    expect(sheetOf('UG').times).toBeUndefined(); // The catalogue's 1962 flag was proposed, not adopted.
    // The UN administration's drawing is licensed, so the in-sheet credit must come from the same Commons catalogue.
    const cambodiaUN = timeCards({ id: 'KH', times: sheetOf('KH').times!.slice(-2, -1) }, FLAGS, INDEX, '/')[0];
    expect(cambodiaUN?.file).toBe('2a344f84d8.svg');
  });

  it('does not turn the flags of separate states or technical catalogue years into a national succession', () => {
    const yemen = sheetOf('YE');
    expect(yemen.times?.map((time) => time.gone ?? 'now')).toEqual(['Q580188', 'Q267584', 'Q199841', 'now']);
    expect(FLAGS.gone?.find((row) => row[0] === 'Q580188')?.slice(5, 7)).toEqual([1918, 1970]);
    expect(yemen.times?.[0]).toMatchObject({ from: 1927, to: 1962 }); // Royalists kept flying it afterwards.
    expect(yemen.times?.[2]).toMatchObject({ from: 1967, to: 1990 }); // South and north coexisted.
    expect(yemen.timeNote?.en).toContain('coexisted from 1967');
    expect(yemen.flag?.adopted).toBe('1990-05-22');

    const tanzania = sheetOf('TZ');
    expect(tanzania.times?.map((time) => time.gone ?? 'now')).toEqual(['Q431731', 'Q157904', 'now']);
    expect(FLAGS.gone?.find((row) => row[0] === 'Q157904')?.slice(5, 7)).toEqual([1856, 1964]);
    expect(tanzania.times?.[1]).toMatchObject({ from: 1963, to: 1964, when: { en: '10 December 1963–12 January 1964 · Zanzibar' } });
    expect(tanzania.times?.at(-1)).toMatchObject({ now: true, from: 1964, when: { en: 'Since 30 June 1964 · union on 26 April' } });
    expect(tanzania.timeNote?.en).toContain("revolutionary Zanzibar republic's blue, black and green flag (1964) is missing");
    expect(tanzania.timeNote?.en).toContain('may have been military rather than national');

    const czechia = sheetOf('CZ');
    expect(czechia.times?.map((time) => time.gone ?? 'now')).toEqual(['Q33946', 'Q152750', 'Q33946', 'now']);
    expect(FLAGS.gone?.find((row) => row[0] === 'Q33946')?.slice(5, 7)).toEqual([1918, 1992]);
    expect(czechia.times?.[0]).toMatchObject({ from: 1920, to: 1939 });
    expect(czechia.times?.[1]).toMatchObject({ from: 1939, when: { en: 'October 1939–May 1945 · protectorate under German occupation' } });
    expect(czechia.timeNote?.en).toContain('coexisted with the federal flag');

    const slovakia = sheetOf('SK');
    expect(slovakia.times?.map((time) => time.gone ?? 'now')).toEqual(['Q33946', 'Q154401', 'Q33946', 'now']);
    expect(slovakia.times?.[1]).toMatchObject({ from: 1939, to: 1945 });
    expect(slovakia.times?.at(-1)).toMatchObject({ now: true, from: 1992, when: { en: 'Since September 1992 · independent since January 1993' } });
    expect(slovakia.timeNote?.en).toContain('coexisted with the federal flag');
    // The Czech and Slovak timelines both distinguish the federation's emblem from their own flags.
    for (const id of ['CZ', 'SK', 'TZ', 'YE']) {
      const profile = sheetOf(id);
      expect(profile.times?.at(-1)?.now, id).toBe(true);
      expect(timeCards(profile, FLAGS, INDEX, '/').every(Boolean), id).toBe(true);
      expect(new URL(profile.timeSource!).protocol, id).toBe('https:');
    }
  });
});

describe.each(WRITTEN.map((id) => [id]))('the sheet of %s, written by hand', (id) => {
  const sheet = sheetOf(id) as Written;
  const source = sourceOf(id);

  it('says what was written of the country by hand: `npm run data:profiles` has been run since', () => {
    expect(sheet.v).toBe(1);
    expect(sheet.id).toBe(id);
    expect(source.id).toBe(id);
    expect(sheet.official).toEqual(source.official);
    expect(sheet.local).toBe(source.local);
    expect(sheet.localLang).toBe(source.localLang);
    expect(sheet.about).toEqual(source.about);
    // Of the flag, what was written; of what the sources say besides, nothing that was written is changed.
    expect(sheet.flag).toMatchObject(source.flag);
    expect(sheet.flag.colours).toBeUndefined();
    expect(sheet.read).toEqual(source.read);
    expect(sheet.photos.map((p) => [p.title, p.es, p.en, p.focus])).toEqual(source.photos.map((p) => [p.file, p.es, p.en, p.focus]));
    expect(sheet.times.map(({ picture, ...time }) => ({ ...time, picture: picture && [picture.title, picture.es, picture.en] }))).toEqual(
      source.times.map(({ picture, ...time }) => ({ ...time, picture: picture && [picture.file, picture.es, picture.en] })),
    );
    // Who made a photograph is what Commons says, unless the sheet says it in fewer words.
    for (const [i, one] of source.photos.entries()) if (one.by) expect(sheet.photos[i].by).toBe(one.by);
  });

  it('says everything in the two languages, a paragraph for a paragraph', () => {
    const texts: string[] = [];
    const both = (said: { es?: string; en?: string }, what: string) => {
      expect(said.es?.trim(), `${what} (es)`).toBeTruthy();
      expect(said.en?.trim(), `${what} (en)`).toBeTruthy();
      texts.push(said.es!, said.en!);
    };
    both(sheet.official, 'official');
    both(sheet.read, 'read');
    expect(sheet.read.es).toMatch(/^https:\/\/es\.wikipedia\.org\/wiki\//);
    expect(sheet.read.en).toMatch(/^https:\/\/en\.wikipedia\.org\/wiki\//);
    for (const list of [sheet.about, sheet.flag.text]) {
      expect(list.es.length).toBeGreaterThan(0);
      expect(list.en).toHaveLength(list.es.length);
      texts.push(...list.es, ...list.en);
    }
    expect(sheet.flag.parts.length).toBeGreaterThan(0);
    for (const part of sheet.flag.parts) {
      expect(part.es).toHaveLength(2);
      expect(part.en).toHaveLength(2);
      texts.push(part.es[1], part.en[1]);
    }
    if (sheet.flag.called) both(sheet.flag.called, 'called');
    if (sheet.flag.by) both(sheet.flag.by, 'by');
    for (const [i, time] of sheet.times.entries()) {
      both(time.name, `time ${i} name`);
      both(time.text, `time ${i}`);
      if (time.when) both(time.when, `time ${i} when`);
    }
    for (const photo of photosOf(sheet)) both(photo, photo.title);
    // Whole sentences, with no space twice and none left at the ends; the quotes are the ones of each language.
    for (const text of texts.filter((t) => !t.startsWith('https://'))) {
      expect(text, text).toBe(text.trim());
      expect(text, text).not.toMatch(/\s{2}|"|'/);
    }
    for (const text of [...sheet.about.es, ...sheet.about.en, ...sheet.flag.text.es, ...sheet.flag.text.en, ...sheet.times.flatMap((t) => [t.text.es, t.text.en]), ...photosOf(sheet).flatMap((p) => [p.es, p.en])]) expect(text, text).toMatch(/[.!?]$/);
  });

  it('gives the days of its flag and its proportions', () => {
    expect(isDay(sheet.flag.adopted)).toBe(true);
    if (sheet.flag.changed) {
      expect(isDay(sheet.flag.changed)).toBe(true);
      expect(sheet.flag.changed > sheet.flag.adopted).toBe(true);
    }
    expect(sheet.flag.ratio).toMatch(/^\d+:\d+$/);
  });

  it('has each photograph at every width it says, light enough, with who made it and on what terms', () => {
    const photos = photosOf(sheet);
    expect(sheet.photos.length).toBeGreaterThanOrEqual(4);
    expect(new Set(photos.map((p) => p.file)).size).toBe(photos.length);
    for (const [i, photo] of photos.entries()) {
      expect(photo.file, photo.title).toMatch(/^[0-9a-f]{10}$/);
      expect(photo.title).toMatch(/\.(jpe?g|png|tiff?)$/i);
      expect(photo.w).toBeGreaterThan(0);
      expect(photo.h).toBeGreaterThan(0);
      // The widths of where it is shown: the one at the head of the sheet, those of its gallery, that of a time.
      const released = i >= sheet.photos.length - (RELEASE[id]?.length ?? 0) && i < sheet.photos.length;
      const wanted: readonly number[] = i === 0 ? WIDTHS.head : released ? [640] : i < sheet.photos.length ? WIDTHS.photo : WIDTHS.time;
      expect(photo.sizes, photo.title).toEqual(wanted.filter((w) => w <= photo.w));
      for (const w of photo.sizes) {
        const file = path.join(ROOT, PICTURES, `${photo.file}-${w}.webp`);
        expect(fs.existsSync(file), file).toBe(true);
        const bytes = fs.statSync(file).size;
        // A picture of a page, not the photograph as it was taken: none is heavier than a third of a megabyte.
        expect(bytes, `${photo.title} ${w}`).toBeGreaterThan(2_000);
        expect(bytes, `${photo.title} ${w}`).toBeLessThan(w > 1280 ? 420_000 : 300_000);
        expect(fs.readFileSync(file).subarray(8, 12).toString('latin1')).toBe('WEBP');
      }
      // Free to show and to make smaller, and said as its licence asks.
      expect(photo.licence, photo.title).toMatch(/^(CC0|CC BY(-SA)? \d\.\d|Public domain)/);
      if (photo.licence.startsWith('CC')) expect(photo.licenceUrl, photo.title).toMatch(/^https:\/\/creativecommons\.org\//);
      if (/^CC BY/.test(photo.licence)) expect(photo.by?.trim(), photo.title).toBeTruthy();
      // A name, not all that the page of the file tells of how it was made.
      if (photo.by) expect(photo.by.length, photo.by).toBeLessThanOrEqual(60);
      if (photo.focus) for (const n of photo.focus) expect(n >= 0 && n <= 100).toBe(true);
    }
  });

  it('keeps no picture that no sheet shows', () => {
    const used = new Set(
      LANDS.flatMap((land) => {
        const one = sheetOf(land);
        return [...photosOf(one).flatMap((photo) => photo.sizes.map((w) => `${photo.file}-${w}.webp`)), ...(one.arms ? [`${one.arms.file}-${one.arms.w}.webp`] : [])];
      }),
    );
    expect(fs.readdirSync(path.join(ROOT, PICTURES)).sort()).toEqual([...used].sort());
  });

  it('tells its times by flags the game has, the oldest first and the one of today last', () => {
    const cards = timeCards(sheet, FLAGS, INDEX, '/');
    expect(cards).toHaveLength(sheet.times.length);
    expect(sheet.times.length).toBeGreaterThanOrEqual(2);
    for (const [i, time] of sheet.times.entries()) {
      const card = cards[i];
      expect(card, `${time.from}`).not.toBeNull();
      // One of the three, and only one.
      expect([time.now, time.gone, time.past].filter((x) => x !== undefined)).toHaveLength(1);
      if (time.past) {
        expect(card).toMatchObject({ kind: 'past', id, years: time.past });
        expect([time.from, time.to]).toEqual(time.past);
      }
      if (time.gone) {
        expect(card).toMatchObject({ kind: 'gone', id: time.gone });
        expect(card!.years).toEqual([time.from, time.to]);
      }
      if (time.now) {
        expect(card).toMatchObject({ kind: 'country', id });
        expect(time.to).toBeUndefined();
        expect(i).toBe(sheet.times.length - 1);
      }
      if (i) expect(time.from).toBeGreaterThanOrEqual(sheet.times[i - 1].from);
      if (time.to !== undefined) expect(time.to).toBeGreaterThanOrEqual(time.from);
    }
    expect(sheet.times.filter((time) => time.now)).toHaveLength(1);
    // Every flag the game has of what the country flew before is one of its times.
    const flew = (FLAGS.past?.[id] ?? []).map((row) => `${row[2]}-${row[3]}`).sort();
    expect(sheet.times.flatMap((time) => (time.past ? [time.past.join('-')] : [])).sort()).toEqual(flew);
  });

  it('has a time none of whose flags the game has when asked about one it does not', () => {
    const odd: Written = { ...sheet, times: [{ ...sheet.times[0], gone: 'Q0', past: undefined, now: undefined }, { ...sheet.times[0], gone: undefined, past: [1, 2], now: undefined }] };
    expect(timeCards(odd, FLAGS, INDEX, '/')).toEqual([null, null]);
  });
});

describe('the coat of arms of each country', () => {
  const sheets = LANDS.map((land) => sheetOf(land));
  const { _: why, ...FIXES } = json<Record<string, { arms?: { file?: string; kind?: string; by?: string } | null; flag?: { of?: string } }> & { _: string }>('scripts/data/profiles-fixes.json');
  const shown = sheets.filter((sheet) => sheet.arms);

  it('is shown by nearly every State, and by none of the territories that the game draws with the flag of their country', () => {
    expect(typeof why).toBe('string');
    expect(shown.length).toBeGreaterThanOrEqual(220);
    const states = INDEX.countries.filter((c) => c.cl !== 'dep' && hasProfile(c)).map((c) => c.id);
    // Wikidata names none for Turkey, which has none; and of three the drawing Commons has is not one the sheet may show as it is.
    const without = states.filter((id) => !sheetOf(id).arms).sort();
    expect(without.length).toBeLessThanOrEqual(8);
    for (const id of ['ES', 'MX', 'AR', 'CO', 'PE', 'CL', 'NI', 'US', 'CN', 'IN', 'JP', 'DE', 'FR', 'GB', 'IT', 'BR', 'PT', 'CA', 'PS']) expect(sheetOf(id).arms, id).toBeDefined();
    for (const sheet of sheets) if (sheet.flag?.of) expect(sheet.arms, sheet.id).toBeUndefined();
    expect(sheetOf('AQ').arms).toBeUndefined();
  });

  it('is a small picture that fits its box, light, and named after what it is made from', () => {
    for (const { id, arms } of shown) {
      const one = arms!;
      expect(Object.keys(one).filter((key) => !['file', 'w', 'h', 'title', 'by', 'licence', 'licenceUrl', 'kind'].includes(key)), id).toEqual([]);
      expect(one.file, id).toMatch(/^[0-9a-f]{10}$/);
      expect(Number.isInteger(one.w) && Number.isInteger(one.h), id).toBe(true);
      expect(Math.max(one.w, one.h), id).toBeLessThanOrEqual(ARMS_BOX);
      // As large as its box, unless Commons has it smaller; and never a sliver.
      expect(Math.max(one.w, one.h), id).toBeGreaterThanOrEqual(200);
      expect(Math.min(one.w, one.h), id).toBeGreaterThanOrEqual(80);
      const file = path.join(ROOT, PICTURES, `${one.file}-${one.w}.webp`);
      expect(fs.existsSync(file), file).toBe(true);
      const bytes = fs.statSync(file).size;
      expect(bytes, one.title).toBeGreaterThan(1_500);
      expect(bytes, one.title).toBeLessThan(60_000);
      expect(fs.readFileSync(file).subarray(8, 12).toString('latin1')).toBe('WEBP');
    }
    expect(ARMS_BOX).toBe(264);
    // Each country its own drawing.
    expect(new Set(shown.map((sheet) => sheet.arms!.file)).size).toBe(shown.length);
  });

  it('says whose the drawing is: on free terms, and with a name wherever the terms ask for one', () => {
    const terms = new Set<string>();
    for (const { id, arms } of shown) {
      const one = arms!;
      expect(one.title.trim(), id).toBe(one.title);
      expect(one.title, id).toMatch(/\.(svg|png|jpe?g)$/i);
      expect(one.licence, one.title).toMatch(/^(CC0|CC BY(-SA)? \d\.\d|Public domain$|Attribution$)/);
      terms.add(one.licence.replace(/ \d.*$/, ''));
      if (one.licenceUrl !== undefined) expect(one.licenceUrl, one.title).toMatch(/^https:\/\//);
      if (/^CC BY/.test(one.licence)) expect(one.licenceUrl, one.title).toMatch(/^https:\/\/creativecommons\.org\/licenses\//);
      if (/^(CC BY|Attribution)/.test(one.licence)) expect(one.by?.trim(), `${id}: ${one.title}`).toBeTruthy();
      if (one.by !== undefined) {
        expect(one.by.trim(), one.title).toBe(one.by);
        expect(one.by.length, one.by).toBeGreaterThan(1);
        expect(one.by.length, one.by).toBeLessThanOrEqual(60);
        // A name, or a few: not what the page of the file tells in their place.
        expect(one.by, `${id}: ${one.title}`).not.toMatch(/\(\s|\s\)|\s,|\.(svg|png|jpe?g)|talk|file history|own work|unknown|version|https?:|\bUser:|Bot\b|…/i);
      }
    }
    expect([...terms].sort()).toEqual(['Attribution', 'CC BY', 'CC BY-SA', 'CC0', 'Public domain']);
  });

  it('is called what it is: an emblem or a seal where the country has no coat of arms', () => {
    const kinds = (kind: string | undefined) => shown.filter((sheet) => sheet.arms!.kind === kind).map((sheet) => sheet.id);
    for (const { id, arms } of shown) expect([undefined, 'emblem', 'seal'], id).toContain(arms!.kind);
    expect(kinds(undefined).length).toBeGreaterThan(140);
    for (const id of ['ES', 'MX', 'DE', 'GB', 'PT', 'AR', 'BR', 'RU', 'PL']) expect(kinds(undefined), id).toContain(id);
    for (const id of ['CN', 'IN', 'IT', 'FR', 'IL', 'KR', 'VN', 'AF', 'LA']) expect(kinds('emblem'), id).toContain(id);
    for (const id of ['JP', 'MG', 'PW', 'LY', 'GU']) expect(kinds('seal'), id).toContain(id);
  });

  it('is the one somebody chose by hand where what Wikidata names is not the one, and none where it names what is not one', () => {
    const chosen = Object.entries(FIXES).filter(([, fix]) => typeof fix.arms?.file === 'string');
    expect(chosen.map(([id]) => id).sort()).toEqual(['BF', 'ES', 'LA', 'PS']);
    for (const [id, fix] of chosen) expect(sheetOf(id).arms?.title, id).toBe(fix.arms!.file);
    expect(sheetOf('ES').arms).toMatchObject({ title: 'Escudo de España (mazonado).svg', licence: 'Public domain' });
    // Who drew it, where Commons tells it in more words than fit, or in none.
    for (const [id, fix] of Object.entries(FIXES)) if (fix.arms?.by) expect(sheetOf(id).arms?.by, id).toBe(fix.arms.by);
    // The arms of a family that owned the islands, a photograph where a drawing is wanted, and a drawing that is asked to be deleted.
    const none = Object.entries(FIXES).filter(([, fix]) => fix.arms === null).map(([id]) => id).sort();
    expect(none).toEqual(['CC', 'NU', 'TG']);
    for (const id of none) expect(sheetOf(id).arms, id).toBeUndefined();
    // Nobody says anything of the coat of arms of a territory that shows none.
    for (const [id, fix] of Object.entries(FIXES)) if (fix.flag?.of) expect(fix.arms, id).toBeUndefined();
  });

  it('is fetched to make the sheets: the ones they show, each pinned by what it holds', () => {
    expect(ARMS_AT.repo).toBe('diegosb72/regionle');
    expect(ARMS_AT.commit).toMatch(/^[0-9a-f]{40}$/);
    expect(ARMS_SAID[0]).toBe('arms/arms.json');
    for (const [file, blob] of [ARMS_SAID, ...ARMS]) expect(blob, file).toMatch(/^[0-9a-f]{40}$/);
    for (const [file] of ARMS) expect(file).toMatch(/^arms\/files\/[0-9a-f]{40}\.330\.(png|jpg)$/);
    expect(ARMS.map(([file]) => path.basename(file).slice(0, 10)).sort()).toEqual(shown.map((sheet) => sheet.arms!.file).sort());
  });
});

describe('the photographs that are fetched to make the sheets', () => {
  it('are the ones the sheets show, each pinned by what it holds', () => {
    expect(PHOTOS_AT.repo).toBe('diegosb72/regionle');
    expect(PHOTOS_AT.commit).toMatch(/^[0-9a-f]{40}$/);
    expect(PHOTOS_SAID[0]).toBe('photos/photos.json');
    for (const [file, blob, commit] of [PHOTOS_SAID, ...PHOTOS]) {
      expect(blob, file).toMatch(/^[0-9a-f]{40}$/);
      // One that Wikimedia has drawn again since says where it is as it was brought: at an earlier commit, and not the one of the rest.
      if (commit !== undefined) {
        expect(commit, file).toMatch(/^[0-9a-f]{40}$/);
        expect(commit, file).not.toBe(PHOTOS_AT.commit);
      }
    }
    // The metadata includes the two new period documents; the original thumbnails remain pinned to their older bytes.
    expect(PHOTOS_SAID).toHaveLength(3);
    expect(PHOTOS_SAID[2]).not.toBe(PHOTOS_AT.commit);
    for (const [file] of PHOTOS) expect(file).toMatch(/^photos\/files\/[0-9a-f]{40}\.1920\.(jpg|png)$/);
    // The downloaded originals make the earlier photos. The separately hash-pinned release WebPs
    // have no 1920px originals in this source and must not silently appear in photos-pinned.mjs.
    const pinned = PHOTOS.map(([file]) => path.basename(file).slice(0, 10)).sort();
    const released = new Set(Object.values(RELEASE).flat().map((photo) => photo.file));
    const shown = LANDS.flatMap((land) => photosOf(sheetOf(land)).map((photo) => photo.file)).filter((file) => !released.has(file)).sort();
    expect(pinned).toEqual(shown);
  });
});
