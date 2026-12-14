/**
 * The summary of the setup: the options each game shows, the rules, the length and the links to share it.
 */
import { Infinity as InfinityIcon } from 'lucide-react';
import { useMemo, type ReactNode } from 'react';
import { capitalise } from '../components/ui';
import { levelOf } from '../lib/data';
import { countriesOf } from '../lib/describe';
import { kindNoun, physTokens } from '../lib/extra';
import { L, nm } from '../lib/i18n';
import { listConfig } from '../lib/lists';
import { type MapLink } from '../lib/maplink';
import { estimateOf, paceOf, questionsOf } from '../lib/pace';
import { FIGURE_MODES, MADE_UP_MODES, PAIR_SIZES, PAIR_SIZE_DEFAULT, REGION_FIGS, ROUND_MODES, isRouteRule, peopled, type PairSize, type RegionFig, type RouteRule } from '../lib/rules';
import { customRules, rulesIn, rulesOf, rulesOfGame } from '../lib/ruleset';
import { go } from '../lib/router';
import { mapLinkUrl } from '../lib/routes';
import { type CustomList, type Format, type Length, type Opts } from '../lib/store';
import { initialOf, nf, plural } from '../lib/text';
import type { Mode } from '../lib/types';
import type { SetupInput } from './setupConsts';
import type { useSetupChoice } from './setupChoice';
import type { useSetupDetails } from './setupDetails';

export function useSetupSummary(input: SetupInput, prev: Pick<ReturnType<typeof useSetupChoice>, 'active' | 'chosen' | 'def' | 'isPhys' | 'levels' | 'multi' | 'opts' | 'selected' | 'sessions' | 'setOpts' | 'spec' | 'start'> & Pick<ReturnType<typeof useSetupDetails>, 'finite' | 'named' | 'noMap' | 'problem' | 'show' | 'units'>) {
  const { section, world } = input;
  const { active, chosen, def, finite, isPhys, levels, multi, named, noMap, opts, problem, selected, sessions, setOpts, show, spec, start, units } = prev;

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

  return { anyOption, asked, begin, canPeople, chosenGame, current, custom, editList, endless, estimate, flags, format, lengths, letters, mapLink, mapUrl, newList, pace, pairSize, peopleYears, questions, race, regionFig, routeRule, ruled, rules, set, summary, unpeopled, upTo };
}
