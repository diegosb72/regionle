/*
 * Regionle ∞ — service worker.
 *
 * This is the source. `scripts/pwa/build.mjs` copies it into the build folder as `sw.js`, filling in
 * the version and the list of files of the application itself. Do not edit the generated copy.
 *
 *  · The application (pages, scripts, styles, fonts, icons, the world map) is stored when the worker is
 *    installed and served from that copy: it opens without a connection, and a new version only takes
 *    over when the player accepts it. The scripts of every screen are stored then too, although each
 *    one is only run when its screen is first opened.
 *  · The page of a screen (regiones.html, regions.html…) is the page of its language with another head,
 *    which only search engines read: it is not stored, and a visit to it gets the page of its language,
 *    where the game opens that screen by the address it was asked for.
 *  · The maps of each country and the other data files are asked to the network first, so that they
 *    are always the current ones, and kept: without a connection, the copy is used.
 *  · Most flags keep the same file: their first copy is reused. A replaced country SVG is instead kept
 *    with the versioned application shell, ahead of any older copy of that URL in the data cache.
 *    Photographs of the sheets, named after what they hold, are kept once they have been shown.
 *  · The number on the icon (how many reviews are waiting) is kept right with the game closed, where the
 *    browser wakes the worker for it: the page leaves here the count from each moment on (`appBadge.ts`).
 */
