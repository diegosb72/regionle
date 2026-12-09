import { Infinity as InfinityIcon } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { canSpeak } from '../components/Speak';
import { bookCount, loadBook, type BookFile } from '../lib/book';
import { capitalise } from '../components/ui';
import { eligible, levelOf, loadFile, type World } from '../lib/data';
import { countriesOf } from '../lib/describe';
import { useDuoCode } from '../lib/duoLazy';
import { anyGhost, useGhostCode } from '../lib/ghostLazy';
import { PHYS_KINDS, kindNoun, kindsIn, loadCities, loadPhysical, parsePhys, physMatches, physTokens } from '../lib/extra';
import { L, getLang, levelNoun, nm } from '../lib/i18n';
import { listConfig, listPlayable } from '../lib/lists';
import { mapLinkRest, type MapLink } from '../lib/maplink';
import { COUNTRY_FIGS, isBookFig, type CountryFig } from '../lib/metricNames';
import { opensWithWorld, worldOf } from '../lib/opening';
import { MODES, MODE_GROUPS, SECTIONS } from '../lib/modes';
import { estimateOf, paceOf, questionsOf } from '../lib/pace';
import { BINGO_MIN, CONNECT_MIN, CONNECT_WIDE, FIGURE_MODES, FORMAT_MODES, LENGTH_MODES, MADE_UP_MODES, ODD_MIN, PAIRS_MIN, PAIR_SIZES, PAIR_SIZE_DEFAULT, REGION_FIGS, ROUND_MODES, TOP_MIN, asksByFlag, factOf, isRouteRule, peopled, turnsOutlines, type PairSize, type RegionFig, type RouteRule } from '../lib/rules';
import { customRules, rulesIn, rulesOf, rulesOfGame } from '../lib/ruleset';
import { go, settle } from '../lib/router';
import { PATHS, mapAt, mapLinkUrl } from '../lib/routes';
import { pageTitle } from '../lib/seo';
import { mapPagesOf } from '../lib/seoMaps';
import { useStore, type CardAsk, type CustomList, type Format, type Length, type Opts } from '../lib/store';
import { initialOf, mulberry32, nf, plural } from '../lib/text';
import { SAMPLES, settingsLink } from '../lib/typeinList';
import { SHIPPED_AUTO, inForce } from '../lib/typeins';
import type { Country, Facts, Mode, Section } from '../lib/types';

import { type Physical } from './SetupParts';
export const COUNTDOWNS = [0, 120, 300, 600, 900];

export const levelName = (n: number): string => [L('Fácil', 'Easy'), L('Medio', 'Medium'), L('Difícil', 'Hard')][n - 1];
export const ANSWER_MODES: Mode[] = ['learn', 'identify', 'outline', 'capital', 'flag', 'fact', 'parent', 'mix', 'border'];
/** Games that are one round of everything: they cannot go on for ever. */
export const FINITE_MODES: Mode[] = ['neighbours', 'blind', 'hotcold', 'bearing', 'coords', 'group', 'whoami', 'border', 'cards', 'hangman', 'wordsearch', 'crossword'];
/** Games where names are typed and a list of suggestions can help. */
export const SUGGEST_MODES: Mode[] = ['travel', 'neighbours', 'chain', 'whoami', 'regionle', 'which', 'topten', 'alphabet'];
/** Games that stop on a missed answer long enough to read about it. */
export const WIKI_MODES: Mode[] = ['explore', 'pin', 'identify', 'outline', 'regionle', 'puzzle', 'neighbours', 'capital', 'flag', 'fact', 'whoami', 'blind', 'hotcold', 'bearing', 'mix', 'listen', 'alphabet', 'hangman'];

export type Cities = Awaited<ReturnType<typeof loadCities>>;
export type Capitals = Record<string, Record<string, Record<string, string[]>>>;

