/** Progress: the knowledge map, with the countries and pieces by how well they are known. */
import { ArrowRight } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { MapView, type Paint } from '../components/MapView';
import { PictureButton } from '../components/SharePicture';
import { Flag, Seg, Spinner } from '../components/ui';
import { buildDeck, eligible, type World } from '../lib/data';
import { L, fmtDay, levelNoun, nm } from '../lib/i18n';
import { KNOW_GRADES, knowCardBlob, type KnowCardInfo } from '../lib/knowCard';
import { SECTIONS } from '../lib/modes';
import { parseOrigin, type Grade } from '../lib/review';
import { go } from '../lib/router';
import { siteRoot } from '../lib/routes';
import { siteLabel } from '../lib/shareCard';
import { useReviewPrefs, useStore, type Skill } from '../lib/store';
import { cx, nf, today } from '../lib/text';
import type { Country, Deck } from '../lib/types';
import { GRADES, GRADE_PAINT, SKILL_IDS, gradeAcross, gradeName, skillName } from './progressHelpers';

// ------------------------------------------------------------ knowledge map
export function KnowledgeMap({ world }: { world: World }) {
  const stats = useStore((s) => s.stats);
  const where = useStore((s) => s.where);
  const cb = useStore((s) => s.cb);
  const setSel = useStore((s) => s.setSel);
  const setLevel = useStore((s) => s.setLevel);
  const [scope, setScope] = useState('world');
  const [skill, setSkill] = useState<'all' | Skill>('all');
  const [deck, setDeck] = useState<Deck | null>(null);
  const [failed, setFailed] = useState(false);

  const prefs = useReviewPrefs();
  /** Countries whose regions have been practised, the most practised first, and the level each was played at. */
  const places = useMemo(() => {
    const per = new Map<string, { n: number; levels: Map<string, number> }>();
    for (const k of Object.keys(stats)) {
      const id = k.slice(k.indexOf(':') + 1);
      const o = parseOrigin(id, where[id]);
      if (!o || o.section !== 'regions' || !o.country) continue;
      let p = per.get(o.country);
      if (!p) per.set(o.country, (p = { n: 0, levels: new Map() }));
      p.n++;
      if (o.level) p.levels.set(o.level, (p.levels.get(o.level) ?? 0) + 1);
    }
    const out: { country: Country; n: number; level: string | undefined }[] = [];
    for (const [id, p] of per) {
      const country = world.byId.get(id);
      if (country?.lv.length) out.push({ country, n: p.n, level: [...p.levels.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] });
    }
    return out.sort((a, b) => b.n - a.n);
  }, [stats, where, world]);

  const place = places.find((p) => p.country.id === scope);
  const isWorld = !place;
  const level = place ? (place.country.lv.find((l) => l.k === place.level) ?? place.country.lv.find((l) => l.k === place.country.dl) ?? place.country.lv[0]) : null;

  useEffect(() => {
    let alive = true;
    setDeck(null);
    setFailed(false);
    const spec = place && level
      ? { scope: 'regions' as const, countries: [place.country.id], levels: { [place.country.id]: level.k } }
      : { scope: 'countries' as const, countries: world.index.countries.filter((c) => eligible('countries', c) && (c.cl !== 'dep' || SKILL_IDS.some((s) => stats[`${s}:${c.id}`]))).map((c) => c.id) };
    buildDeck(spec).then(
      (d) => alive && setDeck(d),
      () => alive && setFailed(true),
    );
    return () => {
      alive = false;
    };
    // The deck depends on what is shown, not on every answer stored.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place?.country.id, level?.k, world]);

  const skills = useMemo(() => (skill === 'all' || (skill === 'flag' && !isWorld) ? SKILL_IDS : [skill]), [skill, isWorld]);
  const { paint, grades, counts } = useMemo(() => {
    const now = Date.now();
    const paint: Record<string, Paint | undefined> = {};
    const grades = new Map<string, Grade>();
    const counts: Record<Grade, number> = { known: 0, learning: 0, due: 0, new: 0 };
    for (const it of deck?.items ?? []) {
      const g = gradeAcross(stats, it.id, skills, now);
      grades.set(it.id, g);
      counts[g]++;
      paint[it.id] = GRADE_PAINT[g];
    }
    return { paint, grades, counts };
    // What is due depends on the pace of the reviews: graded again when it changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deck, stats, skills, prefs]);

  const fem = isWorld ? false : (deck?.noun.fem ?? true);
  const total = deck?.items.length ?? 0;
  const many = place && level ? levelNoun(level).many : L('países', 'countries');

  // The map as a picture to keep or to send, once there is something on it: "my map of the world".
  const day = today();
  const names = { known: gradeName('known', fem, counts.known), learning: gradeName('learning', fem), due: gradeName('due', fem), new: gradeName('new', fem) };
  /** What is looked at, when it is one thing only: "Capitales". */
  const side = skills.length === 1 ? skillName(skills[0]) : '';
  const card: KnowCardInfo | null =
    deck && total > counts.new
      ? {
          kicker: [L('Lo que ya me sé', 'What I already know'), side].filter(Boolean).join(' · '),
          title: place && level ? `${nm(place.country.n)} · ${many}` : L('Mi mapa del mundo', 'My map of the world'),
          counts,
          of: L(`de ${nf(total)} ${many}`, `of ${nf(total)} ${many}`),
          names,
          day: fmtDay(day, true),
          site: siteLabel(),
          cb,
        }
      : null;
  const told = KNOW_GRADES.map((g) => `${nf(counts[g])} ${names[g]}`);
  const stamp = card && deck ? `${JSON.stringify(card)}|${deck.key}|${deck.items.map((it) => (grades.get(it.id) ?? 'new')[0]).join('')}` : '';
  const practise = () => {
    if (place && level) {
      setSel('regions', [place.country.id]);
      setLevel(place.country.id, level.k);
      go(SECTIONS.regions.path);
    } else go(SECTIONS.countries.path);
  };

  return (
    <section className="block know">
      <h2>{L('Mapa de lo que sabes', 'Map of what you know')}</h2>
      <div className="know-bar">
        <div className="know-scopes" role="tablist" aria-label={L('Mapa', 'Map')}>
          <button type="button" role="tab" aria-selected={isWorld} className={cx('chip', isWorld && 'on')} onClick={() => setScope('world')}>
            {L('Países del mundo', 'Countries of the world')}
          </button>
          {places.map((p) => (
            <button key={p.country.id} type="button" role="tab" aria-selected={scope === p.country.id} className={cx('chip', scope === p.country.id && 'on')} onClick={() => setScope(p.country.id)}>
              <Flag code={p.country.fl} size="sm" />
              {nm(p.country.n)}
            </button>
          ))}
        </div>
        <Seg<'all' | Skill>
          small
          label={L('Qué se mira', 'What is looked at')}
          value={skill === 'flag' && !isWorld ? 'all' : skill}
          onChange={setSkill}
          options={[
            { value: 'all', label: L('Todo', 'All') },
            { value: 'loc', label: L('Situar', 'Placing') },
            { value: 'name', label: L('Nombrar', 'Naming') },
            { value: 'cap', label: L('Capitales', 'Capitals') },
            ...(isWorld ? [{ value: 'flag' as const, label: L('Banderas', 'Flags') }] : []),
          ]}
        />
      </div>
      <div className="know-map">
        {deck ? (
          <MapView
            key={deck.key}
            deck={deck}
            paint={paint}
            tip={(id) => {
              const it = deck.byId.get(id);
              return it ? `${it.name} · ${gradeName(grades.get(id) ?? 'new', false).replace(/s$/, '')}` : null;
            }}
          />
        ) : failed ? (
          <p className="empty">{L('No se ha podido cargar este mapa.', 'This map could not be loaded.')}</p>
        ) : (
          <Spinner label={L('Dibujando el mapa…', 'Drawing the map…')} />
        )}
      </div>
      <div className="know-foot">
        <ul className="know-legend">
          {GRADES.map((g) => (
            <li key={g} className={`g-${g}`}>
              <i aria-hidden="true" />
              <b>{nf(counts[g])}</b> {gradeName(g, fem, counts[g])}
            </li>
          ))}
        </ul>
        <span className="know-what">
          {place && level ? `${nm(place.country.n)} · ${nf(total)} ${levelNoun(level).many}` : `${nf(total)} ${L('países', 'countries')}`}
        </span>
        <button type="button" className="btn btn-sm" onClick={practise}>
          {L('Practicar este mapa', 'Practise this map')}
          <ArrowRight size={15} aria-hidden="true" />
        </button>
        {card && deck && (
          <PictureButton
            key={stamp}
            small
            idle={600}
            make={() => knowCardBlob(card, deck, grades)}
            stamp={stamp}
            file={`regionle-${L('mi-mapa', 'my-map')}-${day}.png`}
            text={[`Regionle ∞ · ${card.title}${side ? ` · ${side}` : ''}`, L(`Me sé ${nf(counts.known)} ${card.of}`, `I know ${nf(counts.known)} ${card.of}`), siteRoot()].join('\n')}
            alt={L(
              `Imagen de tu mapa. ${card.title}${side ? ` (${side.toLowerCase()})` : ''}: ${told.slice(0, -1).join(', ')} y ${told[told.length - 1]}.`,
              `Picture of your map. ${card.title}${side ? ` (${side.toLowerCase()})` : ''}: ${told.slice(0, -1).join(', ')} and ${told[told.length - 1]}.`,
            )}
          />
        )}
      </div>
      <p className="tip-line">
        {L(
          'Verde: acertado a la primera dos veces seguidas. Amarillo: visto, pero aún no. Naranja: lo sabías y ya toca repasarlo. Si miras «Todo», manda lo que peor llevas de cada pieza.',
          'Green: right first time twice in a row. Yellow: seen, but not there yet. Orange: you knew it and it is time to review it. With “All”, each piece shows the side you know worst.',
        )}
      </p>
    </section>
  );
}
