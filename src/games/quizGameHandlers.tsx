/**
 * What a question game does when it is answered: the right and the wrong answers, the moves of the game and the hints.
 */
import type { useQuizDeal } from './quizGameDeal';
import type { useQuizDealState } from './quizGameDealState';
import type { useQuizAnswers } from './quizGameAnswers';
import type { useQuizAnswerEffects } from './quizGameAnswerEffects';
import { useLayoutEffect } from 'react';
import { L } from '../lib/i18n';
import { timesMixed } from '../lib/mix';
import { useStore } from '../lib/store';
import { shortNote } from '../lib/matcher';
import type { Item, Res } from '../lib/types';
import { answered, nearest, originOf } from './common';
import { SKILL } from './quizGameConsts';
type Prev = ReturnType<typeof useQuizDeal> & ReturnType<typeof useQuizDealState> & ReturnType<typeof useQuizAnswers> & ReturnType<typeof useQuizAnswerEffects>;
export function useQuizHandlers(prev: Prev) {
  const {
    cfg, deck, voiced, facts, fact, saidOf, duo, exam, unaided, s, dispatch, item, mode, clicky,
    usable, given, ended, clock, map, record, mixUp, spent, haunted, racing, trace, setTrace,
    ghosts, rival, setGhostEnd, ghostSettled, race, setPlays, hidden, setFlash, setNote, setPicked,
    setShake, setShowMap, narrow, setNarrow, help, setHelp, groups, matcher, lettersShown, answerOf,
    maxTries, fem,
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

  return {
    settled, right, wrong, mixed, giveUp, next, onPick, onSubmit, onChoice, hint,
  };
}