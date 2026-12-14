/**
 * What is chosen in the section: the mode, the options it starts with, the lists, the game, the fact and the figures it can ask.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { loadBook, type BookFile } from '../lib/book';
import { eligible, loadFile } from '../lib/data';
import { PHYS_KINDS, loadCities, loadPhysical, parsePhys } from '../lib/extra';
import { mapLinkRest } from '../lib/maplink';
import { opensWithWorld, worldOf } from '../lib/opening';
import { MODES, MODE_GROUPS, SECTIONS } from '../lib/modes';
import { factOf } from '../lib/rules';
import { settle } from '../lib/router';
import { PATHS, mapAt } from '../lib/routes';
import { pageTitle } from '../lib/seo';
import { mapPagesOf } from '../lib/seoMaps';
import { useStore } from '../lib/store';
import { SHIPPED_AUTO } from '../lib/typeins';
import type { Country, Facts } from '../lib/types';
import { type Physical } from './SetupParts';
import type { Capitals, Cities, SetupInput } from './setupConsts';

export function useSetupChoice(input: SetupInput) {
  const { link, section, world } = input;

  /** What is kept as chosen in this section. */
  const kept = useStore((s) => s.sel[section]);
  const typeinAuto = useStore((s) => s.typeinAuto) ?? SHIPPED_AUTO;
  const setSel = useStore((s) => s.setSel);
  const levels = useStore((s) => s.levels);
  const setLevel = useStore((s) => s.setLevel);
  const mode = useStore((s) => s.mode[section]);
  const setMode = useStore((s) => s.setMode);
  const opts = useStore((s) => s.opts);
  const setOpts = useStore((s) => s.setOpts);
  const start = useStore((s) => s.start);
  const lists = useStore((s) => s.lists);
  const listOnId = useStore((s) => s.listOn[section]);
  const sessions = useStore((s) => s.sessions);
  const setListOn = useStore((s) => s.setListOn);
  const removeList = useStore((s) => s.removeList);
  const modeRef = useRef<HTMLElement>(null);
  const meta = SECTIONS[section];
  const modes = MODES[section];
  /** Headings over the games, where there are enough of them to need telling apart. */
  const grouped = new Set(modes.map((m) => m.group)).size > 1;
  /** In the order they are read; among the figures of the countries, the number games come first: they are what the section is for. */
  const groups = (section === 'pops' ? [...MODE_GROUPS].reverse() : MODE_GROUPS).filter((g) => modes.some((m) => m.group === g));
  const def = modes.find((m) => m.id === mode) ?? modes[0];
  const [cities, setCities] = useState<Cities | null>(null);
  const [physical, setPhysical] = useState<Physical | null>(null);
  const [capitals, setCapitals] = useState<Capitals | null>(null);
  /** What The World Factbook says of the countries: which of them have each of its figures. */
  const [book, setBook] = useState<BookFile | null>(null);

  // Each section fetches only the file that says what there is to play.
  useEffect(() => {
    let alive = true;
    if (section === 'pops') loadBook().then((f) => alive && setBook(f), () => undefined);
    if (section === 'cities') loadCities().then((f) => alive && setCities(f), () => undefined);
    if (section === 'physical') loadPhysical().then((f) => alive && setPhysical(f), () => undefined);
    if (section === 'regions') loadFile<{ rc: Capitals }>('capitals.json').then((f) => alive && setCapitals(f.rc ?? {}), () => alive && setCapitals({}));
    return () => {
      alive = false;
    };
  }, [section]);

  /** What a link that was followed brought: its map, its game, or nothing that the game knows. */
  const [opened, setOpened] = useState<{ map: boolean; mode: boolean } | null>(null);
  /**
   * "Conexiones" opens with the world while the player has chosen no countries (lib/opening.ts): the twenty
   * the section opens with give hardly a board. A map that came with a link is a choice, whatever it is.
   */
  const byWorld = !opened?.map && opensWithWorld(section, def.id, kept);
  const selected = useMemo(() => (byWorld ? worldOf(world.index.countries.filter((c) => eligible(section, c))) : kept), [byWorld, kept, world, section]);

  const isPhys = section === 'physical';
  const spec = useMemo(() => parsePhys(isPhys ? selected : []), [isPhys, selected]);
  const linkKey = link ? mapLinkRest(section, link) : '';
  useEffect(() => {
    if (!link) return;
    // Only what there is: a country the data do not have, or one with nothing to play in this section, is left out.
    const ids = isPhys ? link.ids.filter((t) => !t.startsWith('in:') || world.byId.has(t.slice(3))) : link.ids.filter((id) => {
          const c = world.byId.get(id);
          return !!c && eligible(section, c);
        });
    const map = isPhys ? ids.some((t) => (PHYS_KINDS as readonly string[]).includes(t)) : ids.length > 0;
    if (map) {
      setSel(section, ids);
      for (const [id, level] of Object.entries(link.levels)) if (ids.includes(id) && world.byId.get(id)?.lv.some((l) => l.k === level)) setLevel(id, level);
      // A custom list in use would be played instead of the map of the link.
      setListOn(section, null);
      if (link.cityPick) setOpts({ cityPick: link.cityPick, ...(link.cityCount ? { cityCount: link.cityCount } : {}) });
    }
    const game = modes.find((m) => m.id === link.mode);
    if (game) setMode(section, game.id);
    setOpened({ map, mode: !!game });
    settle(PATHS[section]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linkKey]);
  /**
   * On the page of the map of a country (`mapa-es-espana.html`), what that page is called and what it says of
   * its map, in the words the page was built with (lib/seoMaps.ts); null on any other page.
   */
  const mapPage = useMemo(() => {
    const at = section === 'regions' ? mapAt(window.location.pathname) : null;
    const country = at ? world.byId.get(at.map) : undefined;
    return (at && country && mapPagesOf([country]).find((p) => p.lang === at.lang)) || null;
  }, [section, world]);
  // What the page says of itself is said of that map. It is written again here, where the countries are known:
  // for whoever comes back to the page, and for whoever was given the copy kept in the device, which is the
  // plain page of the language.
  useEffect(() => {
    if (!mapPage) return;
    document.title = pageTitle(mapPage.name);
    document.querySelector('meta[name="description"]')?.setAttribute('content', mapPage.description);
  }, [mapPage]);
  const hasCities = useMemo(() => (cities ? (c: Country) => (cities.c[c.id]?.length ?? 0) >= 2 : undefined), [cities]);
  const cityCountOf = useMemo(() => (cities ? (c: Country) => cities.c[c.id]?.length ?? 0 : undefined), [cities]);

  const chosen = useMemo(
    () =>
      isPhys
        ? []
        : selected
            .map((id) => world.byId.get(id))
            .filter((c) => c != null && eligible(section, c))
            .map((c) => c!),
    [selected, world, section, isPhys],
  );
  const mine = useMemo(() => lists.filter((l) => l.section === section), [lists, section]);
  /** The custom list in use: the game is played on its map and asks only about its pieces. */
  const active = mine.find((l) => l.id === listOnId) ?? null;
  /**
   * What is said of the countries besides their figures (lib/facts.ts), where the game chosen is about one of
   * those things: the one it asks for, or the one "pin it" shows. The file they come in is fetched then, to say
   * how many of the countries chosen it can be asked of; until it has come, nothing is said.
   */
  const fact = factOf(section, def.id, opts);
  const [facts, setFacts] = useState<Facts | null>(null);
  useEffect(() => {
    if (!fact || facts) return undefined;
    let alive = true;
    import('../lib/facts')
      .then((m) => m.loadFacts())
      .then(
        (f) => alive && setFacts(f),
        () => undefined,
      );
    return () => {
      alive = false;
    };
  }, [fact, facts]);
  const factAsked = useMemo(() => {
    if (!fact || !facts) return null;
    // A list is asked on its own map, which may have more countries than the list: what a country shares
    // with another is judged among all of them, as the game does.
    const map = active ? active.countries : chosen.map((c) => c.id);
    const can = facts.asked(fact, map, def.id === 'pin');
    const mine = active ? new Set(active.ids) : null;
    return { of: mine ? mine.size : map.length, n: mine ? can.filter((id) => mine.has(id)).length : can.length };
  }, [fact, facts, active, chosen, def.id]);
  /**
   * While the map of that page is the one chosen, the screen is headed as the page is: it is what whoever
   * came by it was looking for, and what a search engine reads of it once the game is there.
   */
  const landed = mapPage && !active && selected.length === 1 && selected[0] === mapPage.map ? mapPage : null;
  const multi = active ? [] : chosen.filter((c) => c.lv.length > 1);

  return { active, book, byWorld, capitals, chosen, cities, cityCountOf, def, fact, factAsked, facts, grouped, groups, hasCities, isPhys, kept, landed, levels, lists, meta, mine, mode, modeRef, modes, multi, opened, opts, physical, removeList, selected, sessions, setLevel, setListOn, setMode, setOpened, setOpts, setSel, spec, start, typeinAuto };
}
