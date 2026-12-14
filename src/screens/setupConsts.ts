/**
 * Constants and types of the setup screen: the countdowns, the modes of each kind, and the input of the setup hooks.
 */

import { type World } from '../lib/data';
import { loadCities } from '../lib/extra';
import { L } from '../lib/i18n';
import { type MapLink } from '../lib/maplink';
import type { Mode, Section } from '../lib/types';

export const COUNTDOWNS = [0, 120, 300, 600, 900];
export const levelName = (n: number): string => [L('Fácil', 'Easy'), L('Medio', 'Medium'), L('Difícil', 'Hard')][n - 1];
export const ANSWER_MODES: Mode[] = ['learn', 'identify', 'outline', 'capital', 'flag', 'fact', 'parent', 'mix', 'border'];
/** Games that are one round of everything: they cannot go on for ever. */
export const FINITE_MODES: Mode[] = ['neighbours', 'blind', 'hotcold', 'bearing', 'coords', 'group', 'whoami', 'border', 'cards', 'hangman', 'wordsearch', 'crossword'];
/** Games where names are typed and a list of suggestions can help. */
export const SUGGEST_MODES: Mode[] = ['travel', 'neighbours', 'chain', 'whoami', 'regionle', 'which', 'topten', 'alphabet'];
/** Games that stop on a missed answer long enough to read about it. */
export const WIKI_MODES: Mode[] = ['explore', 'pin', 'identify', 'outline', 'regionle', 'puzzle', 'neighbours', 'capital', 'flag', 'fact', 'whoami', 'blind', 'hotcold', 'bearing', 'mix', 'listen', 'alphabet', 'hangman'];
export type Cities = Awaited<ReturnType<typeof loadCities>>;
export type Capitals = Record<string, Record<string, Record<string, string[]>>>;
export type SetupInput = { section: Section; world: World; link?: MapLink };
