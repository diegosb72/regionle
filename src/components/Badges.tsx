/** Achievements and levels on screen: the notice when one is earned, the board in Progress and the chip on the home page. */
import {
  Award,
  Building2,
  CalendarCheck,
  CalendarDays,
  Crosshair,
  Ear,
  Earth,
  Eye,
  Flag,
  Flame,
  Footprints,
  GalleryVerticalEnd,
  Gamepad2,
  Globe,
  GraduationCap,
  Hash,
  Heart,
  Landmark,
  ListChecks,
  Lock,
  Map as MapIcon,
  Medal,
  Hourglass,
  Moon,
  MountainSnow,
  MousePointerClick,
  PaintBucket,
  Pi,
  Shapes,
  Shuffle,
  Sparkles,
  Star,
  Target,
  Timer,
  Waypoints,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BADGE_GROUPS, POINTS, badgesOf, groupName, isEarned, levelOfPoints, pointsOf, type Badge } from '../lib/badges';
import type { World } from '../lib/world';
import { L, getLang } from '../lib/i18n';
import { useStore } from '../lib/store';
import { cx, nf } from '../lib/text';

const ICONS: Record<string, LucideIcon> = {
  world: Earth,
  detail: MapIcon,
  regions100: Shapes,
  regions500: Shapes,
  caps50: Landmark,
  flags50: Flag,
  cities100: Building2,
  phys50: MountainSnow,
  nb25: Waypoints,
  first: Footprints,
  g25: CalendarCheck,
  g100: Medal,
  q1000: Hash,
  perfect: Star,
  streak3: Flame,
  streak7: Flame,
  streak30: Flame,
  lessons10: GraduationCap,
  regionle1: Target,
  fill: PaintBucket,
  near: Crosshair,
  timed20: Timer,
  lives30: Heart,
  list: ListChecks,
  capsUN: Landmark,
  flagsUN: Flag,
  earth: Globe,
  q5000: Hash,
  study7: CalendarCheck,
  study30: CalendarCheck,
  goal10: Target,
  exam10: GraduationCap,
  cards100: GalleryVerticalEnd,
  mixfull: Shuffle,
  ear: Ear,
  g250: Medal,
  q10000: Hash,
  days100: CalendarCheck,
  'egg-anio': Sparkles,
  'egg-pi': Pi,
  'egg-bisiesto': CalendarDays,
  'egg-buho': Moon,
  'egg-konami': Gamepad2,
  'egg-siete': Eye,
  'egg-logo': MousePointerClick,
  'egg-viajero': Hourglass,
};
const iconOf = (id: string): LucideIcon => ICONS[id] ?? (id.startsWith('ct-') ? Globe : Award);

/** Every achievement with its progress, read from the store. */
export function useBadges(world: World): Badge[] {
  const stats = useStore((s) => s.stats);
  const where = useStore((s) => s.where);
  const sessions = useStore((s) => s.sessions);
  const best = useStore((s) => s.best);
  const tot = useStore((s) => s.tot);
  const lists = useStore((s) => s.lists);
  const days = useStore((s) => s.days);
  const earned = useStore((s) => s.badges);
  return useMemo(() => badgesOf({ stats, where, sessions, best, tot, lists, days, earned, index: world.index }), [stats, where, sessions, best, tot, lists, days, earned, world]);
}

/**
 * Keeps the list of earned achievements up to date and says so when a new one comes in. Mounted once,
 * for the whole app: an achievement can be earned in any game.
 */
