/**
 * The effects that follow the answers of a question game: the voice, the timers after a right or a wrong answer, the record kept.
 */
import type { useQuizDeal } from './quizGameDeal';
import type { useQuizDealState } from './quizGameDealState';
import type { useQuizAnswers } from './quizGameAnswers';
import { useEffect, useLayoutEffect } from 'react';
import { hush, speak } from '../components/Speak';
import { keepDated } from '../lib/dated';
import { L } from '../lib/i18n';
import { clockPaused, usePaused } from '../lib/pause';
import { recordName } from '../lib/ruleset';
import { isDated, useStore } from '../lib/store';
import { gradeOf, scoreOf } from './quiz';
type Prev = ReturnType<typeof useQuizDeal> & ReturnType<typeof useQuizDealState> & ReturnType<typeof useQuizAnswers>;
export function useQuizAnswerEffects(prev: Prev) {
  const {
    cfg, deck, voiced, format, duo, paced, exam, rules, limit, retired, pool, s, dispatch, item,
    mode, ended, ms, forget, addSession, setBest, spent, gameKey, about, setMark, setKept, racing,
    ghosts, rival, setRival, race, setNote,
} = prev;

  // By ear: the name is said when the question comes up, and again whenever the loudspeaker is pressed.
  // Not over the rules of the game while they are read: it is said when they are put away.
  const waiting = usePaused();
  useEffect(() => {
    if (!voiced || !item || s.phase !== 'ask') return;
    if (clockPaused()) hush();
    else speak(item.name);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.n, waiting]);
  useEffect(() => (voiced ? hush : undefined), [voiced]);

  // A first-time right answer moves on by itself; against the clock, so does a miss, after a look at the answer.
  // Not while the clock is stopped: with a note half written, or the rules open, the moment starts over
  // when they are put away.
  useEffect(() => {
    if (s.phase !== 'done' || spent || waiting) return;
    if (s.last !== 'ok' && format !== 'timed') return;
    const t = setTimeout(() => dispatch({ type: 'next' }), s.last !== 'ok' ? 1400 : format === 'timed' ? 420 : mode === 'pin' ? 650 : 1100);
    return () => clearTimeout(t);
  }, [s.phase, s.last, s.n, mode, format, spent, waiting]);

  // An exam says nothing about an answer but that it has been taken: the question changes at once, and
  // without a word it could pass unnoticed.
  useEffect(() => {
    if (!exam || s.n === 0 || ended) return;
    setNote(L('Respuesta anotada.', 'Answer noted.'));
    const t = setTimeout(() => setNote(null), 1600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.n]);

  useEffect(() => {
    if (retired.length) forget('cap', retired);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Time is up.
  useEffect(() => {
    if (format === 'timed' && !ended && ms >= limit) dispatch({ type: 'finish' });
  }, [format, ended, ms, limit]);

  useEffect(() => {
    // A game of two is not one of the games of whoever keeps their progress here.
    if (!ended || !s.asked || duo) return;
    const what = `${deck.title}${about}${cfg.list ? ` · ${cfg.list}` : ''}`;
    addSession({
      t: Date.now(),
      section: cfg.section,
      mode: cfg.mode,
      label: what,
      total: s.asked,
      ok: s.ok,
      warn: s.warn,
      bad: s.bad,
      ms,
      ...(format !== 'normal' ? { note: format } : {}),
    });
    if (paced && !cfg.list) {
      // Each length of the clock and each number of lives has a record of its own.
      const key = `${recordName(format as 'timed' | 'lives', rules)}:${gameKey}:${deck.key}`;
      const prev = useStore.getState().best[key];
      const hits = s.ok + s.warn;
      // A game without a single right answer sets no record.
      setMark(hits > 0 && setBest(key, hits) ? 'new' : (prev ?? null));
    }
    // A challenge with a date counts the first time it is answered to the end.
    if (isDated(cfg)) setKept(keepDated(cfg, s.asked >= s.total, { s: scoreOf(s.ok, s.warn, s.asked), ok: s.ok, n: s.asked, ms }));
    // The best mark of a map is that of an exam on all of it, answered to the end.
    if (exam && !cfg.list && s.total === pool.length && s.asked === s.total) {
      const key = `exam:${gameKey}:${deck.key}`;
      const prev = useStore.getState().best[key];
      const tenths = Math.round(gradeOf(s.ok, s.total) * 10);
      setMark(tenths > 0 && setBest(key, tenths) ? 'new' : (prev ?? null));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ended]);

  // The ghost to play against is looked for once, as soon as the code that knows about ghosts is here: the
  // game may well take its place in the end, and it is still the one it was played against. Before the game
  // is painted: when that code is here from the start, so are the two lanes.
  useLayoutEffect(() => {
    if (racing && ghosts && rival === undefined) setRival(ghosts.rivalOf(race()));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ghosts]);

  return {
    waiting,
  };
}