const VERSION = "c49191e1abf5";
/** Files of the application, relative to the folder the site is served from. */
const SHELL = ["assets/About-r4lpP4xm.js","assets/Alphabet-BdxESTCh.css","assets/Alphabet-EXPzADuw.js","assets/AnswerInput-CCfBJr7X.js","assets/AnswerInput-DSk_9-KZ.css","assets/Badges-BDeekM6M.js","assets/Bearings-BIwfIK5k.css","assets/Bearings-DrfXYNpR.js","assets/Bingo-BGiQgzul.js","assets/Bingo-CMKDn6qV.js","assets/Blind-BKVODURH.css","assets/Blind-DJZEy5Ma.js","assets/Borders-BM4hn7RX.js","assets/Borders-BrUWnTx4.css","assets/Chain-DVW7LPO1.js","assets/Chain-N9U04Eb8.css","assets/Connect-D9wReVYX.js","assets/Connect-w1CdOZj7.css","assets/Coords-BEBmAMjC.js","assets/Coords-C8hrtuhR.css","assets/Crossword-BGL7x4vQ.css","assets/Crossword-Dyh1F6Ad.js","assets/Daily-2ldIASQT.css","assets/Daily-JviEVJBH.js","assets/DayCard-BtkwN-RE.css","assets/DayCard-DgZZeEo5.js","assets/Dialog-6Xn2flSU.js","assets/Dialog-B721ulj4.css","assets/DiplomaDialog-BRTmB9hv.js","assets/DiplomaDialog-Dji0_OS5.css","assets/Duel-DjBkLsZ2.js","assets/Duo-BMGvtwSg.js","assets/Duo-DgwbG0al.css","assets/Embed-BSUJIgOS.js","assets/Embed-CbnMHJIY.css","assets/EmbedDialog-Da2QMPmb.js","assets/FlagGames-BGAw5Jnr.js","assets/FlagGames-CcFpSS7g.css","assets/FlagPairs-CmWWkh1G.js","assets/FlagPairs-DyzJQUUN.css","assets/FlagPlay-CpZFvE0l.css","assets/FlagPlay-rZBLqSwV.js","assets/FlagProfile-CftMdIib.js","assets/FlagProfile-CpMjVEIS.css","assets/Flags-D7j9pb05.js","assets/Flags-DALkTFDq.css","assets/Ghost-CbMFusj_.js","assets/Ghost-aqhI_1il.css","assets/GoalCard-DuFGBTZx.js","assets/Groups-BusUND5c.js","assets/Hangman-B7b1B1_m.css","assets/Hangman-BRhGVYi5.js","assets/Help-E3LmrVeJ.js","assets/HelpDialog-BGkamfA-.css","assets/HelpDialog-BXbPfR3P.js","assets/KeyHelp-BL7imChq.js","assets/ListLink-BdNU-o52.js","assets/MapView-LcqZQfzX.js","assets/MoreChallenges-BABMao_-.css","assets/MoreChallenges-BdRmk6-R.js","assets/OccasionCalendar-BA0xMhF3.js","assets/OccasionCalendar-CN5JS1ty.css","assets/OddOne-BVy57W8M.css","assets/OddOne-dWYW7jY2.js","assets/Pairs-BrAm6iT1.js","assets/Play-COW_vmw1.css","assets/Play-Dj87Qy3W.js","assets/Progress-D2MdloCQ.js","assets/Progress-D_Nmg5Cn.css","assets/QrButton-DytrwBN6.js","assets/QrDialog-2dCOhxiM.css","assets/QrDialog-DL-FNez1.js","assets/QrPicture-BndNqUaP.js","assets/ResultPicture-wc53zsn3.js","assets/SessionNext-BE7n49Ce.js","assets/Settings-C-CUwVtm.js","assets/Setup-DrOF5N9C.js","assets/SharePicture-C3uSDWJM.js","assets/SharePicture-DXxtahQ3.css","assets/Speak-B_fuFs0f.js","assets/Task-CBJcH67e.js","assets/TaskDialog-C-Pv0NLg.js","assets/TaskReceipt-DrOUDoih.js","assets/Travel-BUNU_29m.css","assets/Travel-DELiobhD.js","assets/WhoAmI-BHkEi06l.js","assets/WhoAmI-CFJqeenx.css","assets/WordSearch-BTHBUVUZ.js","assets/WordSearch-D5GUrIVw.css","assets/backup-B3t3ndC7.js","assets/bearings-M3Bdt2a0.js","assets/bingoKept-k2eJ8fVx.css","assets/bingoKept-s5hDkcSv.js","assets/book-BdQCR75h.js","assets/challenge-pIqK0bxv.js","assets/connect-C-bREQMM.js","assets/data-CAFMcj13.js","assets/decks-BYVz43gb.js","assets/dm-sans-latin-ext-wght-normal-BOFOeGcA.woff2","assets/dm-sans-latin-wght-normal-Xz1IZZA0.woff2","assets/duoLazy-6IzZHYoy.js","assets/embed-CA3puWBs.js","assets/embed-D_aF2sdq.css","assets/extra-DTIz3oZC.js","assets/facts-DWeLFLH6.js","assets/figures-DI1LASPf.js","assets/flagGames-D-ect7nt.js","assets/flagSets-bqDnDX3T.js","assets/fraunces-latin-ext-opsz-normal-CJcjJNj7.woff2","assets/fraunces-latin-ext-wght-italic-BfTTTDIL.woff2","assets/fraunces-latin-opsz-normal-DihXLNYH.woff2","assets/fraunces-latin-wght-italic-Py8at3oI.woff2","assets/fraunces-vietnamese-opsz-normal-Czevyj-6.woff2","assets/fraunces-vietnamese-wght-italic-BicUS2cM.woff2","assets/geo-Cb3WeHHT.js","assets/ghostKept-C_su5phc.js","assets/ghostLazy-C9AV6UIa.js","assets/goalNames-DJfPm2wZ.js","assets/groups-WPSck2Xo.js","assets/icons-XG4dHXKZ.js","assets/icons-more-DkdL1jKB.js","assets/index-B_z3KFvm.js","assets/index-DOaWas6x.css","assets/knowCard-D6BcoAjG.js","assets/lesson-jvBZRgAz.js","assets/letters-DIG7q5MD.js","assets/lexend-latin-ext-wght-normal-B6JQhE1e.woff2","assets/lexend-latin-wght-normal-ci0D1wrL.woff2","assets/lexend-vietnamese-wght-normal-RvljkFvg.woff2","assets/lists-BtQZCaAQ.js","assets/map-aLbylpE-.js","assets/matcher-DVb2e1U-.js","assets/pairs-BvHHa65c.js","assets/pairs-CA1nGEQ7.css","assets/phone-hJUBG5s8.js","assets/quiz-DqpySpRg.js","assets/react-BUD1m4IX.js","assets/rolldown-runtime-Dl_DZoUm.js","assets/rules-CzfKjo2i.js","assets/ruleset-DM2LUkZx.js","assets/shareCard-BVLCrYe_.js","assets/statements-Cl6TqDQV.js","assets/store-DTnIqtZr.js","assets/task-BdqukYWD.js","assets/task-CIlPJe_C.css","assets/taskKept-DCgXK5ai.js","assets/text-ORE2-QXq.js","assets/typeinList-xawoMgZ4.js","assets/useWidest-3p5SzJLv.js","assets/zones-XPFQBBsx.js","data/index.json","data/world.json","en.html","es.html","flags/af.svg","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/icon.svg","icons/maskable-512.png","index.html","manifest.webmanifest","offline.json"];
/** The ones whose name does not change with their content: fetched past the browser's own cache. */
const FRESH = ["en.html","es.html","flags/af.svg","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/icon.svg","icons/maskable-512.png","index.html","manifest.webmanifest","offline.json"];

