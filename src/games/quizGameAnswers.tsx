/** The answers of a question game: the matcher of names, the choices and the hints that are offered. */
import type { useQuizDeal } from './quizGameDeal';
import type { useQuizDealState } from './quizGameDealState';
import { useEffect, useMemo, useRef, useState } from 'react';
import { tally, whoOf } from '../lib/duo';
import { useTaskCode } from '../lib/taskLazy';
import { hintKinds, type Hint, type HintAsk, type HintKind } from '../lib/hints';
import { L } from '../lib/i18n';
import { Matcher } from '../lib/matcher';
import { mulberry32, sample, shuffle, type Answerable } from '../lib/text';
import { capitalAnswers } from '../lib/typeins';
import type { Belongs, Item } from '../lib/types';
import { nearest, showsCountry } from './common';
import { answersItself } from './quiz';
import { NO_HELP, type QuizMode } from './quizGameConsts';
type Prev = ReturnType<typeof useQuizDeal> & ReturnType<typeof useQuizDealState>;
export function useQuizAnswers(prev: Prev) {
  const {
    cfg, deck, places, medley, pinBy, facts, fact, saidOf, seed, duo, first, exam, strict, rules,
    unaided, usableFor, s, item, mode, clicky, usable, typed, map, plays, duoUi, setDuoLate,
} = prev;

  useEffect(() => {
    if (!duo || duoUi) return undefined;
    const t = setTimeout(() => setDuoLate(true), 1500);
    return () => clearTimeout(t);
  }, [duo, duoUi]);
  const tallied = useMemo(() => tally(plays.map((p) => p[1]), first), [plays, first]);
  /** What a game set as homework ends with (games/TaskReceipt.tsx), fetched as it starts: each start of it is counted. */
  const homework = useTaskCode(!!cfg.task);
  useEffect(() => {
    if (cfg.task) homework?.begin(cfg.task, cfg.nonce);
  }, [homework, cfg]);
  /** Whose each piece is: the map of a game of two is painted by who got it, once what colours it is here. */
  const owners = useMemo(() => (duo && duoUi ? new Map(plays.map(([id], i) => [id, whoOf(i, first)] as const)) : null), [duo, duoUi, plays, first]);

  const [flash, setFlash] = useState<{ id: string; kind: 'bad' | 'ok'; n: number } | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [shake, setShake] = useState(0);
  const [showMap, setShowMap] = useState(false);
  /** Pin hint: the only items still in play; the rest are dimmed. */
  const [narrow, setNarrow] = useState<Set<string> | null>(null);
  /**
   * The help given with the question in hand. `main` counts the hints of the kind its game always had (a
   * letter, the search narrowed, the map, the name); `said` are the others, each a fact about the piece
   * (lib/hints.ts), `used` their kinds, and `cut` the options that one of them took away.
   */
  const [help, setHelp] = useState<{ main: number; used: HintKind[]; said: Hint[]; cut: string[]; open: boolean }>(NO_HELP);
  /** The panel of the question: where the menu of hints, what they say and the way of answering are looked for. */
  const box = useRef<HTMLDivElement>(null);

  const names = useMemo(() => new Matcher(deck.items), [deck]);
  // Capitals are listed under the id of their place, whose code is not theirs.
  const capitals = useMemo(
    () =>
      new Matcher(
        usableFor('capital')
          .map((it) => capitalAnswers(it))
          .filter((a): a is Answerable => !!a),
        { codes: false },
      ),
    [usableFor],
  );
  /** What the pieces belong to, once each: the answers of "¿A qué pertenece?". */
  const groups = useMemo(() => {
    const all = new Map<string, Belongs>();
    if (mode === 'parent') for (const it of usable) if (it.belongs && !all.has(it.belongs.id)) all.set(it.belongs.id, it.belongs);
    return all;
  }, [usable, mode]);
  const parents = useMemo(() => new Matcher([...groups.values()]), [groups]);
  const matcher = mode === 'capital' ? capitals : mode === 'parent' ? parents : names;
  /** How many letters of the answer the hints have put in sight (the first hint of an outline is the map). */
  const lettersShown = !typed ? 0 : mode === 'outline' ? Math.max(0, help.main - 1) : help.main;
  const answerOf = (it: Item, m: QuizMode = mode) => (m === 'capital' ? it.capital![0] : m === 'parent' ? it.belongs!.name : m === 'fact' ? saidOf(it) : it.name);
  // A paced game moves fast, and an exam is an exam: one go at each question.
  const maxTries = strict ? 1 : clicky || typed ? rules.tries : 1;
  const several = showsCountry(deck);
  const fem = deck.noun.fem;
  const one = deck.noun.one;
  /** "la provincia" · "the province" */
  const theOne = L(`${fem ? 'la' : 'el'} ${one}`, `the ${one}`);
  const left = (n: number) => L(`${n === 1 ? 'Te queda' : 'Te quedan'} ${n} ${n === 1 ? 'intento' : 'intentos'}.`, `${n} ${n === 1 ? 'try' : 'tries'} left.`);

  // Four options: the right one and three of its nearest neighbours.
  const choices = useMemo(() => {
    if (!item || typed || clicky) return [];
    const label = answerOf(item);
    // Of what is said of a country, nothing that is true of it as well can be a wrong option: another of its languages, its other currency.
    let cands = usable.filter((o) => o.id !== item.id && (mode === 'fact' ? !facts!.holds(fact!, item.id, answerOf(o)) : answerOf(o) !== label));
    // A capital named after its own place ("Madrid") is ruled out at a glance, and three of those leave the
    // answer standing alone: the wrong options are capitals that have to be known.
    if (mode === 'capital') {
      const hard = cands.filter((o) => !answersItself(o, true));
      if (hard.length >= 3) cands = hard;
    }
    // On a physical map a sea is told apart from a river at a glance: the wrong options are of the same kind.
    if (item.cat) {
      const same = cands.filter((o) => o.cat === item.cat);
      if (same.length >= 3) cands = same;
    }
    if (mode === 'parent' || mode === 'fact') {
      // The options are groups, not pieces: one piece stands for each of the other groups, the nearest first.
      // And so with a currency or a language, which many countries share.
      const seen = new Set([label]);
      cands = nearest(item, cands, cands.length).filter((o) => !seen.has(answerOf(o)) && !!seen.add(answerOf(o)));
    } else {
      // What is already solved is labelled on the map and could be ruled out without knowing anything.
      // An exam labels nothing: every piece stays an option to the end.
      const open = exam ? cands : cands.filter((o) => !s.marks[o.id]);
      if (open.length >= 3) cands = open;
    }
    const rng = mulberry32(seed + s.n * 7919);
    return shuffle([item, ...sample(nearest(item, cands, 9), 3, rng)], rng);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.n]);

  /** The kinds of hint the question in hand admits besides the one of its game: a fact about the piece each. */
  const kinds = useMemo((): HintKind[] => {
    if (!item || unaided) return [];
    const ask: HintAsk = {
      wants: clicky ? 'place' : mode === 'capital' || mode === 'parent' || mode === 'fact' ? mode : 'name',
      by: clicky ? 'click' : typed ? 'type' : 'pick',
      shows: {
        // By ear the name is not written, but writing it is the hint that game always had.
        name: mode === 'pin' && pinBy === 'name',
        place: mode === 'identify' || mode === 'capital' || (mode === 'parent' && item.kind !== 'city') || (mode === 'outline' && showMap),
        capital: mode === 'pin' && pinBy === 'capital',
        flag: mode === 'flag' || (mode === 'pin' && pinBy === 'flag'),
      },
    };
    return hintKinds(item, deck, ask, places);
  }, [item, unaided, clicky, typed, mode, pinBy, showMap, deck, places]);

  // New question: clean the per-question state and, when a region lights up, bring it into view.
  useEffect(() => {
    setNote(null);
    setPicked(null);
    setShowMap(false);
    setNarrow(null);
    setHelp(NO_HELP);
    // Naming what the map shows needs a close look; for a capital, knowing where the country is will do.
    if (s.cur && mode === 'identify') map.current?.focus([s.cur]);
    // In a medley the last question may have left the map anywhere: each one starts from the whole of it.
    else if (medley) map.current?.reset();
    // Where the map went to show the last answer, it comes back: the next one may be at the other end.
    else if (clicky) map.current?.restore();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.n]);

  return {
    tallied, homework, owners, flash, setFlash, note, setNote, picked, setPicked, shake, setShake,
    showMap, setShowMap, narrow, setNarrow, help, setHelp, box, names, capitals, groups, parents,
    matcher, lettersShown, answerOf, maxTries, several, fem, one, theOne, left, choices, kinds,
  };
}