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
const VERSION = "aa821e621412";
/** Files of the application, relative to the folder the site is served from. */
const SHELL = ["assets/About-J62WLhFP.js","assets/Alphabet-COMjriFA.css","assets/Alphabet-FV4-2CX3.js","assets/AnswerInput-B7jfHGlS.js","assets/AnswerInput-CcfsiLHd.css","assets/Badges-ir8cvVzN.js","assets/Bearings-B2LI88Fk.css","assets/Bearings-DV_Tyztq.js","assets/Bingo-CeZsxLhe.js","assets/Bingo-DieFvtuW.js","assets/Blind-CUucZu8m.js","assets/Blind-DxK3SkS6.css","assets/Borders-CGtemjm_.css","assets/Borders-QfIrGxPt.js","assets/Chain-CwC0l2aQ.css","assets/Chain-DlFgcGQY.js","assets/Connect-DuoOOBjy.js","assets/Connect-cakbkV0w.css","assets/Coords-C8hrtuhR.css","assets/Coords-DLmvIHOv.js","assets/Crossword-BNyD8vyz.js","assets/Crossword-bzH6BkUa.css","assets/Daily-BBWaBBzy.css","assets/Daily-B_4yMwJL.js","assets/DayCard-Bjl9bsA9.css","assets/DayCard-Brow_217.js","assets/Dialog-B48HBAHk.js","assets/Dialog-BMx882VY.css","assets/DiplomaDialog-Dji0_OS5.css","assets/DiplomaDialog-IkR-VKCj.js","assets/Duel--YH9WyVC.js","assets/Duo-BiP9w-DM.css","assets/Duo-DGBPl644.js","assets/Embed-CN2iXeRO.css","assets/Embed-DFP0dR8o.js","assets/EmbedDialog-YPppoRhp.js","assets/FlagGames-DKDyR9e7.js","assets/FlagGames-DwPtCuZG.css","assets/FlagPairs-6iYnRvxz.js","assets/FlagPairs-CQui5nrV.css","assets/FlagPlay-Brmb0jRG.css","assets/FlagPlay-Eb4WaMHW.js","assets/FlagProfile-DbMO1jW0.css","assets/FlagProfile-Df5kEtrG.js","assets/Flags-BOXJI9tb.css","assets/Flags-DPm_xhZ5.js","assets/Ghost-3aabKE3o.css","assets/Ghost-GsnedMdS.js","assets/GoalCard-Cwa-_mi_.js","assets/Groups-CFNSSErw.js","assets/Hangman-DD4oMd5f.css","assets/Hangman-Dseq4zU0.js","assets/Help-IWhgLFF9.js","assets/HelpDialog-CTYVkoiX.css","assets/HelpDialog-D77am70x.js","assets/KeyHelp-B0MD-ebs.js","assets/ListLink-S4gLWO44.js","assets/MapView-aS_F0QwH.js","assets/MoreChallenges-BJVJYaci.js","assets/MoreChallenges-BXOvJUlO.css","assets/OccasionCalendar-Dq9QbAdC.css","assets/OccasionCalendar-XkSdlqqM.js","assets/OddOne-DjTv-3UQ.css","assets/OddOne-h5v8A38K.js","assets/Pairs-Bo9aAcJu.js","assets/Play-Bvyzrog8.js","assets/Play-DielpvZU.css","assets/Progress-ChuHgfKZ.js","assets/Progress-D55V3IY_.css","assets/QrButton-C3WbuFnF.js","assets/QrDialog-B-5acX31.css","assets/QrDialog-DNw2qEMq.js","assets/QrPicture-Dtnqfvz0.js","assets/ResultPicture-DrNjCGqV.js","assets/SessionNext-B9Q0wBN9.js","assets/Settings-D4u1QBNr.js","assets/Setup-CbbqV2bk.js","assets/SharePicture-BpUpdu9n.js","assets/SharePicture-BsZGwjuj.css","assets/Speak-lBXCzB3v.js","assets/Task-Duiqxovn.js","assets/TaskDialog-DI7oKu5-.js","assets/TaskReceipt-COkIopL-.js","assets/Travel-BUNU_29m.css","assets/Travel-DJX6ca5n.js","assets/WhoAmI-Bhk6NHXd.css","assets/WhoAmI-rfuyyL_v.js","assets/WordSearch-C2w0lyV7.js","assets/WordSearch-CNRmtJGv.css","assets/backup-DMXJSada.js","assets/bearings-DgdtWmqH.js","assets/bingoKept-oLAOSlhf.css","assets/bingoKept-zmLSK7Zo.js","assets/book-DOFkq6WG.js","assets/challenge-BxIn5tVJ.js","assets/connect-D_fYVZ-n.js","assets/data-Hs15sPW1.js","assets/decks-C1h7e6tP.js","assets/dm-sans-latin-ext-wght-normal-BOFOeGcA.woff2","assets/dm-sans-latin-wght-normal-Xz1IZZA0.woff2","assets/duoLazy-CE2r7Ip-.js","assets/embed-BacNK4OE.js","assets/embed-CUQqviUN.css","assets/extra-Y1Qw8UVw.js","assets/facts-BfiwwvGN.js","assets/figures-Dn-FCnpP.js","assets/flagGames-0_CsYBO-.js","assets/flagSets-CCoC4Z9V.js","assets/fraunces-latin-ext-opsz-normal-CJcjJNj7.woff2","assets/fraunces-latin-ext-wght-italic-BfTTTDIL.woff2","assets/fraunces-latin-opsz-normal-DihXLNYH.woff2","assets/fraunces-latin-wght-italic-Py8at3oI.woff2","assets/fraunces-vietnamese-opsz-normal-Czevyj-6.woff2","assets/fraunces-vietnamese-wght-italic-BicUS2cM.woff2","assets/geo-B31Rvr7d.js","assets/ghostKept-GBLDumPe.js","assets/ghostLazy-C3_6cLZw.js","assets/goalNames-CqK-IxLR.js","assets/groups-OlRuCBdD.js","assets/icons-more-BSBr4bpZ.js","assets/icons-t6q8wNz-.js","assets/index-DRMZvzMi.css","assets/index-DjAEqdUP.js","assets/knowCard-CIyrTM9C.js","assets/lesson-B_pNY1v6.js","assets/letters-CyYY6LfA.js","assets/lexend-latin-ext-wght-normal-B6JQhE1e.woff2","assets/lexend-latin-wght-normal-ci0D1wrL.woff2","assets/lexend-vietnamese-wght-normal-RvljkFvg.woff2","assets/lists-BVfbJ9FA.js","assets/map-CN5b65Pc.js","assets/matcher-B9JLxLLc.js","assets/pairs-CwOwK8H2.css","assets/pairs-cwgXY-A3.js","assets/phone-BFOqTFnC.js","assets/quiz-BdnYQaGQ.js","assets/react-azO-dF6c.js","assets/rolldown-runtime-WkwZ5CU-.js","assets/rules-CzfKjo2i.js","assets/ruleset-DGppJHFg.js","assets/shareCard-DAChi7tF.js","assets/statements-DLGveA2A.js","assets/store-Dh56IrWq.js","assets/task-DNRArlBH.css","assets/task-DmwGrdvg.js","assets/taskKept-BJHEamQi.js","assets/text-Drhg6WFE.js","assets/typeinList-CkRvD3--.js","assets/useWidest-D8eyEPaP.js","assets/zones-D79lEmxr.js","data/index.json","data/world.json","en.html","es.html","flags/af.svg","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/icon.svg","icons/maskable-512.png","index.html","manifest.webmanifest","offline.json"];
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
