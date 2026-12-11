/** Progress: the pieces most often missed, and the maps to practise them on. */
import { ArrowRight } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { groupPlace } from '../components/ReviewCard';
import { Flag } from '../components/ui';
import { namesOf, type Named } from '../lib/answerNames';
import { type World } from '../lib/data';
import { L } from '../lib/i18n';
import { MODE_NAME } from '../lib/modes';
import { missGroups, missesOf, reviewConfig, reviewMax, type ReviewGroup } from '../lib/review';
import { go } from '../lib/router';
import { useReviewPrefs, useStore } from '../lib/store';
import { nf } from '../lib/text';

// -------------------------------------------------------------- most missed

/** Maps shown, and pieces named on each. */
const MISS_MAPS = 5;
const MISS_NAMES = 8;

export function MissBlock({ world }: { world: World }) {
  const stats = useStore((s) => s.stats);
  const where = useStore((s) => s.where);
  const opts = useStore((s) => s.opts);
  const start = useStore((s) => s.start);
  // How many questions a game of these asks follows the size chosen for the reviews.
  useReviewPrefs();
  const groups = useMemo(() => missGroups(stats, where), [stats, where]);
  const shown = useMemo(() => groups.slice(0, MISS_MAPS), [groups]);
  /** The names of the pieces, read from their maps; null while they are being read. */
  const [names, setNames] = useState<Map<string, Map<string, Named>> | null>(null);
  // What is listed, not how often each was missed: the maps are not read again after every answer.
  const listed = shown.map((g) => `${g.key}=${g.ids.slice(0, MISS_NAMES).join(',')}`).join('|');
  useEffect(() => {
    let alive = true;
    void namesOf(shown, opts).then((m) => alive && setNames(m));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listed]);
  // Reached from the review of the home page ("#/progreso?ver=fallos"): the page opens on this block. It
  // waits a moment, since a new screen is first taken to its top.
  const top = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!/[?&]ver=fallos(&|$)/.test(window.location.hash)) return;
    const timer = window.setTimeout(() => top.current?.scrollIntoView({ block: 'start' }), 120);
    return () => window.clearTimeout(timer);
  }, []);

  if (!groups.length) return null;
  const total = groups.reduce((n, g) => n + g.ids.length, 0);
  const play = (g: ReviewGroup) => {
    start(reviewConfig(g, opts));
    go('jugar');
  };

  return (
    <section className="block miss" ref={top}>
      <h2>{L('Lo que más fallas', 'What you miss most')}</h2>
      <p className="tip-line">
        {L(
          `${total === 1 ? 'Una respuesta que has fallado' : `${nf(total)} respuestas que has fallado`} dos veces o más y aún no te sabes. ${total === 1 ? 'A su lado' : 'Junto a cada una'}, las veces que la has fallado de las que te la han preguntado. Dos aciertos seguidos a la primera la quitan de aquí.`,
          `${total === 1 ? 'One answer' : `${nf(total)} answers`} you have missed twice or more and do not know yet. Next to ${total === 1 ? 'it' : 'each'}, the times you missed it out of the times it was asked. Two first-time right answers in a row take it off the list.`,
        )}
      </p>
      <ul className="miss-list">
        {shown.map((g) => {
          const place = groupPlace(g, world);
          const known = names?.get(g.key);
          const n = Math.min(g.ids.length, reviewMax());
          return (
            <li key={g.key}>
              <div className="miss-head">
                {place.flag && <Flag code={place.flag} size="sm" />}
                <b>
                  {place.text} <small>· {MODE_NAME[g.mode]}</small>
                </b>
                <button type="button" className="btn btn-sm" onClick={() => play(g)}>
                  {L(n === 1 ? 'Practicarla' : `Practicar las ${n}`, n === 1 ? 'Practise it' : `Practise all ${n}`)}
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
              <ol className="miss-items">
                {g.ids.slice(0, MISS_NAMES).map((id) => {
                  const st = stats[`${g.skill}:${id}`];
                  const missed = missesOf(st);
                  return (
                    <li key={id}>
                      {/* The id stands for a name that could not be read: no connection and no copy of that map. */}
                      <span>{names ? (known?.get(id)?.name ?? id) : '…'}</span>
                      <small title={L(`Fallada ${missed} de las ${st[0]} veces`, `Missed ${missed} of ${st[0]} times`)}>{L(`${missed} de ${st[0]}`, `${missed} of ${st[0]}`)}</small>
                    </li>
                  );
                })}
                {g.ids.length > MISS_NAMES && <li className="miss-more">{L(`y ${g.ids.length - MISS_NAMES} más`, `and ${g.ids.length - MISS_NAMES} more`)}</li>}
              </ol>
            </li>
          );
        })}
      </ul>
      {groups.length > shown.length && (
        <p className="tip-line">
          {L(
            `Y ${groups.length - shown.length === 1 ? 'otro mapa' : `otros ${groups.length - shown.length} mapas`} con algo que se te resiste: ${groups.length - shown.length === 1 ? 'saldrá' : 'saldrán'} aquí cuando despejes estos.`,
            `And ${groups.length - shown.length} more ${groups.length - shown.length === 1 ? 'map' : 'maps'} with something that keeps slipping: ${groups.length - shown.length === 1 ? 'it' : 'they'} will show here once these are cleared.`,
          )}
        </p>
      )}
    </section>
  );
}
