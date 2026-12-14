/** The state of a question game as it is played: the question in hand, the clock, the ghosts and the duo. */
import type { useQuizDeal } from './quizGameDeal';
import { useMemo, useReducer, useRef, useState } from 'react';
import { type MapHandle } from '../components/MapView';
import { type Kept } from '../lib/dated';
import { namesKept, namesShown } from '../lib/duo';
import { useDuoCode } from '../lib/duoLazy';
import type { Ghost } from '../lib/ghost';
import { anyGhost, ghostable, useGhostCode } from '../lib/ghostLazy';
import { factName } from '../lib/modes';
import { useStore } from '../lib/store';
import type { Item, Res } from '../lib/types';
import { useClock } from './common';
import type { GhostEnd } from './Ghost';
import { quizReducer } from './quiz';
import { type QuizMode } from './quizGameConsts';
type Prev = ReturnType<typeof useQuizDeal>;
export function useQuizDealState(prev: Prev) {
  const {
    cfg, deck, game, medley, fixed, fact, seed, format, duo, rules, limit, waysOf, lotOf,
    asks, deal,
} = prev;

  const [s, dispatch] = useReducer(quizReducer, null, () => deal(seed));
  const item = s.cur ? (deck.byId.get(s.cur) ?? null) : null;
  /** The way the question in hand is asked. */
  const modeOf = (it: Item | null): QuizMode => fixed ?? (it && asks?.get(it.id)) ?? 'pin';
  const mode = modeOf(item);
  const { clicky, usable, mustType, typed } = waysOf(mode);
  /** What was answered to each question of an exam that went wrong, to be read in the marking. */
  const given = useRef<Record<string, string>>({});
  const ended = s.phase === 'end';
  const clock = useClock(!ended);
  const { ms } = clock;
  const map = useRef<MapHandle>(null);
  const record = useStore((st) => st.record);
  const mixUp = useStore((st) => st.mixUp);
  const forget = useStore((st) => st.forget);
  const addSession = useStore((st) => st.addSession);
  const setBest = useStore((st) => st.setBest);
  const timeLeft = Math.max(0, limit - ms);
  const lives = Math.max(0, rules.lives - s.bad);
  /** Out of lives: the answer in hand is the last one. */
  const spent = format === 'lives' && lives === 0;
  /** The name the marks of a map are kept under: that of the game, and what it asks where it is about one thing said of the countries. */
  const gameKey = game === 'fact' ? `fact-${fact}` : game;
  /** …and what is said of it beside the name of its map, on the screen and in the list of the games played: "Europa · moneda". */
  const about = game === 'fact' && fact ? ` · ${factName(fact).toLowerCase()}` : '';
  /** Best mark of this map in the paced formats: 'new' when just beaten, the old one otherwise. */
  const [mark, setMark] = useState<'new' | number | null>(null);
  /** A challenge with a date (lib/dated.ts): how its result has gone on record, once the game is over. */
  const [kept, setKept] = useState<Kept | null>(null);

  /** Shown in a box of another page (screens/Embed.tsx), where a game is one go and nothing is set beside it. */
  const boxed = useStore((st) => st.hosted != null);
  /** A game that leaves a ghost when it is the best of its map, and can be played against the one there is (lib/ghost.ts). */
  const haunted = useMemo(() => ghostable(cfg), [cfg]) && s.total > 0 && !boxed;
  /** Played against its ghost: its same questions, with that game moving alongside. */
  const racing = haunted && !!cfg.ghost;
  /** When each question was settled, by the clock of the game, and how: what a ghost is made of. */
  const [trace, setTrace] = useState<[number, Res][]>([]);
  const [someGhost] = useState(anyGhost);
  /**
   * What knows about ghosts, fetched when there is one to show or to keep: from the start in a game against
   * one; otherwise once half the questions are answered, so that it is here when the game ends, or at the
   * end of a game left before that if there may be a ghost to offer.
   */
  const ghosts = useGhostCode(haunted && (racing || s.asked * 2 >= s.total || (ended && s.asked > 0 && someGhost)));
  /** The ghost the game is played against: unknown until that code is here, and null if there is none after all. */
  const [rival, setRival] = useState<Ghost | null | undefined>(undefined);
  /** What there is to say about the ghost once the game is over. */
  const [ghostEnd, setGhostEnd] = useState<GhostEnd | null>(null);
  const ghostSettled = useRef(false);
  /**
   * The questions a seed deals here, each as a word and in order: what tells whether a game kept from before
   * answered these same ones. In a medley the way a piece is asked is part of the question.
   */
  const dealt = (k: number): string[] => {
    const first = deal(k);
    const ids = first.cur ? [first.cur, ...first.queue] : [];
    const lot = medley ? lotOf(k) : null;
    return lot ? ids.map((id) => `${id}:${lot.get(id)}`) : ids;
  };
  const race = () => {
    const countries = new Map(deck.countries.map((c) => [c.id, c] as const));
    return { cfg, country: (id: string) => countries.get(id), seed, dealt };
  };

  /** A game of two: how each answer went, in the order they were asked. Whose each one was follows from that. */
  const [plays, setPlays] = useState<[string, Res][]>([]);
  /** What the two are called: read once, since names are given where the game is set up. */
  const [players] = useState(() => namesShown(namesKept()));
  /** What draws a game of two (games/Duo.tsx), fetched as it starts. */
  const duoUi = useDuoCode(duo);
  /** That code is taking long, or is not coming: the game says the same in plain words meanwhile. */
  const [duoLate, setDuoLate] = useState(false);

  /** Items still to be asked must not give themselves away with a colour, a label or a tooltip. */
  const hidden = useMemo(() => {
    // Once the game is over nothing is left to ask: the map shows how every piece went.
    if (ended) return new Set<string>();
    const set = new Set<string>(s.round === 2 || s.endless ? s.queue : []);
    if (s.cur && s.phase === 'ask') set.add(s.cur);
    return set;
  }, [s.queue, s.cur, s.phase, s.round, s.endless, ended]);

  return {
    s, dispatch, item, modeOf, mode, clicky, usable, mustType, typed, given, ended, clock, ms, map,
    record, mixUp, forget, addSession, setBest, timeLeft, lives, spent, gameKey, about, mark,
    setMark, kept, setKept, boxed, haunted, racing, trace, setTrace, someGhost, ghosts, rival,
    setRival, ghostEnd, setGhostEnd, ghostSettled, dealt, race, plays, setPlays, players, duoUi,
    duoLate, setDuoLate, hidden,
  };
}