const SHELL_CACHE = `regionle-shell-${VERSION}`;
/** Shared with the page, which fills it when the player downloads everything. */
const DATA_CACHE = 'regionle-data';
const scope = new URL(self.registration.scope);
/** How long a slow network is waited for when there is a copy at hand. */
const PATIENCE = 2500;
/**
 * The page that answers a visit to each page of the site, as it is asked for with and without its
 * extension: that of its language. The rest of the visits get the first page.
 */
const PAGES = {"en":"en.html","en.html":"en.html","es":"es.html","es.html":"es.html","about":"en.html","about.html":"en.html","acerca":"es.html","acerca.html":"es.html","banderas":"es.html","banderas.html":"es.html","cifras":"es.html","cifras.html":"es.html","cities":"en.html","cities.html":"en.html","ciudades":"es.html","ciudades.html":"es.html","countries":"en.html","countries.html":"en.html","daily":"en.html","daily.html":"en.html","figures":"en.html","figures.html":"en.html","fisica":"es.html","fisica.html":"es.html","flags":"en.html","flags.html":"en.html","paises":"es.html","paises.html":"es.html","physical":"en.html","physical.html":"en.html","regiones":"es.html","regiones.html":"es.html","regions":"en.html","regions.html":"en.html","reto":"es.html","reto.html":"es.html"};
/**
 * The pages of the maps (`mapa-es-espana.html`, `map-es-spain.html`) are too many to be listed one by one:
 * each is known by the word its name starts with, and is answered with the page of its language as well.
 */
const MAPS = {"map":"en.html","mapa":"es.html"};
/** The name of the page of a map, with or without its extension: that word, the code of a country and its name. */
const MAP = /^([a-z]+)-[a-z][a-z0-9]-[a-z0-9]+(?:-[a-z0-9]+)*(?:\.html)?$/;

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL_CACHE);
      await Promise.all(
        SHELL.map(async (path) => {
          const url = new URL(path, scope);
          const res = await fetch(new Request(url, { cache: FRESH.includes(path) ? 'reload' : 'default' }));
          if (!res.ok) throw new Error(`${path}: ${res.status}`);
          await cache.put(url, res);
        }),
      );
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith('regionle-shell-') && name !== SHELL_CACHE) await caches.delete(name);
      }
      await self.clients.claim();
    })(),
  );
});

// The page asks for this when the player accepts the new version.
self.addEventListener('message', (event) => {
  if (event.data === 'skip-waiting') self.skipWaiting();
  // The count of waiting reviews from each moment on, or null when the player wants no number on the icon.
  if (event.data && event.data.type === 'badge') event.waitUntil(keepBadge(event.data.schedule).catch(() => undefined));
});

