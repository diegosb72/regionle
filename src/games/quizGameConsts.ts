/** The fixed parts of the question games: the ways a question is asked, what each teaches, and the empty states of a game. */
import type { Skill } from '../lib/store';

/** The ways a question is asked. */
export type QuizMode = 'pin' | 'puzzle' | 'identify' | 'outline' | 'capital' | 'flag' | 'fact' | 'parent';
/** What the menus call the game: one of those ways, the medley of them, or "pin it" by ear. */
export type QuizId = QuizMode | 'mix' | 'listen';

/** What each game teaches, for the review. What a piece belongs to is not reviewed: it is played and that is all. */
export const SKILL: Partial<Record<QuizMode, Skill>> = { pin: 'loc', puzzle: 'loc', identify: 'name', outline: 'name', capital: 'cap', flag: 'flag' };

/** A question nobody has asked for help with. */
export const NO_HELP = { main: 0, used: [], said: [], cut: [], open: false };
/** What makes a game a challenge with a date, taken away: what is left is a game like any other. */
export const UNDATED = { challenge: undefined, weekly: undefined, zone: undefined, occasion: undefined };
/** …and what makes it a game against its ghost (lib/ghost.ts). */
export const NO_GHOST = { ghost: undefined };
