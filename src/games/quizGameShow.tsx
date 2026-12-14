/**
 * What a question game shows of the question in hand: the paint and the labels of the map, the outline, the piece and the title.
 */
import type { useQuizDeal } from './quizGameDeal';
import type { useQuizDealState } from './quizGameDealState';
import type { useQuizAnswers } from './quizGameAnswers';
import type { useQuizAnswerEffects } from './quizGameAnswerEffects';
import type { useQuizHandlers } from './quizGameHandlers';
import { useEffect, useMemo } from 'react';
import { type Suggestion } from '../components/AnswerInput';
import { type Paint } from '../components/MapView';
import { datedName } from '../lib/dated';
import { silhouette } from '../lib/geo';
import { nm } from '../lib/i18n';
import { MODE_NAME } from '../lib/modes';
import type { Belongs, Item } from '../lib/types';
import { turnOf } from './quiz';
type Prev = ReturnType<typeof useQuizDeal> & ReturnType<typeof useQuizDealState> & ReturnType<typeof useQuizAnswers> & ReturnType<typeof useQuizAnswerEffects> & ReturnType<typeof useQuizHandlers>;
export function useQuizShow(prev: Prev) {
  const {
    cfg, deck, places, game, opts, facts, fact, seed, exam, s, item, mode, clicky, usable, typed,
    ended, about, hidden, owners, showMap, narrow, help, box, groups, matcher, answerOf,
    several, choices, next, onChoice,
} = prev;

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

  return {
    paint, labels, pinned, turned, outlinePath, piece, suggest, title, subtitle,
  };
}