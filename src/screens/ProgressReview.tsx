/** Progress: what is due for review, and the review games that go with it. */
import { CalendarClock, FileSpreadsheet } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { download } from '../components/Backup';
import { groupPlace, paceDays, paceName } from '../components/ReviewCard';
import { Seg } from '../components/ui';
import { namesOf } from '../lib/answerNames';
import { toCsv } from '../lib/csv';
import { type World } from '../lib/data';
import { L, getLang } from '../lib/i18n';
import { PACES, REVIEW_SIZES, allGroups, dueCount, dueGroups, forecast, reviewConfig, type Pace } from '../lib/review';
import { reviewTable } from '../lib/reviewTable';
import { go } from '../lib/router';
import { useStore } from '../lib/store';
import { nf } from '../lib/text';
import { skillName } from './progressHelpers';

// ------------------------------------------------------------------- review

export function ReviewBlock({ world }: { world: World }) {
  const stats = useStore((s) => s.stats);
  const where = useStore((s) => s.where);
  const opts = useStore((s) => s.opts);
  const start = useStore((s) => s.start);
  const pace = useStore((s) => s.reviewPace);
  const setPace = useStore((s) => s.setReviewPace);
  const size = useStore((s) => s.reviewSize);
  const setSize = useStore((s) => s.setReviewSize);
  // Reached from the review of the home page ("#/progreso?ver=repaso"): the page opens on this block.
  const top = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!/[?&]ver=repaso(&|$)/.test(window.location.hash)) return;
    const timer = window.setTimeout(() => top.current?.scrollIntoView({ block: 'start' }), 120);
    return () => window.clearTimeout(timer);
  }, []);
  /** What the making of the file is at, while it is being made. */
  const [making, setMaking] = useState<string | null>(null);

  /** Every answer with its name, its map and its dates, as a file for a spreadsheet or for Anki. */
  const exportCsv = async () => {
    const all = allGroups(stats, where);
    setMaking(L('Preparando el archivo…', 'Preparing the file…'));
    // The names are on the maps: each one is read, from the copy the browser keeps where there is one.
    const names = await namesOf(all, opts, (done, total) => setMaking(L(`Leyendo los mapas: ${done} de ${total}…`, `Reading the maps: ${done} of ${total}…`)));
    const table = reviewTable(
      all,
      stats,
      names,
      {
        header: [
          L('Nombre', 'Name'),
          L('Capital', 'Capital'),
          L('Mapa', 'Map'),
          L('Qué se pregunta', 'What is asked'),
          L('Estado', 'State'),
          L('Veces preguntada', 'Times asked'),
          L('Aciertos a la primera', 'Right first time'),
          L('Racha', 'Run'),
          L('Última vez', 'Last time'),
          L('Próximo repaso', 'Next review'),
          'Id',
        ],
        place: (g) => groupPlace(g, world).text,
        skill: skillName,
        grade: (g) => (g === 'known' ? L('sabida', 'known') : g === 'due' ? L('toca repasar', 'due for review') : L('aprendiendo', 'learning')),
      },
      Date.now(),
    );
    // Excel wants semicolons where the comma is the decimal mark, as in Spanish, and commas elsewhere.
    download(toCsv(table, getLang() === 'en' ? ',' : ';'), `regionle-${L('repaso', 'review')}-${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv;charset=utf-8');
    setMaking(null);
  };
  const { groups, due, days } = useMemo(() => {
    const now = Date.now();
    const groups = dueGroups(stats, where, now);
    return { groups, due: dueCount(groups), days: forecast(stats, now, 7) };
    // The pace says what is due and when the rest comes back: counted again when it changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stats, where, pace]);
  const most = Math.max(1, ...days);
  const locale = getLang() === 'en' ? 'en-GB' : 'es-ES';
  const dayName = (i: number): string => (i === 0 ? L('hoy', 'today') : new Date(Date.now() + i * 864e5).toLocaleDateString(locale, { weekday: 'short' }).replace('.', ''));

  return (
    <section className="block" ref={top}>
      <h2>{L('Repaso espaciado', 'Spaced review')}</h2>
      <div className="fc">
        <div className="fc-now">
          <strong>{nf(due)}</strong>
          <span>{L(due === 1 ? 'respuesta por repasar ahora' : 'respuestas por repasar ahora', due === 1 ? 'answer to review now' : 'answers to review now')}</span>
          {due > 0 && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                start(reviewConfig(groups[0], opts));
                go('jugar');
              }}
            >
              <CalendarClock size={15} aria-hidden="true" />
              {L('Repasar', 'Review')}
            </button>
          )}
        </div>
        <ol className="fc-days" aria-label={L('Repasos previstos en los próximos siete días', 'Reviews due over the next seven days')}>
          {days.map((n, i) => (
            <li key={i} title={`${dayName(i)}: ${n}`}>
              <b>{n > 0 ? nf(n) : ''}</b>
              <i style={{ height: `${Math.round((n / most) * 100)}%` }} className={i === 0 ? 'is-today' : undefined} />
              <span>{dayName(i)}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="fc-prefs">
        <div className="fc-pref">
          <b>{L('Ritmo', 'Pace')}</b>
          <Seg<Pace> small label={L('Ritmo del repaso', 'Pace of the review')} value={pace} onChange={setPace} options={PACES.map((p) => ({ value: p, label: paceName(p), title: paceDays(p) }))} />
        </div>
        <div className="fc-pref">
          <b>{L('Preguntas por repaso', 'Questions per review')}</b>
          <Seg<number> small label={L('Preguntas por repaso', 'Questions per review')} value={size} onChange={setSize} options={REVIEW_SIZES.map((n) => ({ value: n, label: String(n) }))} />
        </div>
      </div>
      <p className="tip-line">
        {L(
          `Cada acierto a la primera aleja el siguiente repaso: ${paceDays(pace)}. Un fallo lo trae de vuelta el mismo día. Cambiar el ritmo no borra nada: solo mueve cuándo vuelve cada respuesta.`,
          `Each first-time right answer pushes the next review further away: ${paceDays(pace)}. A miss brings it back the same day. Changing the pace erases nothing: it only moves when each answer comes back.`,
        )}
      </p>
      <p className="fc-file">
        <button type="button" className="btn btn-sm" onClick={() => void exportCsv()} disabled={making != null}>
          <FileSpreadsheet size={15} aria-hidden="true" />
          {L('Descargar el repaso (CSV)', 'Download the review (CSV)')}
        </button>
        <span role="status">
          {making ??
            L(
              'Una fila por respuesta, con su nombre, su mapa, cuántas veces la has acertado y cuándo vuelve: para una hoja de cálculo o para Anki.',
              'A row for each answer, with its name, its map, how often you got it right and when it comes back: for a spreadsheet or for Anki.',
            )}
        </span>
      </p>
    </section>
  );
}
