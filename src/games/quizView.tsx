/**
 * What each question of the game is worked out from the state of the game: how it is asked, what answers it, the hints it can take, and how a flag is shown.
 */
import { type CSSProperties } from 'react';
import { Flag } from '../components/ui';
import { whoOf, type Who } from '../lib/duo';
import { halve, hintLabel, hintOf, isDigits, type HintKind } from '../lib/hints';
import { L } from '../lib/i18n';
import { type FlagLook } from '../lib/store';
import { cx, mulberry32 } from '../lib/text';
import { FLAG_BLUR } from './quiz';
import type { GameProps } from './common';
import type { Places } from '../lib/sets';
import type { useQuizGame } from './quizGameState';

export function deriveQuiz(v: QuizBase) {
  const {
    item, answerOf, mode, facts, fact, s, first, clicky, typed, unaided, kinds, help,
    lettersShown, choices, dispatch, deck, places, seed, setHelp, box, opts, voiced,
  } = v;
  const answer = item ? answerOf(item) : '';
  /** …and as it is told once the question is settled: a country with two currencies or three languages has them all said. */
  const told = mode === 'fact' && item ? facts!.all(fact!, item.id) : answer;
  const asking = s.phase === 'ask';
  /** In a game of two, whose the question on screen is: it stays theirs until the next one comes. */
  const whose: Who = whoOf(Math.max(0, asking ? s.asked : s.asked - 1), first);
  /** The hint its game always had: a letter, the search narrowed, the map or the name. */
  const ownHint = (clicky || typed || mode === 'outline') && !unaided;
  /** The others that are still to be had: not the one that counts letters once some are in sight. */
  const offer = kinds.filter((k) => !help.used.includes(k) && !(k === 'count' && lettersShown > 0) && !(k === 'half' && choices.length < 4));
  /** What a hint is called in the menu: a dialling code has digits to count, not letters. */
  const labelOf = (k: HintKind) => (k === 'count' && isDigits(answer) ? L('Cuántas cifras', 'How many digits') : hintLabel(k));
  /** A question with one other hint and no more has no menu to choose from: its button says which it is, and gives it. */
  const sole = kinds.length === 1 ? kinds[0] : null;
  /** One more hint, of the kind chosen: like any other, it makes the answer one given with help. */
  const more = (kind: HintKind) => {
    if (!item || !asking || unaided || !offer.includes(kind)) return;
    dispatch({ type: 'hint' });
    const said = kind === 'half' ? null : hintOf(kind, item, deck, answer, places);
    // Two of the three wrong options go, by the lot of this question: the same two to whoever plays the same game.
    const cut = kind === 'half' ? halve(choices.map((c) => c.id), item.id, mulberry32(seed + s.n * 104729)) : [];
    setHelp((h) => ({ ...h, open: false, used: [...h.used, kind], said: said ? [...h.said, said] : h.said, cut: [...h.cut, ...cut] }));
  };
  /** Escape shuts the menu and leaves the keyboard on the button that opened it. */
  const shut = (e: { key: string; stopPropagation: () => void }) => {
    if (e.key !== 'Escape' || !help.open) return;
    e.stopPropagation();
    setHelp((h) => ({ ...h, open: false }));
    box.current?.querySelector<HTMLElement>('.q-more-btn')?.focus();
  };
  /** A flag is asked about as the player chose: once answered it is seen as it is. */
  const look: FlagLook = asking ? (opts.flagLook ?? 'plain') : 'plain';
  const flagOf = (code: string | undefined) => (
    <span
      className={cx('q-flagbox', look !== 'plain' && `look-${look}`)}
      // Out of focus, it comes a little clearer with each try.
      style={look === 'blur' ? ({ '--flag-blur': `${FLAG_BLUR[Math.min(s.tries, FLAG_BLUR.length - 1)]}px` } as CSSProperties) : undefined}
    >
      <Flag code={code} size="xl" className="q-flag" />
    </span>
  );
  /** By ear the name is not read until the question is settled, unless the hint wrote it. */
  const unread = voiced && asking && help.main === 0;
  return { answer, told, asking, whose, ownHint, offer, labelOf, sole, more, shut, look, flagOf, unread };
}

/** What the game hands its views: the hook's state and the props of the game. */
export type QuizBase = ReturnType<typeof useQuizGame> & GameProps & { places?: Places };
/** Everything a view of the game reads: the base, and what is worked out from it. */
export type QuizView = QuizBase & ReturnType<typeof deriveQuiz>;
