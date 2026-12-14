/** What has been learnt so far, where on the map, what is due for review, recent games, and backup of the saved data. */
import { useMemo } from 'react';
import { ActivityBlock, EvolutionBlock, MonthsBlock } from '../components/Activity';
import { AlbumBlock } from '../components/Album';
import { BadgeBoard } from '../components/Badges';
import { BackupBlock, BackupDue } from '../components/Backup';
import { Flag, capitalise } from '../components/ui';
import { eligible, type World } from '../lib/data';
import { kindNoun, parsePhys } from '../lib/extra';
import { flagPlayOf } from '../lib/flagGames';
import { flagSetName } from '../lib/flagSets';
import { BOOK_FIGS, metricNoun, type MetricId } from '../lib/metricNames';
import { L, nm } from '../lib/i18n';
import { MODE_NAME, SECTIONS, flagGameName, formatName, playedName } from '../lib/modes';
import { parseOrigin } from '../lib/review';
import { go } from '../lib/router';
import { isLearnt, useStore, type Skill } from '../lib/store';
import { fmtDist, fmtTime, nf } from '../lib/text';
import type { Country, Mode, Section } from '../lib/types';
import { scoreOf } from '../games/quiz';
import { KnowledgeMap } from './ProgressKnowledge';
import { MissBlock } from './ProgressMiss';
import { MixBlock } from './ProgressMix';
import { ReviewBlock } from './ProgressReview';
import { SKILL_IDS, skillHint, skillName, when, type Row } from './progressHelpers';

// --------------------------------------------------------------------- page

