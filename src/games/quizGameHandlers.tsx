/**
 * What a question game does when it is answered: the handlers of the answers, the map and what it shows.
 */
import { useEffect, useLayoutEffect, useMemo } from 'react';
import { type Suggestion } from '../components/AnswerInput';
import { type Paint } from '../components/MapView';
import { datedName } from '../lib/dated';
import { silhouette } from '../lib/geo';
import { L, nm } from '../lib/i18n';
import { timesMixed } from '../lib/mix';
import { MODE_NAME } from '../lib/modes';
import { useStore } from '../lib/store';
import { shortNote } from '../lib/matcher';
import type { Belongs, Item, Res } from '../lib/types';
import { answered, nearest, originOf } from './common';
import { turnOf } from './quiz';
import type { useQuizDeal } from './quizGameDeal';
import type { useQuizAnswers } from './quizGameAnswers';
import { SKILL } from './quizGameConsts';

type QuizDeal = ReturnType<typeof useQuizDeal>;
type QuizAnswers = ReturnType<typeof useQuizAnswers>;

export function useQuizHandlers(prev: QuizDeal & QuizAnswers) {
  const {
    cfg, deck, places, game, voiced, opts, facts, fact, saidOf, seed, duo, exam, unaided, s, dispatch,
    item, mode, clicky, usable, typed, given, ended, clock, map, record, mixUp, spent, about, haunted,
    racing, trace, setTrace, ghosts, rival, setGhostEnd, ghostSettled, race, setPlays, owners, setFlash,
    setNote, setPicked, setShake, showMap, setShowMap, narrow, setNarrow, help, setHelp, box, groups,
    matcher, lettersShown, answerOf, maxTries, several, fem, choices,
  } = prev;

  // The game is over: it is kept as the ghost of its map if it is the best one so far, and the results tell of
  // it. Before they are painted, so that they come with it and not a moment later.
  useLayoutEffect(() => {
    if (!ended || !ghosts || ghostSettled.current || (racing && rival === undefined)) return;
    ghostSettled.current = true;
    // The clock is read and not taken as it is shown: it has stopped by now, and what is shown runs half a second late.
    setGhostEnd(ghosts.settle(race(), trace, clock.read(), rival ?? null, Date.now()));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ended, ghosts, rival]);

  const settled = (res: Res, it: Item) => {
    const skill = SKILL[mode];
    // Once each: a piece is asked one time in such a game.
    if (duo) setPlays((p) => (p.some(([id]) => id === it.id) ? p : [...p, [it.id, res]]));
    else if (s.round === 1 && skill) record(skill, it.id, res, originOf(it, cfg));
    if (s.round === 1 && haunted) {
      // Read now, and not when the list is put together.
      const at = clock.read();
      setTrace((t) => [...t, [at, res]]);
    }
    // An exam keeps what it knows to itself until it is handed in.
    if (exam) return;
    setFlash({ id: it.id, kind: res === 'bad' ? 'bad' : 'ok', n: Date.now() });
    if (!clicky || res === 'bad') map.current?.focus([it.id], { passing: clicky });
  };

  const right = () => {
    if (!item || s.phase !== 'ask') return;
    dispatch({ type: 'right' });
    setNote(null);
    settled(s.tries === 0 && s.hints === 0 ? 'ok' : 'warn', item);
  };

  const wrong = (message: string | null, blink?: string) => {
    if (!item || s.phase !== 'ask') return;
    const failed = s.tries + 1 >= maxTries;
    dispatch({ type: 'wrong', max: maxTries, reveal: clicky });
    setNote(failed ? null : message);
    // A field that shakes says "wrong": not in an exam.
    if (!exam) setShake((n) => n + 1);
    if (failed) settled('bad', item);
    else {
      // Wrong with tries left: its own short sound, apart from the one that settles the question.
      answered('try');
      if (blink) setFlash({ id: blink, kind: 'bad', n: Date.now() });
    }
  };

  /**
   * Another piece of the map was the answer: written down as a mix-up of the two, which the progress
   * shows and offers to practise. Returns what there is to say when it is not the first time.
   */
  const mixed = (given: string): string => {
    const skill = SKILL[mode];
    // Nor are the mix-ups of two players anybody's.
    if (duo || !item || !skill || given === item.id || !deck.byId.has(given)) return '';
    const before = timesMixed(useStore.getState().mix, skill, item.id, given);
    mixUp(skill, item.id, given);
    // Nothing is said in an exam, and the first time is just a miss.
    return exam || before < 1 ? '' : ` ${L(`Ya van ${before + 1} veces que confundes ${fem ? 'las' : 'los'} dos.`, `That makes ${before + 1} times you have mixed the two up.`)}`;
  };

  const giveUp = () => {
    if (!item || s.phase !== 'ask') return;
    dispatch({ type: 'giveup', reveal: clicky });
    setNote(null);
    settled('bad', item);
  };

  const next = () => dispatch(spent ? { type: 'finish' } : { type: 'next' });

  const onPick = (id: string) => {
    if (!item || !clicky) return;
    if (s.phase === 'reveal') {
      if (id === item.id) next();
      return;
    }
    if (s.phase !== 'ask') return;
    if (id === item.id) return right();
    const other = deck.byId.get(id);
    if (!other) return;
    if (exam) {
      mixed(id);
      // Any piece can be the answer, also one already given to another question: nothing says how that went.
      given.current[item.id] = other.name;
      return wrong(null);
    }
    if (s.marks[id] && !hidden.has(id)) {
      setNote(L(`${other.name} ya está ${fem ? 'resuelta' : 'resuelto'}.`, `${other.name} is already solved.`));
      return;
    }
    if (narrow && !narrow.has(id)) {
      setNote(L(`${other.name} está ${fem ? 'descartada' : 'descartado'}: busca entre ${fem ? 'las iluminadas' : 'los iluminados'}.`, `${other.name} is ruled out: look among the lit ones.`));
      return;
    }
    // Where a domain or a dialling code is what is shown, that of the piece clicked is said with its name.
    const its = fact && saidOf(other) ? ` (${saidOf(other)})` : '';
    wrong(`${L(`Eso es ${other.name}${its}.`, `That is ${other.name}${its}.`)}${mixed(id)}`, id);
  };

  const onSubmit = (text: string) => {
    if (!item || s.phase !== 'ask') return;
    if (mode === 'fact') {
      // Judged by what knows the currencies and the languages of the world, which says what there is to say of a miss.
      const v = facts!.check(fact!, item.id, text, deck.items.map((it) => it.id));
      if (v.right) return right();
      if (exam) given.current[item.id] = v.meant ?? text.trim();
      return wrong(exam ? null : (v.note ?? L('No es correcto.', 'That is not right.')));
    }
    // Letters of the answer in sight would spell its abbreviation out: the name has to be written.
    const v = matcher.check(text, mode === 'parent' ? item.belongs!.id : item.id, { whole: lettersShown > 0 });
    if (v.res === 'yes') return right();
    if (v.res === 'short' || v.res === 'vague') {
      // Not a wrong answer: an abbreviation that does not count here, and why.
      setShake((n) => n + 1);
      setNote(shortNote(v.res, text));
      return;
    }
    if (exam) {
      // What was written, by its proper name where it is the name of something else here.
      const meant = v.res !== 'other' ? undefined : mode === 'parent' ? groups.get(v.id)?.name : deck.byId.get(v.id) && answerOf(deck.byId.get(v.id)!);
      given.current[item.id] = meant || text.trim();
      if (v.res === 'other' && mode !== 'parent') mixed(v.id);
      return wrong(null);
    }
    if (v.res === 'other') {
      if (mode === 'parent') {
        const group = groups.get(v.id)?.name ?? text.trim();
        return wrong(L(`No es ${group}.`, `It is not ${group}.`));
      }
      const other = deck.byId.get(v.id)!;
      const again = mixed(v.id);
      if (mode === 'capital') wrong(`${L(`${other.capital![0]} es la capital de ${other.name}.`, `${other.capital![0]} is the capital of ${other.name}.`)}${again}`);
      else wrong(`${L(`No es ${other.name}.`, `It is not ${other.name}.`)}${again}`, mode === 'identify' ? v.id : undefined);
    } else wrong(L('No es correcto.', 'That is not right.'));
  };

  const onChoice = (id: string) => {
    if (!item || s.phase !== 'ask' || help.cut.includes(id)) return;
    if (id === item.id) right();
    else {
      const other = deck.byId.get(id);
      if (exam && other) given.current[item.id] = answerOf(other);
      if (other) mixed(id);
      setPicked(id);
      wrong(null);
    }
  };

  const hint = () => {
    if (!item || s.phase !== 'ask' || unaided) return;
    dispatch({ type: 'hint' });
    setHelp((h) => ({ ...h, main: h.main + 1 }));
    // By ear, the help is to read the name: the hint writes it.
    if (voiced) return;
    if (clicky) {
      // Narrow the search: the answer and a few of its nearest neighbours stay lit.
      const open = usable.filter((it) => !s.marks[it.id] || hidden.has(it.id));
      const keep = [item, ...nearest(item, open, Math.min(4, Math.max(1, Math.floor(open.length / 3))))].map((it) => it.id);
      setNarrow(new Set(keep));
      map.current?.focus(keep, { fill: 0.6, passing: true });
    } else if (mode === 'outline') setShowMap(true);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof Element && e.target.closest('button, input, a, select, textarea, summary')) return;
      if ((e.key === 'Enter' || e.key === ' ') && (s.phase === 'done' || s.phase === 'reveal')) {
        e.preventDefault();
        next();
      } else if (!typed && s.phase === 'ask' && /^[1-4]$/.test(e.key)) {
        const c = choices[Number(e.key) - 1];
        if (c && !help.cut.includes(c.id)) onChoice(c.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // The menu opens under the buttons, where a short panel (a phone) may not reach: it is brought into view, and
  // whoever opened it with the keyboard is taken to its first hint instead of past two more buttons.
  useEffect(() => {
    if (!help.open) return;
    const menu = box.current?.querySelector<HTMLElement>('.q-more');
    menu?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
    menu?.scrollIntoView({ block: 'nearest' });
  }, [help.open]);
  // Once a hint is given its button is gone, and what had the keyboard with it. It goes back to where the
  // answer is given: the field, the options (their number keys do not work from a button), or the menu of hints.
  useEffect(() => {
    const root = box.current;
    if (!help.used.length || !root) return;
    const to = typed ? root.querySelector<HTMLElement>('.answer-input') : clicky ? (root.querySelector<HTMLElement>('.q-more-btn') ?? root.querySelector<HTMLElement>('.q-said')) : root.querySelector<HTMLElement>('.choices');
    to?.focus({ preventScroll: true });
    root.querySelector('.q-said')?.scrollIntoView({ block: 'nearest' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [help.used.length]);

  /** Items still to be asked must not give themselves away with a colour, a label or a tooltip. */
  const hidden = useMemo(() => {
    // Once the game is over nothing is left to ask: the map shows how every piece went.
    if (ended) return new Set<string>();
    const set = new Set<string>(s.round === 2 || s.endless ? s.queue : []);
    if (s.cur && s.phase === 'ask') set.add(s.cur);
    return set;
  }, [s.queue, s.cur, s.phase, s.round, s.endless, ended]);

  const paint = useMemo(() => {
    const p: Record<string, Paint> = {};
    // The map of an exam stays as blank as the sheet it is: how each answer went is seen at the end.
    if (!exam || ended) for (const [id, res] of Object.entries(s.marks)) if (!hidden.has(id)) p[id] = !owners ? res : res === 'bad' ? 'px' : owners.get(id) === 1 ? 'pb' : 'pa';
    if (item && !ended) {
      // A city lit up on a map of several countries would show which one it is in, and that is the question.
      const shown = mode === 'identify' || mode === 'capital' || mode === 'fact' || (mode === 'parent' && item.kind !== 'city') || (mode === 'outline' && showMap);
      if (s.phase === 'reveal' || (s.phase === 'ask' && shown)) p[item.id] = 'target';
      if (narrow && s.phase === 'ask') for (const it of deck.items) if (!narrow.has(it.id) && !p[it.id]) p[it.id] = 'dim';
    }
    return p;
  }, [s.marks, s.phase, hidden, item, ended, mode, showMap, narrow, deck, exam, owners]);

  const labels = useMemo(() => {
    if (ended) return 'all' as const;
    if (!opts.labels || exam) return undefined;
    return new Set(Object.keys(s.marks).filter((id) => !hidden.has(id)));
  }, [ended, opts.labels, s.marks, hidden, exam]);

  const pinned = useMemo(() => (item && !ended && s.phase !== 'ask' ? new Set([item.id]) : undefined), [item, ended, s.phase]);

  /** Turned outlines: how far this one is, the same every time it is asked in this game. */
  const turned = opts.turned && mode === 'outline' && item ? turnOf(seed, item.id) : 0;
  const outlinePath = useMemo(() => (mode === 'outline' && item ? silhouette(item.geo, 400, 0.08, turned) : ''), [mode, item, turned]);
  /** The jigsaw piece, drawn smaller the smaller it is next to the biggest one: size is a clue too. */
  const piece = useMemo(() => {
    if (mode !== 'puzzle' || !item) return null;
    const biggest = usable.reduce((m, it) => Math.max(m, it.area), 0) || 1;
    // The scale is compressed, or the small pieces of a map with one giant would be specks.
    return { d: silhouette(item.geo, 240, 0.04), k: Math.max(0.45, Math.min(1, (item.area / biggest) ** 0.3 * 1.1)) };
  }, [mode, item, usable]);

  const suggest = useMemo(() => {
    if (!typed || !opts.suggest) return undefined;
    if (mode === 'fact') return (text: string): Suggestion[] => facts!.suggest(fact!, text).map((label) => ({ id: label, label }));
    if (mode === 'parent') {
      return (text: string): Suggestion[] =>
        matcher
          .suggest(text, 6)
          .map((id) => groups.get(id))
          .filter((g): g is Belongs => !!g)
          .map((g) => ({ id: g.id, label: g.name }));
    }
    return (text: string): Suggestion[] =>
      matcher
        .suggest(text, 6)
        .map((id) => deck.byId.get(id))
        .filter((it): it is Item => !!it)
        .map((it) => ({ id: it.id, label: answerOf(it), sub: mode === 'capital' ? undefined : several ? nm(it.country.n) : undefined }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typed, opts.suggest, matcher, deck, mode, several, groups]);

  // ------------------------------------------------------------------ render

  // Handy when debugging from the browser console; removed from production builds.
  if (import.meta.env.DEV) (window as unknown as { __ask?: string }).__ask = ended ? undefined : item?.id;

  const title = MODE_NAME[game];
  /** Under the name of the game, its map; or the challenge with a date that it is. */
  const subtitle = datedName(cfg, deck, places) ?? `${deck.title}${about}`;
  return { giveUp, next, onPick, onSubmit, onChoice, hint, hidden, paint, labels, pinned, outlinePath, piece, suggest, title, subtitle };
}
