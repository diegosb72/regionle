/** The deal of a question game: the rules it plays by, which questions it asks and how they are dealt. */
import { useMemo } from 'react';
import { canSpeak } from '../components/Speak';
import { seedOf } from '../lib/challenge';
import { type Who } from '../lib/duo';
import { evenOf, factOf, formatOfGame } from '../lib/rules';
import { rulesOfGame } from '../lib/ruleset';
import { type Format } from '../lib/store';
import type { Places } from '../lib/sets';
import { mulberry32 } from '../lib/text';
import type { Item } from '../lib/types';
import { type GameProps } from './common';
import { answersItself, askOf, asksFor, belongsItself, capitalsNeedTyping, initQuiz } from './quiz';
import { type QuizMode, type QuizId } from './quizGameConsts';
export function useQuizDeal(props: GameProps & { places?: Places }) {
  const { cfg, deck, places } = props;

  const game = cfg.mode as QuizId;
  /** A medley: every piece is asked about in a way of its own, drawn by lot. */
  const medley = game === 'mix';
  /** By ear: the name is said aloud, not written. */
  const byEar = game === 'listen';
  /** …where there is a voice to say it: without one the name is read, as in "pin it". */
  const voiced = byEar && canSpeak();
  /** The one way a game asks, when it has one. */
  const fixed: QuizMode | null = medley ? null : byEar ? 'pin' : game;
  const { opts } = cfg;
  const pinBy = game === 'pin' && deck.scope === 'countries' ? opts.pinBy : 'name';
  /** What is said of the countries besides their figures (lib/facts.ts): it comes with the map of a game about it. */
  const facts = deck.facts;
  /** The one the game is about, where it is about one: the one it asks for, or the one "pin it" shows for the country to be found. */
  const fact = facts ? factOf(cfg.section, cfg.mode, opts) : null;
  /** …as the answer it is: "euro", "español", ".es", "+34". Nothing where the country has none. */
  const saidOf = (it: Item) => (fact ? facts!.said(fact, it.id) : '');
  const seed = useMemo(() => seedOf(cfg), [cfg]);
  // Reviews, challenges and the repeat of what was missed are always a plain set of questions.
  const format: Format = formatOfGame(cfg);
  /**
   * Two players who share the device (lib/duo.ts): a question each, by turns. Nothing of such a game is
   * written down: neither the answers, which are not one person's, nor the game among those played.
   */
  const duo = format === 'duo';
  /** Which of the two opens this game. */
  const first: Who = duo && cfg.duo?.first === 1 ? 1 : 0;
  /** Against the clock or with lives: the game lasts what the clock or the lives say. */
  const paced = format === 'timed' || format === 'lives';
  /** An exam: nothing is said about an answer until it is handed in. */
  const exam = format === 'exam';
  /** One go at each question, and no hints. */
  const strict = paced || exam;
  /**
   * The rules the game is played by (lib/ruleset.ts): the tries of a question, whether hints can be asked
   * for, how long the clock runs and how many lives there are.
   */
  const rules = useMemo(() => rulesOfGame(cfg), [cfg]);
  /** Against the clock: how long the game lasts. */
  const limit = rules.clock * 1000;
  /** No hint can be asked for: the format gives none, or the player has done without them. */
  const unaided = strict || !rules.hints;

  /** Items that can be offered as wrong options when asking in a given way. */
  const usableFor = useMemo(() => {
    const cache = new Map<QuizMode, Item[]>();
    return (m: QuizMode): Item[] => {
      let list = cache.get(m);
      if (!list) {
        const needsCapital = m === 'capital' || (m === 'pin' && pinBy === 'capital');
        const needsFlag = m === 'flag' || (m === 'pin' && pinBy === 'flag');
        list = deck.items.filter((it) => (!needsCapital || it.capital?.length) && (!needsFlag || it.country.fl) && (m !== 'puzzle' || it.shape === 'area') && (m !== 'parent' || it.belongs) && (!fact || saidOf(it)));
        cache.set(m, list);
      }
      return list;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deck, pinBy, fact]);
  /** Whether the map gives every question about something said of its countries four answers to choose from. */
  const factPicks = useMemo(
    () => game !== 'fact' || !fact || facts!.choosable(fact, usableFor('fact').map((it) => it.id), cfg.only),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [usableFor, game, fact, cfg.only],
  );
  /** How a question asked in a given way is answered, and among what. */
  const waysOf = (m: QuizMode) => {
    /** Answered by clicking on the map. */
    const clicky = m === 'pin' || m === 'puzzle';
    const usable = usableFor(m);
    /**
     * Four options are no good where the wrong ones would be capitals named after their own region: there
     * the answer is typed, whatever the settings say.
     */
    // Nor where the map does not give four different answers to something said of its countries: three that
    // are wrong of each one asked.
    const mustType = opts.answer !== 'type' && (m === 'capital' ? !cfg.challenge?.legacy && capitalsNeedTyping(usable) : m === 'fact' && !factPicks);
    return { clicky, usable, mustType, typed: !clicky && (opts.answer === 'type' || mustType) };
  };

  /**
   * The way a medley asks about each of its pieces, by the lot of a seed. The misses of a medley are played
   * again with the lot of the game they come from: each is asked the way it was missed.
   */
  const lotOf = (k: number) => {
    // Where the map has too few capitals for four options to be fair, the medley leaves them out.
    const rules = { capitals: opts.answer === 'type' || !capitalsNeedTyping(deck.items), loose: opts.answer !== 'type' };
    return new Map(deck.items.map((it) => [it.id, askOf(cfg.lot ?? k, it.id, asksFor(it, deck.scope, rules))] as const));
  };
  /** The way each piece of a medley is asked about. */
  const asks = useMemo(
    () => (medley ? lotOf(seed) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [medley, deck, seed, cfg.lot, opts.answer],
  );

  /** Items that can be asked: a place named after its capital would answer itself. */
  const askable = useMemo(() => {
    // In a medley every piece is asked in a way that suits it.
    if (!fixed) return deck.items;
    const { usable, typed } = waysOf(fixed);
    // What the name of a country gives away is not asked of it, and neither is the country to be found by what it shares with another.
    if (fact) {
      const can = new Set(facts!.asked(fact, usable.map((it) => it.id), fixed === 'pin'));
      return usable.filter((it) => can.has(it.id));
    }
    const needsCapital = fixed === 'capital' || pinBy === 'capital';
    // A piece named after what it belongs to would answer itself as well.
    if (fixed === 'parent') return usable.filter((it) => !belongsItself(it, !typed));
    // A link from before this rule is played with the questions its sender had.
    if (!needsCapital || cfg.challenge?.legacy) return usable;
    // A review brings back what is due, and nothing may be left waiting for ever: the likeness that would
    // give an answer away among four options is let through, and only what answers itself is dropped.
    if (cfg.review) return fixed === 'capital' ? usable.filter((it) => !answersItself(it, false)) : usable;
    return usable.filter((it) => !answersItself(it, !typed));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usableFor, fixed, pinBy, fact, deck, opts.answer, cfg.review, cfg.challenge]);
  /** Capitals that were due for review and are no longer asked: taken off the tallies, or they would be due for ever. */
  const retired = useMemo(
    () => (fixed === 'capital' && cfg.review && cfg.only ? usableFor('capital').filter((it) => cfg.only!.includes(it.id) && answersItself(it, false)).map((it) => it.id) : []),
    [usableFor, fixed, cfg.review, cfg.only],
  );
  const pool = useMemo(() => (cfg.only ? askable.filter((it) => cfg.only!.includes(it.id)) : askable), [askable, cfg.only]);

  /** The game a seed deals on this map: its own, and the one any other seed would have dealt. */
  const deal = (k: number) =>
    initQuiz(
      // Sorted first: the same seed must give the same questions whatever order the map was built in.
      pool.map((it) => it.id).sort(),
      // A game of two is dealt in pairs of questions, so that both have as many turns.
      duo ? evenOf(cfg.only || typeof opts.length !== 'number' ? pool.length : Math.min(opts.length, pool.length)) : paced ? 'endless' : cfg.only ? 'all' : opts.length,
      // Against the clock there is no time to be shown where each miss was. In a medley, each miss says
      // whether it has a place on the map to show.
      (medley || waysOf(fixed!).clicky) && format !== 'timed',
      mulberry32(k),
      exam,
      // Nor is a miss asked again: a question is one turn.
      duo,
    );

  return {
    cfg, deck, places, game, medley, byEar, voiced, fixed, opts, pinBy, facts, fact, saidOf, seed,
    format, duo, first, paced, exam, strict, rules, limit, unaided, usableFor, factPicks, waysOf,
    lotOf, asks, askable, retired, pool, deal,
  };
}