/** What the page last said the icon should count, kept where it outlives the worker. */
const BADGE_CACHE = 'regionle-badge';
const BADGE_KEY = new URL('badge-schedule', scope).href;

async function keepBadge(schedule) {
  const cache = await caches.open(BADGE_CACHE);
  if (Array.isArray(schedule)) await cache.put(BADGE_KEY, new Response(JSON.stringify(schedule), { headers: { 'Content-Type': 'application/json' } }));
  else await cache.delete(BADGE_KEY);
}

/** Puts on the icon the count that the schedule gives for this moment. */
async function refreshBadge() {
  if (!self.navigator.setAppBadge) return;
  const cache = await caches.open(BADGE_CACHE);
  const kept = await cache.match(BADGE_KEY);
  if (!kept) return;
  let count = null;
  for (const [at, n] of await kept.json()) {
    if (at > Date.now()) break;
    count = n;
  }
  if (count == null) return;
  if (count > 0) await self.navigator.setAppBadge(count);
  else await self.navigator.clearAppBadge();
}

// The browser wakes the worker now and then for this, where the game is installed and it does such things.
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'badge') event.waitUntil(refreshBadge().catch(() => undefined));
});

/**
 * How a copy is looked for: by its address alone. What comes after a "?" does not count, and neither does
 * what the server says the answer varies with (some add "Vary: Origin" to everything): these are plain
 * files, the same for whoever asks. Without it, a file asked for from the page's head (a preload names
 * its origin) would not find the copy that was stored when the worker was installed.
 */
const ANY = { ignoreSearch: true, ignoreVary: true };

async function fromShell(url, request) {
  const cache = await caches.open(SHELL_CACHE);
  return (await cache.match(url, ANY)) ?? fetch(request);
}

async function networkFirst(event) {
  const { request } = event;
  const cache = await caches.open(DATA_CACHE);
  const copy = (await cache.match(request, ANY)) ?? (await caches.match(request, ANY));
  const fresh = fetch(request).then((res) => {
    if (res.ok) event.waitUntil(cache.put(request, res.clone()));
    return res;
  });
  if (!copy) return fresh;
  const late = new Promise((resolve) => setTimeout(() => resolve(null), PATIENCE));
  try {
    const res = await Promise.race([fresh, late]);
    if (res && res.ok) return res;
  } catch {
    // No connection: the copy will do.
  }
  event.waitUntil(fresh.catch(() => undefined));
  return copy;
}

async function cacheFirst(event) {
  const { request } = event;
  const cache = await caches.open(DATA_CACHE);
  const copy = await cache.match(request, ANY);
  if (copy) return copy;
  const res = await fetch(request);
  if (res.ok) event.waitUntil(cache.put(request, res.clone()));
  return res;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  // Wikipedia and anything else outside the site is none of the worker's business.
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  const path = url.pathname.slice(scope.pathname.length);
  // A visit to the game: any address that is opened in the browser and is not a file of the site
  // (sitemap.xml, a picture, a data file: those are answered as what they are).
  const visit = request.mode === 'navigate' && !/\.(?!html?$)[a-z0-9]+$/i.test(path);
  if (visit || path === '' || path === 'index.html') {
    const answer = PAGES[path] ?? MAPS[MAP.exec(path)?.[1] ?? ''];
    const page = SHELL.includes(answer) ? answer : 'index.html';
    event.respondWith(fromShell(new URL(page, scope), request));
  } else if (path.startsWith('data/')) event.respondWith(networkFirst(event));
  // A replaced country icon lives in the versioned shell. Do this before cache-first for old flags:
  // a previous release may have kept the tricolour at the very same flags/af.svg URL in the data cache.
  else if (SHELL.includes(path)) event.respondWith(fromShell(url, request));
  else if (path.startsWith('flags/') || path.startsWith('photos/')) event.respondWith(cacheFirst(event));
});