export function Progress({ world }: { world: World }) {
  const stats = useStore((s) => s.stats);
  const whereMap = useStore((s) => s.where);
  const sessions = useStore((s) => s.sessions);
  const best = useStore((s) => s.best);
  const daily = useStore((s) => s.daily);
  const tot = useStore((s) => s.tot);
  const setSel = useStore((s) => s.setSel);

  const { skills, rows } = useMemo(() => {
    const skills: Record<Skill, { seen: number; learnt: number }> = { loc: { seen: 0, learnt: 0 }, name: { seen: 0, learnt: 0 }, cap: { seen: 0, learnt: 0 }, flag: { seen: 0, learnt: 0 }, nb: { seen: 0, learnt: 0 } };
    const byCountry = new Map<string, Row>();
    const items = new Map<string, { learnt: boolean; weak: boolean; last: number }>();
    for (const [k, st] of Object.entries(stats)) {
      const at = k.indexOf(':');
      const skill = k.slice(0, at) as Skill;
      const id = k.slice(at + 1);
      if (!skills[skill]) continue;
      skills[skill].seen++;
      if (isLearnt(st)) skills[skill].learnt++;
      const prev = items.get(id);
      const learnt = isLearnt(st);
      const weak = st[0] >= 2 && st[1] / st[0] < 0.5 && !learnt;
      items.set(id, { learnt: (prev?.learnt ?? true) && learnt, weak: (prev?.weak ?? false) || weak, last: Math.max(prev?.last ?? 0, st[3]) });
    }
    for (const [id, it] of items) {
      const origin = parseOrigin(id, whereMap[id]);
      // Cities, rivers and seas have their own maps: they are not regions of a country.
      if (!origin || (origin.section !== 'regions' && origin.section !== 'countries')) continue;
      const cid = origin.section === 'countries' ? id : (origin.country ?? '');
      const country = world.byId.get(cid);
      if (!country) continue;
      let row = byCountry.get(cid);
      if (!row) byCountry.set(cid, (row = { country, regions: { seen: 0, learnt: 0, weak: 0 }, whole: { seen: 0, learnt: 0 }, last: 0 }));
      row.last = Math.max(row.last, it.last);
      if (origin.section === 'countries') {
        row.whole.seen++;
        if (it.learnt) row.whole.learnt++;
      } else {
        row.regions.seen++;
        if (it.learnt) row.regions.learnt++;
        if (it.weak) row.regions.weak++;
      }
    }
    return { skills, rows: [...byCountry.values()] };
  }, [stats, whereMap, world]);

  const regionRows = rows.filter((r) => r.regions.seen > 0).sort((a, b) => b.last - a.last);
  const countriesSeen = rows.filter((r) => r.whole.seen > 0);
  const countriesLearnt = countriesSeen.filter((r) => r.whole.learnt > 0).length;
  const worldTotal = world.index.countries.filter((c) => c.cl !== 'dep' && eligible('countries', c)).length;

  // Lifetime tallies; the list of sessions only keeps the latest ones.
  const totals = { g: tot.g ?? sessions.length, q: tot.q ?? 0, ok: tot.ok ?? 0, warn: tot.warn ?? 0, ms: tot.ms ?? 0 };
  // A record of nothing is not a record (older versions could store a zero).
  const records = Object.entries(best).filter(([, v]) => v > 0);
  const dailyDone = Object.values(daily).filter((d) => d.t).length;

  const practise = (c: Country) => {
    setSel('regions', [c.id]);
    go(SECTIONS.regions.path);
  };

  /** A record in words: which game, on which map. */
  /** The figures "higher or lower" keeps a record of. */
  const HILO_METRICS: MetricId[] = ['pop', 'area', 'density', 'elev', ...BOOK_FIGS];
  const recordLine = (k: string, v: number) => {
    const [kind, ...rest] = k.split(':');
    const what = rest.join(':');
    if (kind === 'daily') {
      return (
        <li key={k}>
          <b>{L('Reto diario', 'Daily challenge')}</b> · {L('mejor racha', 'best streak')}
          <span>{L(`${v} ${v === 1 ? 'día' : 'días'}`, `${v} ${v === 1 ? 'day' : 'days'}`)}</span>
        </li>
      );
    }
    if (kind === 'study') {
      return (
        <li key={k}>
          <b>{L('Días seguidos jugando', 'Days in a row playing')}</b> · {L('mejor racha', 'longest run')}
          <span>{L(`${v} ${v === 1 ? 'día' : 'días'}`, `${v} ${v === 1 ? 'day' : 'days'}`)}</span>
        </li>
      );
    }
    if (kind === 'hilo') {
      return (
        <li key={k}>
          {/* "hilo:pop" for the countries; "hilo:pop:cities" for the rest, each in its section. */}
          <b>{MODE_NAME.hilo}</b> · {HILO_METRICS.includes(rest[0] as MetricId) ? metricNoun(rest[0] as MetricId) : rest[0]}
          {rest[1] && Object.hasOwn(SECTIONS, rest[1]) ? ` · ${SECTIONS[rest[1] as Section].name}` : ''}
          <span>{L(`racha de ${v}`, `streak of ${v}`)}</span>
        </li>
      );
    }
    if (kind === 'flag') {
      // "flag:de-donde/paises-EU/10": the best mark of a game of «Banderas» with those flags, that many questions and that way of answering.
      const play = flagPlayOf(what);
      // A game or some flags this version does not know: nothing to say of them.
      if (!play) return null;
      return (
        <li key={k}>
          <b>
            {flagGameName(play.game)}
            {play.answer === 'type' ? ` · ${L('escrita', 'typed')}` : ''}
          </b>{' '}
          · {flagSetName(play.set, world.index)}
          {/* «Escalada» has no length: it lasts as long as its lives. */}
          {play.game === 'flag-climb' ? '' : ` · ${play.length === 'all' ? L('todas', 'all of them') : play.game === 'flag-pairs' ? L(`${play.length} parejas`, `${play.length} pairs`) : L(`${play.length} preguntas`, `${play.length} questions`)}`}
          {/* The mark of «Parejas» is the fewest turns of a table; that of «Escalada», how high it got; that of the rest, a share of what there was to get. */}
          <span>
            {play.game === 'flag-pairs'
              ? L(`${nf(v)} ${v === 1 ? 'intento' : 'intentos'}`, `${nf(v)} ${v === 1 ? 'turn' : 'turns'}`)
              : play.game === 'flag-climb'
                ? L(`${nf(v)} ${v === 1 ? 'peldaño' : 'peldaños'}`, `${nf(v)} ${v === 1 ? 'rung' : 'rungs'}`)
                : `${nf(v)} %`}
          </span>
        </li>
      );
    }
    if (kind === 'pairs') {
      // "pairs:flag:8": the fewest turns of a table of that kind of pair and that many of them.
      const cards = Number(rest[1]) * 2;
      return (
        <li key={k}>
          <b>{MODE_NAME.pairs}</b> · {rest[0] === 'capital' ? L('capitales', 'capitals') : L('banderas', 'flags')} · {L(`${cards} cartas`, `${cards} cards`)}
          <span>{L(`${v} ${v === 1 ? 'intento' : 'intentos'}`, `${v} ${v === 1 ? 'turn' : 'turns'}`)}</span>
        </li>
      );
    }
    // Every other record is about a map: "nameall:<map>", "regionle:<map>", "blind:<map>|<n>", "timed:<mode>:<map>".
    let mapKey = what;
    let mode: Mode | null = null;
    if (kind === 'timed' || kind === 'lives' || kind === 'exam') {
      mode = rest[0] as Mode;
      mapKey = rest.slice(1).join(':');
    }
    let label: string;
    if (mapKey.startsWith('p:')) {
      // "Placing blind" ends its key with how many were asked ("p:river,EU|10"): no part of the map.
      const spec = parsePhys(mapKey.slice(2).split('|')[0].split(','));
      const land = spec.country ? world.byId.get(spec.country) : undefined;
      label = `${spec.kinds.map((x) => capitalise(kindNoun(x).many)).join(', ')} · ${land ? nm(land.n) : spec.places.length ? spec.places.map((p) => (world.index.continents[p] ? nm(world.index.continents[p]) : p)).join(', ') : L('mundo', 'world')}`;
    } else {
      const ids = mapKey.replace(/^[rct]:/, '').split('|')[0].split(',');
      const names = ids.slice(0, 3).map((id) => {
        const c = world.byId.get(id.split('.')[0]);
        return c ? nm(c.n) : id;
      });
      label = `${names.join(', ')}${ids.length > 3 ? L(` y ${ids.length - 3} más`, ` and ${ids.length - 3} more`) : ''}${mapKey.startsWith('c:') ? ` (${L('países', 'countries')})` : mapKey.startsWith('t:') ? ` (${L('ciudades', 'cities')})` : ''}`;
    }
    const hits = (n: number) => L(`${n} ${n === 1 ? 'acierto' : 'aciertos'}`, `${n} right`);
    const [game, value] =
      kind === 'exam'
        ? // Kept in tenths: 85 is an 8,5.
          [`${MODE_NAME[mode!] ?? ''} · ${formatName('exam').toLowerCase()}`, L(`nota ${nf(v / 10, 1)}`, `mark ${nf(v / 10, 1)}`)]
        : kind === 'timed' || kind === 'lives'
        ? [`${MODE_NAME[mode!] ?? ''} · ${formatName(kind).toLowerCase()}`, hits(v)]
        : kind === 'regionle'
          ? [MODE_NAME.regionle, L(`racha de ${v}`, `streak of ${v}`)]
          : kind === 'blind'
            ? [MODE_NAME.blind, L(`${fmtDist(v)} de error medio`, `mean error of ${fmtDist(v)}`)]
          : kind === 'chain'
            ? [MODE_NAME.chain, L(`cadena de ${nf(v)}`, `chain of ${nf(v)}`)]
            : [MODE_NAME.nameall, fmtTime(v)];
    return (
      <li key={k}>
        <b>{game}</b> · {label}
        <span>{value}</span>
      </li>
    );
  };

  // Someone who has only done daily challenges has no session and no answer kept, and has days all the same.
  const hasDays = useStore((s) => Object.keys(s.days).length > 0);
  const empty = !sessions.length && !Object.keys(stats).length && !hasDays;

  return (
    <div className="progress">
      <header className="setup-head">
        <p className="kicker">{L('Progreso', 'Progress')}</p>
        <h1>{L('Lo que ya te sabes', 'What you already know')}</h1>
        <p className="lead">
          {L(
            'Una pieza cuenta como aprendida cuando la aciertas a la primera dos veces seguidas. Todo se guarda solo en este navegador.',
            'A piece counts as learnt once you get it right first time twice in a row. Everything is kept in this browser only.',
          )}
        </p>
      </header>
      <BackupDue />

      {empty ? (
        <div className="empty-state">
          <p>{L('Todavía no hay nada que enseñar. Juega una partida y vuelve.', 'Nothing to show yet. Play a game and come back.')}</p>
          <button type="button" className="btn btn-primary" onClick={() => go(SECTIONS.regions.path)}>
            {L('Empezar', 'Start')}
          </button>
        </div>
      ) : (
        <>
          <dl className="tiles">
            <div>
              <dt>{L('Partidas', 'Games')}</dt>
              <dd>{nf(totals.g)}</dd>
            </div>
            <div>
              <dt>{L('Preguntas', 'Questions')}</dt>
              <dd>{nf(totals.q)}</dd>
            </div>
            <div>
              <dt>{L('Puntuación media', 'Average score')}</dt>
              <dd>{scoreOf(totals.ok, totals.warn, totals.q)} %</dd>
            </div>
            <div>
              <dt>{L('Tiempo de juego', 'Time played')}</dt>
              <dd>{fmtTime(totals.ms)}</dd>
            </div>
          </dl>

          <ActivityBlock />
          <BadgeBoard world={world} />
          <AlbumBlock world={world} />
          {Object.keys(stats).length > 0 && <KnowledgeMap world={world} />}
          {Object.keys(stats).length > 0 && <ReviewBlock world={world} />}
          <MissBlock world={world} />
          <MixBlock world={world} />

          <section className="block">
            <h2>{L('Aprendido', 'Learnt')}</h2>
            <ul className="skills">
              {SKILL_IDS.filter((id) => id !== 'nb' || skills.nb.seen > 0).map((id) => {
                const v = skills[id];
                return (
                  <li key={id}>
                    <div className="skills-head">
                      <b>{skillName(id)}</b>
                      <span>
                        {nf(v.learnt)} <small>{L(`de ${nf(v.seen)} vistas`, `of ${nf(v.seen)} seen`)}</small>
                      </span>
                    </div>
                    <div className="bar" role="img" aria-label={L(`${v.learnt} aprendidas de ${v.seen} vistas`, `${v.learnt} learnt of ${v.seen} seen`)}>
                      <i style={{ width: `${v.seen ? (v.learnt / v.seen) * 100 : 0}%` }} />
                    </div>
                    <small>
                      {L('Se practica en', 'Practised in')}: {skillHint(id)}
                    </small>
                  </li>
                );
              })}
            </ul>
            {countriesSeen.length > 0 && (
              <p className="tip-line">
                {L('Países del mundo aprendidos en algún juego', 'Countries of the world learnt in some game')}: <b>{countriesLearnt}</b> {L('de', 'of')} {worldTotal}.
              </p>
            )}
            {dailyDone > 0 && (
              <p className="tip-line">
                {L('Retos diarios completados', 'Daily challenges completed')}: <b>{dailyDone}</b>. <a href="#/reto">{L('Ir al reto de hoy', "Go to today's challenge")}</a>
              </p>
            )}
          </section>

          <EvolutionBlock />

          {regionRows.length > 0 && (
            <section className="block">
              <h2>{L('Regiones por país', 'Regions by country')}</h2>
              <ul className="crow-list">
                {regionRows.map((r) => {
                  const total = Math.max(r.regions.seen, 1);
                  const line = L(`${r.regions.learnt} aprendidas de ${r.regions.seen} vistas`, `${r.regions.learnt} learnt of ${r.regions.seen} seen`);
                  return (
                    <li key={r.country.id} className="crow">
                      <Flag code={r.country.fl} size="md" />
                      <div className="crow-main">
                        <b>{nm(r.country.n)}</b>
                        <div className="bar" role="img" aria-label={line}>
                          <i style={{ width: `${(r.regions.learnt / total) * 100}%` }} />
                        </div>
                        <small>
                          {line}
                          {r.regions.weak > 0 ? L(` · ${r.regions.weak} se te resisten`, ` · ${r.regions.weak} keep slipping`) : ''}
                        </small>
                      </div>
                      <button type="button" className="btn btn-sm" onClick={() => practise(r.country)}>
                        {L('Practicar', 'Practise')}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <MonthsBlock />

          {records.length > 0 && (
            <section className="block">
              <h2>{L('Récords', 'Records')}</h2>
              <ul className="records">{records.map(([k, v]) => recordLine(k, v))}</ul>
            </section>
          )}

          {sessions.length > 0 && (
            <section className="block">
              <h2>{L('Últimas partidas', 'Latest games')}</h2>
              <div className="table-wrap">
                {/* On a phone each game is a block of three lines instead of a row of six cells (`.games` in the
                    styles): the roles keep it a table for whoever hears it, whatever it is drawn as. */}
                <table className="sessions games" role="table">
                  <thead role="rowgroup">
                    <tr role="row">
                      <th role="columnheader">{L('Cuándo', 'When')}</th>
                      <th role="columnheader">{L('Juego', 'Game')}</th>
                      <th role="columnheader">{L('Mapa', 'Map')}</th>
                      <th role="columnheader" className="num">
                        {L('A la primera', 'First time')}
                      </th>
                      <th role="columnheader" className="num">
                        {L('Puntos', 'Score')}
                      </th>
                      <th role="columnheader" className="num">
                        {L('Tiempo', 'Time')}
                      </th>
                    </tr>
                  </thead>
                  <tbody role="rowgroup">
                    {sessions.slice(0, 30).map((s) => (
                      <tr key={s.t} role="row">
                        <td role="cell" className="g-when">
                          {when(s.t)}
                        </td>
                        <td role="cell" className="g-game">
                          {playedName(s.section, s.mode)}
                        </td>
                        <td role="cell" className="g-map">
                          {s.note === 'timed' || s.note === 'lives' || s.note === 'exam' ? `${s.label} · ${formatName(s.note).toLowerCase()}` : s.note ? `${s.label} · ${s.note}` : s.label}
                        </td>
                        <td role="cell" className="num g-first" data-label={L('a la primera', 'first time')}>
                          {s.ok} / {s.total}
                        </td>
                        <td role="cell" className="num g-score">
                          {scoreOf(s.ok, s.warn, s.total)} %
                        </td>
                        <td role="cell" className="num g-time">
                          {fmtTime(s.ms)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}

      <BackupBlock />
    </div>
  );
}