export function BadgeWatcher({ world }: { world: World }) {
  const badges = useBadges(world);
  const earned = useStore((s) => s.badges);
  const earn = useStore((s) => s.earn);
  const [notice, setNotice] = useState<Badge[]>([]);
  const timer = useRef(0);
  /** What was earned the last time, so that a secret earned by hand (a tap, a code) is announced too. */
  const before = useRef<Record<string, number> | null>(null);

  useEffect(() => {
    const fresh = badges.filter((b) => isEarned(b) && !earned[b.id]);
    if (!fresh.length) return;
    earn(fresh.map((b) => b.id));
    setNotice(fresh);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNotice([]), 7000);
  }, [badges, earned, earn]);
  useEffect(() => {
    const prev = before.current;
    before.current = earned;
    if (!prev) return;
    const hand = badges.filter((b) => b.hidden && earned[b.id] && !prev[b.id]);
    if (!hand.length) return;
    setNotice(hand);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNotice([]), 7000);
  }, [badges, earned]);
  useEffect(() => () => clearTimeout(timer.current), []);

  if (!notice.length) return null;
  const Icon = notice.length === 1 ? iconOf(notice[0].id) : Award;
  return (
    <a className="toast" href="#/progreso" role="status" onClick={() => setNotice([])}>
      <span className="toast-icon">
        <Icon size={20} aria-hidden="true" />
      </span>
      <span>
        <b>{notice.length === 1 ? L('Logro conseguido', 'Achievement earned') : L(`${notice.length} logros conseguidos`, `${notice.length} achievements earned`)}</b>
        <span>
          {notice
            .slice(0, 3)
            .map((b) => b.name)
            .join(' · ')}
          {notice.length > 3 ? L(` y ${notice.length - 3} más`, ` and ${notice.length - 3} more`) : ''}
        </span>
      </span>
    </a>
  );
}

function useLevel(world: World) {
  const badges = useBadges(world);
  const tot = useStore((s) => s.tot);
  const earned = badges.filter(isEarned).length;
  return { badges, earned, level: levelOfPoints(pointsOf(tot, earned)) };
}

/** One line for the home page: the level and how many achievements are in. */
export function LevelChip({ world }: { world: World }) {
  const { badges, earned, level } = useLevel(world);
  return (
    <a className="level-chip" href="#/progreso">
      <span className="level-n">{level.n}</span>
      <span>
        <b>{level.name}</b>
        <small>
          {L(`${nf(level.points)} puntos`, `${nf(level.points)} points`)} · {L(`${earned} de ${badges.length} logros`, `${earned} of ${badges.length} achievements`)}
        </small>
      </span>
    </a>
  );
}

/** The code of the arrows and the two letters, typed on the progress page. */
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
type Only = 'all' | 'todo' | 'done';