/** Everything the setup screen works out from the section, the store and the game files. */
export function useSetupState({ section, world, link }: { section: Section; world: World; link?: MapLink }) {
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

  /**
   * The figure the number games of the countries are played by, and how many of the countries chosen have it:
   * The World Factbook does not give every figure of every country, and a country without a coast has no
   * coast to be asked about. The game is played with the ones that do. Until the file of those figures has
   * come, nothing is said.
   */
  const metric: CountryFig = COUNTRY_FIGS.includes(opts.metric) ? opts.metric : 'pop';
  const byFigure = section === 'pops' && FIGURE_MODES.includes(def.id);
  const figured = useMemo(
    () =>
      isBookFig(metric) && book
        ? bookCount(
            book,
            chosen.map((c) => c.id),
            metric,
          )
        : chosen.length,
    [metric, chosen, book],
  );
  /** Number of things the game will ask about. */
  const units = useMemo(() => {
    // A game about something said of the countries asks the ones it can be asked of.
    if (factAsked) return factAsked.n;
    if (active) return active.ids.length;
    if (section === 'regions') return chosen.reduce((n, c) => n + levelOf(c, levels).n, 0);
    if (section === 'cities') {
      if (!cities) return 0;
      const all = chosen.flatMap((c) => cities.c[c.id] ?? []);
      if (opts.cityPick === 'caps') return all.filter((x) => x.k === 3).length;
      if (opts.cityPick === 'regcaps') return all.filter((x) => (x.k ?? 0) >= 1).length;
      return Math.min(opts.cityCount, all.length);
    }
    if (isPhys) return physical ? physical.f.filter((f) => physMatches(f, spec)).length : 0;
    return byFigure ? figured : chosen.length;
  }, [active, section, chosen, levels, cities, physical, opts.cityPick, opts.cityCount, spec, isPhys, byFigure, figured, factAsked]);

  /** The choices that bring something where they are asked: those name the map. One kept from another place does not. */
  const named = useMemo(() => {
    const found = isPhys && physical ? kindsIn(physical.f, spec) : [];
    return found.length ? found : spec.kinds;
  }, [isPhys, physical, spec]);
  const shared = section === 'regions' && chosen.length > 0 && new Set(chosen.map((c) => levelOf(c, levels).es)).size === 1 ? levelOf(chosen[0], levels) : null;
  const noun: [string, string] = active
    ? [L('pieza', 'piece'), L('piezas', 'pieces')]
    : section === 'regions'
      ? shared
        ? [levelNoun(shared).one, levelNoun(shared).many]
        : [L('región', 'region'), L('regiones', 'regions')]
      : section === 'cities'
        ? opts.cityPick === 'top'
          ? [L('ciudad', 'city'), L('ciudades', 'cities')]
          : [L('capital', 'capital'), L('capitales', 'capitals')]
        : isPhys
          ? named.length === 1
            ? [kindNoun(named[0]).one, kindNoun(named[0]).many]
            : [L('elemento', 'feature'), L('elementos', 'features')]
          : [L('país', 'country'), L('países', 'countries')];

  const capitalsReady = section !== 'regions' || def.id !== 'capital' || !capitals || chosen.some((c) => capitals[c.id]?.[levelOf(c, levels).k]);
  /** "Los diez primeros" takes a list long enough for its top to be a part of it. */
  const figMin = def.id === 'topten' ? TOP_MIN : 2;
  const need = section === 'pops' && def.id === 'topten' ? TOP_MIN : def.id === 'oddone' ? ODD_MIN : def.id === 'pairs' ? PAIRS_MIN : def.id === 'connect' ? CONNECT_MIN : section === 'countries' || section === 'pops' ? 2 : 1;
  /** The number games need things that share a figure: among rivers and ranges there is none. */
  const noFigures = useMemo(() => {
    if (!isPhys || !physical || !FIGURE_MODES.includes(def.id)) return false;
    const list = physical.f.filter((f) => physMatches(f, spec));
    const high = list.filter((f) => (f.el ?? 0) > 0).length;
    const wide = list.filter((f) => f.el == null && (f.ar ?? 0) > 0).length;
    return high < figMin && wide < figMin;
  }, [isPhys, physical, def.id, spec, figMin]);
  /** "¿A qué pertenece?" asks for the group of each piece: it takes a country played at its finest level, with groups above it. */
  const noGroups = def.id === 'parent' && section === 'regions' && !chosen.some((c) => c.lv.length > 1 && levelOf(c, levels).k === 'f');
  /**
   * "Conexiones" takes countries that go four by four in one way only: whether these do is asked of the game
   * itself (lib/connect.ts), which is fetched when its turn comes. Until it answers, nothing is said.
   */
  const [boards, setBoards] = useState<'some' | 'few' | 'none'>('some');
  /** The ghost of the game that is chosen (games/Ghost.tsx): what shows it is fetched only where some ghost is kept. */
  const [haunted] = useState(anyGhost);
  const ghosts = useGhostCode(haunted);
  const lang = getLang();
  useEffect(() => {
    if (def.id !== 'connect' || chosen.length < CONNECT_MIN) {
      setBoards('some');
      return;
    }
    let alive = true;
    void import('../lib/connect').then(({ makeBoard }) => {
      if (!alive) return;
      const links = { byId: world.byId, continents: world.index.continents, subregions: world.index.subregions };
      // The same draws every time: what is said does not change while the countries do not.
      const draw = (seed: number): string | null => {
        const board = makeBoard(chosen, links, mulberry32(seed));
        return board
          ? board.groups
              .map((g) => [...g.ids].sort().join(' '))
              .sort()
              .join('|')
          : null;
      };
      const first = draw(1);
      // With few countries the same board comes up time and again: worth saying. With many it is not looked into.
      const seen = new Set(first && chosen.length < CONNECT_WIDE ? [first, ...[2, 3, 4, 5, 6].map(draw)] : []);
      setBoards(!first ? 'none' : seen.size > 0 && seen.size <= 4 ? 'few' : 'some');
    });
    return () => {
      alive = false;
    };
  }, [def.id, chosen, world, lang]);
  /** Why a new list cannot be started from what is chosen now. */
  const noMap = isPhys ? !physical || units < 2 : chosen.length < 1 || (section === 'cities' && (!cities || units < 2));
  const unplayable = active
    ? listPlayable(def.id)
      ? factAsked && factAsked.n < 1
        ? L(
            'Con esta lista no queda nada que preguntar de ese dato: lo dice ya el nombre de cada país, lo comparten o no lo tienen. Elige otro dato o deja la lista.',
            'With this list there is nothing left to ask about that fact: the name of each country gives it away, they share it or they do not have it. Choose another fact or stop using the list.',
          )
        : null
      : L(`«${def.name}» no se juega con una lista: elige otro modo o deja la lista.`, `“${def.name}” is not played with a list: choose another mode or stop using the list.`)
    : isPhys
    ? physical && units < 2
      ? L('Elige algo con al menos dos elementos.', 'Choose something with at least two features.')
      : noFigures
        ? figMin > 2
          ? L(`Este juego pide al menos ${figMin} picos, o ${figMin} entre lagos, islas y mares.`, `This game takes at least ${figMin} peaks, or ${figMin} lakes, islands and seas.`)
          : L('Las cifras piden picos, lagos, islas o mares: al menos dos de lo mismo.', 'Figures take peaks, lakes, islands or seas: at least two of a kind.')
        : null
    : chosen.length < need
      ? need === 1
        ? L('Elige al menos un país.', 'Choose at least one country.')
        : need === 2
          ? L('Elige al menos dos países.', 'Choose at least two countries.')
          : L(`Elige al menos ${need} países.`, `Choose at least ${need} countries.`)
      : byFigure && figured < need
        ? L(
            `De los países elegidos, ${figured === 0 ? 'ninguno tiene' : figured === 1 ? 'solo uno tiene' : `solo ${nf(figured)} tienen`} esa cifra, y este juego pide ${need === 2 ? 'dos' : need}: elige más países u otra cifra.`,
            `${figured === 0 ? 'None' : `Only ${nf(figured)}`} of the countries chosen ${figured === 1 ? 'has' : 'have'} that figure, and this game takes ${need === 2 ? 'two' : need}: choose more countries or another figure.`,
          )
      : factAsked && factAsked.n < 1
        ? L(
            'Con estos países no queda nada que preguntar de ese dato: lo dice ya el nombre de cada uno, lo comparten o no lo tienen. Elige más países u otro dato.',
            'With these countries there is nothing left to ask about that fact: the name of each gives it away, they share it or they do not have it. Choose more countries or another fact.',
          )
      : noGroups
        ? L('Pon un país con varios niveles en el más fino: provincias, departamentos.', 'Set a country with several levels to its finest one: provinces, departments.')
      : def.id === 'connect' && boards === 'none'
        ? L('Con estos países no sale ningún tablero: elige más, o más variados.', 'These countries give no board: choose more of them, or a wider mix.')
      : def.id === 'topten' && section !== 'pops' && units > 0 && units < TOP_MIN
        ? L(`Este juego pide un mapa con al menos ${TOP_MIN} piezas.`, `This game takes a map with at least ${TOP_MIN} pieces.`)
      : section === 'cities' && cities && units < 2
        ? opts.cityPick === 'caps'
          ? L('Para jugar con capitales de país elige al menos dos países.', 'To play with national capitals choose at least two countries.')
          : L('Ahí no hay ciudades suficientes: cambia la selección.', 'There are not enough cities there: change the selection.')
        : !capitalsReady
          ? L('No tenemos las capitales de esas regiones: prueba otro nivel u otro país.', 'We do not have the capitals of those regions: try another level or country.')
          : def.id === 'travel' && units < 4
            ? L('La ruta necesita un mapa con más piezas.', 'The route needs a map with more pieces.')
            : def.id === 'chain' && units < 3
              ? L('La cadena necesita un mapa con más piezas.', 'The chain needs a map with more pieces.')
              : null;
  /** "Oye y señala" is said by the voice of the browser: where there is none, there is no game. */
  const mute = def.id === 'listen' && !canSpeak();
  /** Two players by turns (lib/duo.ts): a question each, so the game has an end and its questions come in pairs. */
  const duoOn = FORMAT_MODES.includes(def.id) && opts.format === 'duo';
  /** What such a game draws, which brings the two lines for the names: fetched when that format is the one chosen. */
  const duoUi = useDuoCode(duoOn);
  const problem =
    unplayable ??
    (mute
      ? L('Este navegador no tiene voz para decir los nombres: juega a «Señalar».', 'This browser has no voice to say the names: play “Pin it”.')
      : duoOn && units < 2
        ? L('Una partida de dos pide al menos dos piezas.', 'A game of two takes at least two pieces.')
        : // With fewer, every card would hold nearly all of them (lib/bingo.ts).
          def.id === 'bingo' && units > 0 && units < BINGO_MIN
          ? L(`El bingo pide un mapa con al menos ${BINGO_MIN} piezas.`, `Bingo takes a map with at least ${BINGO_MIN} pieces.`)
          : null);

  const typed = ANSWER_MODES.includes(def.id) && opts.answer === 'type';
  /** Initials that are taken where they are promised, and the same in both languages. */
  const sample: keyof typeof SAMPLES = def.id === 'capital' ? (section === 'countries' ? 'countryCapitals' : 'regionCapitals') : section === 'countries' ? 'countries' : section === 'cities' ? 'cities' : 'regions';
  const sampleText = {
    regions: L('NY por Nueva York', 'NY for New York'),
    regionCapitals: L('SLC por Salt Lake City', 'SLC for Salt Lake City'),
    countries: L('NZ por Nueva Zelanda', 'NZ for New Zealand'),
    countryCapitals: L('BA por Buenos Aires', 'BA for Buenos Aires'),
    cities: L('NY por Nueva York', 'NY for New York'),
  }[sample];
  /** Initials are promised while the settings give them, and the example is given while it stands there. */
  const initials = section !== 'physical' && typeinAuto;
  const initialsSample = inForce(SAMPLES[sample].id, SAMPLES[sample].key) ? `: ${sampleText}` : '';
  /** Regions come with a list of their own for each piece instead of initials by rule. */
  const listed = sample === 'regions';
  /** The list of the settings that holds what this game asks to type. */
  const typeinsHref =
    section === 'physical'
      ? settingsLink('physical')
      : def.id === 'capital'
        ? settingsLink('capitals', section === 'regions' ? selected[0] : '')
        : section === 'regions' || section === 'cities'
          ? settingsLink(section, selected[0])
          : settingsLink('countries');
  /** Against the clock or with lives: the game has no fixed number of questions. */
  const paced = FORMAT_MODES.includes(def.id) && (opts.format === 'timed' || opts.format === 'lives');
  /** An exam: nothing is said until it is handed in. */
  const exam = FORMAT_MODES.includes(def.id) && opts.format === 'exam';
  // An exam has an end, like the games that cannot go on for ever; and so does a game of two.
  const finite = FINITE_MODES.includes(def.id) || exam || duoOn;
  /** What a flashcard can ask here: a capital where the map has them, a flag where the pieces are countries. */
  const cardAsks: CardAsk[] = ['name', 'where', ...(section === 'countries' || (section === 'regions' && !!capitals && chosen.some((c) => capitals[c.id]?.[levelOf(c, levels).k])) ? (['capital'] as const) : []), ...(section === 'countries' ? (['flag'] as const) : [])];
  const cardAsk: CardAsk = cardAsks.includes(opts.cardAsk) ? opts.cardAsk : 'name';
  const show = {
    answer: ANSWER_MODES.includes(def.id),
    cardAsk: def.id === 'cards',
    // Outlines are drawn where pieces have a shape; flags are asked about where the pieces are countries.
    turned: turnsOutlines(section, def.id),
    flagLook: asksByFlag(section, def.id, { pinBy: opts.pinBy, cardAsk }),
    format: FORMAT_MODES.includes(def.id),
    // A list is asked whole, and a paced game ends when the clock or the lives say so.
    length: LENGTH_MODES.includes(def.id) && !paced && !active,
    suggest: (typed && def.id !== 'learn') || SUGGEST_MODES.includes(def.id),
    // An exam writes nothing on its map.
    labels: (def.id === 'pin' || def.id === 'identify' || def.id === 'puzzle' || def.id === 'blind' || def.id === 'hotcold' || def.id === 'mix' || def.id === 'listen') && !exam,
    pinBy: def.id === 'pin' && section === 'countries',
    fact: def.id === 'fact',
    blind: def.id === 'travel',
    routeRule: def.id === 'travel',
    metric: section === 'pops' && FIGURE_MODES.includes(def.id),
    regionFig: section === 'regions' && FIGURE_MODES.includes(def.id),
    axis: def.id === 'compass',
    bearingAsk: def.id === 'bearing',
    coordsAsk: def.id === 'coords',
    pairs: def.id === 'pairs',
    lesson: def.id === 'learn' && section !== 'pops',
    // A review and a list are filled in at their own pace.
    countdown: def.id === 'nameall',
    cities: section === 'cities' && !active,
    // Nor is there a moment for the card against the clock, or a miss to show it after in an exam.
    wiki: WIKI_MODES.includes(def.id) && !(paced && opts.format === 'timed') && !exam,
  };
  const anyOption = Object.values(show).some(Boolean);
  /** The countries of the map that would be played: those of the list in use, or the ones chosen. */
  const lands = useMemo(() => (active ? countriesOf(active, world) : chosen), [active, chosen, world]);
  /** The regions can be played by their people where the data vouch for the figures of every one of them. */
  const canPeople = show.regionFig && peopled(lands);
  const regionFig: RegionFig = canPeople && REGION_FIGS.includes(opts.regionFig) ? opts.regionFig : 'area';
  const peopleYears = useMemo(() => {
    const years = lands.flatMap((c) => (c.rp ? [c.rp] : []));
    const [from, to] = [Math.min(...years), Math.max(...years)];
    return !years.length ? '' : from === to ? String(from) : L(`${from} a ${to}`, `${from} to ${to}`);
  }, [lands]);
  const unpeopled = useMemo(() => {
    const lacking = lands.filter((c) => c.rp == null).map((c) => nm(c.n));
    return lacking.length > 2 ? L(`${lacking[0]}, ${lacking[1]} y ${nf(lacking.length - 2)} más`, `${lacking[0]}, ${lacking[1]} and ${nf(lacking.length - 2)} more`) : lacking.join(L(' y ', ' and '));
  }, [lands]);
  /** The options a game is started with here: it says the figure it is played by, the people of the regions only where this map has them. */
  const optsFor = (mode: Mode): Opts => {
    const fig: RegionFig = section === 'regions' && FIGURE_MODES.includes(mode) && peopled(lands) && REGION_FIGS.includes(opts.regionFig) ? opts.regionFig : 'area';
    return opts.regionFig === fig ? opts : { ...opts, regionFig: fig };
  };
  /** The format the game would be played in: the one chosen, where the game has formats to choose from. */
  const format: Format = show.format ? (opts.format ?? 'normal') : 'normal';
  /** «Reglas a medida» (lib/ruleset.ts): what the options ask for, which of it this game lets one set in this format, and the rules it would be played by. */
  const asked = rulesOf(opts);
  const ruled = show.format ? rulesIn(format, def.id, opts.answer) : [];
  const rules = rulesOfGame({ mode: def.id, opts });
  const custom = show.format && customRules(rules);
  const pairSize: PairSize = (PAIR_SIZES as readonly number[]).includes(opts.pairs) ? opts.pairs : PAIR_SIZE_DEFAULT;
  const routeRule: RouteRule = isRouteRule(opts.routeRule) ? opts.routeRule : 'none';
  const endless = { value: 'endless' as Length, label: <InfinityIcon size={16} aria-label={L('Sin fin', 'Endless')} /> };

  const lengths: { value: Length; label: ReactNode; title?: string }[] =
    ROUND_MODES.includes(def.id)
      ? [{ value: 'all', label: L('10 rondas', '10 rounds') }, { value: 20, label: '20' }, { value: 50, label: '50' }, { ...endless, title: L('Sin fin', 'Endless') }]
      : MADE_UP_MODES.includes(def.id)
        ? [{ value: 10, label: '10' }, { value: 20, label: '20' }, { value: 50, label: '50' }, { ...endless, title: L('Sin fin', 'Endless') }]
        : finite
        ? [{ value: 'all', label: L('Todo', 'All') }, { value: 10, label: '10' }, { value: 20, label: '20' }, { value: 50, label: '50' }]
        : [
            { value: 'all', label: L(`Todo (${nf(units)})`, `All (${nf(units)})`) },
            { value: 10, label: '10' },
            { value: 20, label: '20' },
            { value: 50, label: '50' },
            { ...endless, title: L('Sin fin: lo fallado vuelve a salir', 'Endless: what you miss comes back') },
          ];

  // How big the game is and how it goes for this player: the label of the mode is the same for everyone.
  const pace = useMemo(() => paceOf(sessions, section, def.id), [sessions, section, def.id]);
  /** The alphabet is as long as the letters the names of the countries begin with, which depend on the language. */
  const letters = def.id === 'alphabet' ? new Set(chosen.map((c) => initialOf(nm(c.n))).filter(Boolean)).size : undefined;
  const questions = problem ? null : questionsOf({ mode: def.id, units, length: finite && opts.length === 'endless' ? 'all' : opts.length, format: opts.format, list: !!active, letters });
  /**
   * A word search or a crossword of a whole map or of a list leaves out the names that do not fit its grid,
   * and which ones is not known until the names are fetched: it says «up to» so many.
   */
  const upTo = (def.id === 'wordsearch' || def.id === 'crossword') && questions != null && questions >= units;
  const guess = problem ? null : estimateOf(def.id, questions, pace);
  // A countdown is the longest the map can take.
  const estimate = guess && def.id === 'nameall' && opts.countdown > 0 ? { ...guess, ms: Math.min(guess.ms, opts.countdown * 1000) } : guess;

  /** The map that is chosen now, as a game of the given mode. */
  const current = (mode: Mode) => {
    const picked: Record<string, string> = {};
    for (const c of chosen) picked[c.id] = levelOf(c, levels).k;
    return { section, mode, countries: isPhys ? physTokens(spec) : chosen.map((c) => c.id), levels: picked, opts: optsFor(mode) };
  };
  /** The game that is chosen now, on the map or the list that is chosen now. */
  const chosenGame = () => (active ? listConfig(active, def.id, optsFor(def.id)) : current(def.id));
  const begin = () => {
    if (problem) return;
    start(chosenGame());
    go('jugar');
  };
  /** The same game with the questions of its ghost, which is dealt by `seed`, and the ghost alongside. */
  const race = (seed: number) => {
    if (problem) return;
    start({ ...chosenGame(), ghost: { seed } });
    go('jugar');
  };
  const newList = () => {
    if (noMap) return;
    start(current('edit'));
    go('jugar');
  };
  const editList = (list: CustomList) => {
    start({ ...listConfig(list, 'edit', opts), list: undefined, listId: list.id });
    go('jugar');
  };
  /** Countries whose flags stand for what is played. */
  const flags = active ? countriesOf(active, world) : chosen;

  const set = (patch: Partial<Opts>) => setOpts(patch);
  const summary = active
    ? active.name
    : isPhys
    ? `${named.map((k) => capitalise(kindNoun(k).many)).join(', ')} · ${spec.country && world.byId.get(spec.country) ? nm(world.byId.get(spec.country)!.n) : spec.places.length ? spec.places.map((p) => nm(world.index.continents[p])).join(', ') : L('mundo', 'world')}`
    : chosen.length === 0
      ? L('Nada elegido', 'Nothing chosen')
      : chosen.length === 1
        ? nm(chosen[0].n)
        : plural(chosen.length, L('país', 'country'), L('países', 'countries'));

  /** The address that opens this section with this map and this game chosen. */
  const mapLink: MapLink = {
    ids: isPhys ? selected : chosen.map((c) => c.id),
    levels: section === 'regions' ? Object.fromEntries(multi.map((c) => [c.id, levelOf(c, levels).k])) : {},
    mode: def.id,
    ...(section === 'cities' ? { cityPick: opts.cityPick, cityCount: opts.cityCount } : {}),
  };
  const mapUrl = mapLinkUrl(section, mapLink);

  return { active, anyOption, asked, begin, boards, book, byWorld, canPeople, capitals, cardAsk, cardAsks, chosen, chosenGame, cities, cityCountOf, current, custom, def, duoOn, duoUi, editList, endless, estimate, exam, fact, factAsked, facts, figured, finite, flags, format, ghosts, grouped, groups, hasCities, initials, initialsSample, isPhys, kept, landed, lengths, letters, levels, link, listed, lists, mapLink, mapUrl, meta, metric, mine, mode, modeRef, modes, multi, mute, need, newList, noMap, noun, opened, opts, pace, paced, pairSize, peopleYears, physical, problem, questions, race, regionFig, removeList, routeRule, ruled, rules, section, selected, set, setLevel, setListOn, setMode, setOpened, setSel, show, spec, start, summary, typed, typeinsHref, units, unpeopled, upTo, world };
}

export type SetupState = ReturnType<typeof useSetupState>;
