/** Progress: the pairs most often mixed up, and the maps to practise them on. */
import { ArrowLeftRight, ArrowRight } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { groupPlace } from '../components/ReviewCard';
import { Flag } from '../components/ui';
import { namesOf, type Named } from '../lib/answerNames';
import { type World } from '../lib/data';
import { L } from '../lib/i18n';
import { MODE_NAME } from '../lib/modes';
import { mixGroups } from '../lib/mix';
import { reviewConfig, reviewMax, type ReviewGroup } from '../lib/review';
import { go } from '../lib/router';
import { useReviewPrefs, useStore } from '../lib/store';
import { nf } from '../lib/text';

// ----------------------------------------------------------------- mixed up

/** Maps shown, and pairs named on each. */
const MIX_MAPS = 4;
const MIX_PAIRS = 6;

export function MixBlock({ world }: { world: World }) {
  const mix = useStore((s) => s.mix);
  const stats = useStore((s) => s.stats);
  const where = useStore((s) => s.where);
  const opts = useStore((s) => s.opts);
  const start = useStore((s) => s.start);
  useReviewPrefs();
  const groups = useMemo(() => mixGroups(mix, stats, where), [mix, stats, where]);
  const shown = useMemo(() => groups.slice(0, MIX_MAPS), [groups]);
  const [names, setNames] = useState<Map<string, Map<string, Named>> | null>(null);
  // Which pairs are listed, not how often each was mixed up: the maps are not read again after every answer.
  const listed = shown.map((g) => `${g.key}=${g.ids.join(',')}`).join('|');
  useEffect(() => {
    let alive = true;
    void namesOf(shown, opts).then((m) => alive && setNames(m));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listed]);

  if (!groups.length) return null;
  const total = groups.reduce((n, g) => n + g.pairs.length, 0);
  const play = (g: ReviewGroup) => {
    start(reviewConfig(g, opts));
    go('jugar');
  };

  return (
    <section className="block miss mix">
      <h2>{L('Lo que confundes', 'What you mix up')}</h2>
      <p className="tip-line">
        {L(
          `${total === 1 ? 'Una pareja que has tomado' : `${nf(total)} parejas que has tomado`} una por otra: te preguntaban por una y respondiste la otra. Practicarlas juntas es la manera de distinguirlas; dos aciertos seguidos a la primera ${total === 1 ? 'la' : 'las'} quitan de aquí.`,
          `${total === 1 ? 'One pair' : `${nf(total)} pairs`} you have taken for each other: you were asked about one and answered the other. Practising them together is the way to tell them apart; two first-time right answers in a row take ${total === 1 ? 'it' : 'them'} off the list.`,
        )}
      </p>
      <ul className="miss-list">
        {shown.map((g) => {
          const place = groupPlace(g, world);
          const known = names?.get(g.key);
          const n = Math.min(g.ids.length, reviewMax());
          const nameOf = (id: string) => (names ? (known?.get(id)?.name ?? id) : '…');
          return (
            <li key={g.key}>
              <div className="miss-head">
                {place.flag && <Flag code={place.flag} size="sm" />}
                <b>
                  {place.text} <small>· {MODE_NAME[g.mode]}</small>
                </b>
                <button type="button" className="btn btn-sm" onClick={() => play(g)}>
                  {L(`Practicar las ${n}`, `Practise all ${n}`)}
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
              <ol className="miss-items">
                {g.pairs.slice(0, MIX_PAIRS).map((p) => (
                  <li key={`${p.a}>${p.b}`}>
                    <span className="mix-pair">
                      {nameOf(p.a)} <ArrowLeftRight size={14} role="img" aria-label={L('y', 'and')} /> {nameOf(p.b)}
                    </span>
                    <small>{L(p.times === 1 ? '1 vez' : `${nf(p.times)} veces`, p.times === 1 ? 'once' : p.times === 2 ? 'twice' : `${nf(p.times)} times`)}</small>
                  </li>
                ))}
                {g.pairs.length > MIX_PAIRS && <li className="miss-more">{L(`y ${g.pairs.length - MIX_PAIRS} más`, `and ${g.pairs.length - MIX_PAIRS} more`)}</li>}
              </ol>
            </li>
          );
        })}
      </ul>
      {groups.length > shown.length && (
        <p className="tip-line">
          {L(
            `Y ${groups.length - shown.length === 1 ? 'otro mapa' : `otros ${groups.length - shown.length} mapas`} con parejas por distinguir.`,
            `And ${groups.length - shown.length} more ${groups.length - shown.length === 1 ? 'map' : 'maps'} with pairs to tell apart.`,
          )}
        </p>
      )}
    </section>
  );
}
