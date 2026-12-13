/**
 * The details of the choice: the figures, the units, the sizes of the maps, the boards and the games that cannot be played.
 */

import { useEffect, useMemo, useState } from 'react';
import { canSpeak } from '../components/Speak';
import { bookCount } from '../lib/book';
import { levelOf } from '../lib/data';
import { useDuoCode } from '../lib/duoLazy';
import { anyGhost, useGhostCode } from '../lib/ghostLazy';
import { kindNoun, kindsIn, physMatches } from '../lib/extra';
import { L, getLang, levelNoun } from '../lib/i18n';
import { listPlayable } from '../lib/lists';
import { COUNTRY_FIGS, isBookFig, type CountryFig } from '../lib/metricNames';
import { BINGO_MIN, CONNECT_MIN, CONNECT_WIDE, FIGURE_MODES, FORMAT_MODES, LENGTH_MODES, ODD_MIN, PAIRS_MIN, TOP_MIN, asksByFlag, turnsOutlines } from '../lib/rules';
import { type CardAsk } from '../lib/store';
import { mulberry32, nf } from '../lib/text';
import { SAMPLES, settingsLink } from '../lib/typeinList';
import { inForce } from '../lib/typeins';
import { ANSWER_MODES, FINITE_MODES, SUGGEST_MODES, type SetupInput, WIKI_MODES } from './setupConsts';
import type { useSetupChoice } from './setupChoice';

export function useSetupDetails(input: SetupInput, prev: Pick<ReturnType<typeof useSetupChoice>, 'active' | 'book' | 'capitals' | 'chosen' | 'cities' | 'def' | 'factAsked' | 'isPhys' | 'levels' | 'opts' | 'physical' | 'selected' | 'spec' | 'typeinAuto'>) {
  const { section, world } = input;
  const { active, book, capitals, chosen, cities, def, factAsked, isPhys, levels, opts, physical, selected, spec, typeinAuto } = prev;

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

  return { boards, cardAsk, cardAsks, duoOn, duoUi, exam, figured, finite, ghosts, initials, initialsSample, listed, metric, mute, named, need, noMap, noun, paced, problem, show, typed, typeinsHref, units };
}
