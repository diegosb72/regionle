/** Shared helpers of the progress page: the skills, the grades of a piece, and the day of a game. */
import { type Paint } from '../components/MapView';
import { L, getLang } from '../lib/i18n';
import { MODE_NAME } from '../lib/modes';
import { gradeOf, type Grade } from '../lib/review';
import { type Skill, type Stat } from '../lib/store';
import type { Country } from '../lib/types';

export const SKILL_IDS: Skill[] = ['loc', 'name', 'cap', 'flag', 'nb'];
export const skillName = (id: Skill): string =>
  id === 'loc' ? L('Situar en el mapa', 'Placing on the map') : id === 'name' ? L('Nombrar', 'Naming') : id === 'cap' ? L('Capitales', 'Capitals') : id === 'flag' ? L('Banderas', 'Flags') : L('Vecinos', 'Neighbours');
export const skillHint = (id: Skill): string =>
  id === 'loc'
    ? `${MODE_NAME.pin}, ${MODE_NAME.listen}, ${MODE_NAME.puzzle}`
    : id === 'name'
      ? `${MODE_NAME.identify}, ${MODE_NAME.outline}, ${MODE_NAME.nameall}`
      : id === 'cap'
        ? MODE_NAME.capital
        : id === 'flag'
          ? MODE_NAME.flag
          : MODE_NAME.neighbours;

export interface Row {
  country: Country;
  regions: { seen: number; learnt: number; weak: number };
  whole: { seen: number; learnt: number };
  last: number;
}

export function when(t: number): string {
  const locale = getLang() === 'en' ? 'en-GB' : 'es-ES';
  const d = new Date(t);
  const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5);
  const hour = d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
  if (days === 0) return `${L('Hoy', 'Today')}, ${hour}`;
  if (days === 1) return `${L('Ayer', 'Yesterday')}, ${hour}`;
  return d.toLocaleDateString(locale, { day: 'numeric', month: 'short' });
}

export const GRADES: Grade[] = ['known', 'learning', 'due', 'new'];
export const GRADE_PAINT: Record<Grade, Paint | undefined> = { known: 'ok', learning: 'warn', due: 'due', new: undefined };
/** What a grade is called beside how many pieces have it: "104 sabidos", "1 sabida". */
export const gradeName = (g: Grade, fem: boolean, n = 2): string =>
  g === 'known'
    ? L(n === 1 ? (fem ? 'sabida' : 'sabido') : fem ? 'sabidas' : 'sabidos', 'known')
    : g === 'learning'
      ? L('aprendiendo', 'learning')
      : g === 'due'
        ? L('toca repasar', 'due for review')
        : L('sin ver', 'not seen');

/** The worst of the grades of the skills that have been practised: one weak side makes the piece weak. */
export function gradeAcross(stats: Record<string, Stat>, id: string, skills: Skill[], now: number): Grade {
  let out: Grade = 'new';
  for (const skill of skills) {
    const g = gradeOf(stats[`${skill}:${id}`], now);
    if (g === 'new') continue;
    if (g === 'due' || out === 'due') out = 'due';
    else if (g === 'learning' || out === 'learning') out = 'learning';
    else out = 'known';
  }
  return out;
}