/** The level and the board of achievements, for the Progress page. */
export function BadgeBoard({ world }: { world: World }) {
  const { badges, earned, level } = useLevel(world);
  const dates = useStore((s) => s.badges);
  const earn = useStore((s) => s.earn);
  const [only, setOnly] = useState<Only>('all');
  const [found, setFound] = useState<string | null>(null);
  const taps = useRef<number[]>([]);
  const locale = getLang() === 'en' ? 'en-GB' : 'es-ES';
  const day = (t: number) => new Date(t).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });

  // The secrets that are found here: a code on the keyboard, and seven taps on the level.
  useEffect(() => {
    let at = 0;
    const onKey = (e: KeyboardEvent) => {
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (key === KONAMI[at]) {
        at++;
        if (at === KONAMI.length) {
          at = 0;
          earn(['egg-konami']);
          setFound('egg-konami');
        }
      } else at = key === KONAMI[0] ? 1 : 0;
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [earn]);
  const tapLevel = () => {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 4000), now];
    if (taps.current.length >= 7) {
      taps.current = [];
      earn(['egg-siete']);
      setFound('egg-siete');
    }
  };

  const shown = badges.filter((b) => only === 'all' || (only === 'done' ? isEarned(b) : !isEarned(b)));
  // The visible achievement that is nearest to done (not a secret, and with a count to show).
  const near = badges
    .filter((b) => !b.hidden && !isEarned(b) && b.goal > 1)
    .sort((a, b) => b.done / b.goal - a.done / a.goal)[0];
  const foundName = found ? badges.find((b) => b.id === found)?.name : undefined;
  const filters: [Only, string][] = [
    ['all', L('Todos', 'All')],
    ['todo', L('Pendientes', 'To do')],
    ['done', L('Conseguidos', 'Earned')],
  ];

  return (
    <section className="block">
      <h2>{L('Nivel y logros', 'Level and achievements')}</h2>
      <div className="level">
        <span className="level-n" aria-hidden="true" onClick={tapLevel}>
          {level.n}
        </span>
        <div className="level-main">
          <p className="level-name">
            <small>{L(`Nivel ${level.n}`, `Level ${level.n}`)}</small>
            <b>{level.name}</b>
          </p>
          <div className="bar" role="img" aria-label={level.next == null ? L('Nivel máximo', 'Top level') : L(`${nf(level.points)} de ${nf(level.next)} puntos`, `${nf(level.points)} of ${nf(level.next)} points`)}>
            <i style={{ width: `${Math.round(level.part * 100)}%` }} />
          </div>
          <small>
            {level.next == null
              ? L(`${nf(level.points)} puntos: has llegado al último nivel.`, `${nf(level.points)} points: you have reached the top level.`)
              : L(`${nf(level.points)} puntos · faltan ${nf(level.next - level.points)} para el nivel ${level.n + 1}`, `${nf(level.points)} points · ${nf(level.next - level.points)} to go for level ${level.n + 1}`)}
          </small>
        </div>
      </div>
      <p className="tip-line">
        {L(
          `Cada acierto a la primera da ${POINTS.ok} puntos; cada acierto con ayuda, ${POINTS.warn}; cada logro, ${POINTS.badge}. Llevas ${earned} de ${badges.length} logros.`,
          `Each first-time right answer gives ${POINTS.ok} points; each right answer with help, ${POINTS.warn}; each achievement, ${POINTS.badge}. You have ${earned} of ${badges.length} achievements.`,
        )}
      </p>
      {near ? (
        <p className="badge-next">
          {L('Lo más cerca: ', 'Nearest: ')}
          <b>{near.name}</b> · {nf(near.done)} / {nf(near.goal)}
        </p>
      ) : null}
      {foundName ? (
        <p className="badge-found" role="status">
          {L(`¡Secreto encontrado: ${foundName}!`, `Secret found: ${foundName}!`)}
        </p>
      ) : null}
      <div className="badge-filter" role="group" aria-label={L('Mostrar', 'Show')}>
        {filters.map(([f, label]) => (
          <button key={f} type="button" aria-pressed={only === f} className={cx('badge-filter-btn', only === f && 'on')} onClick={() => setOnly(f)}>
            {label}
          </button>
        ))}
      </div>
      {BADGE_GROUPS.map((g) => {
        const all = badges.filter((b) => b.group === g);
        const list = shown.filter((b) => b.group === g);
        if (!list.length) return null;
        const have = all.filter(isEarned).length;
        return (
          <div key={g} className="badge-group">
            <h3>
              {groupName(g)} <small className="badge-count">{L(`${have} de ${all.length}`, `${have} of ${all.length}`)}</small>
            </h3>
            <ul className="badges">
              {list.map((b) => {
                const on = isEarned(b);
                const secret = b.hidden && !on;
                const Icon = secret ? Lock : iconOf(b.id);
                return (
                  <li key={b.id} className={cx('badge', on && 'on', secret && 'secret')}>
                    <span className="badge-icon">
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    <div>
                      <b>{secret ? '???' : b.name}</b>
                      <p>{secret ? L('Logro secreto. Sigue jugando para descubrirlo.', 'Secret achievement. Keep playing to find it.') : b.desc}</p>
                      {on ? (
                        <small className="badge-when">{dates[b.id] ? L(`Conseguido el ${day(dates[b.id])}`, `Earned on ${day(dates[b.id])}`) : L('Conseguido', 'Earned')}</small>
                      ) : !secret && b.goal > 1 ? (
                        <div className="badge-bar" role="img" aria-label={L(`${nf(b.done)} de ${nf(b.goal)}`, `${nf(b.done)} of ${nf(b.goal)}`)}>
                          <i style={{ width: `${Math.round((b.done / b.goal) * 100)}%` }} />
                          <small>
                            {nf(b.done)} / {nf(b.goal)}
                          </small>
                        </div>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
