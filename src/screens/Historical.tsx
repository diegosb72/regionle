/** The maps of other times: who held the land in some years of the past, with a slider for the year and the credits the licence asks for. */
import './historical.css';
import { ExternalLink } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { L, getLang } from '../lib/i18n';
import { CLIOPATRIA, HISTORY_YEARS, colourOf, loadHistoryMap, pathOf, type HistoryMap } from '../lib/historical';
import { useStore } from '../lib/store';

/** The year as people write it: before the Common Era, as «1200 a. C.» or «1200 BCE». */
function yearText(y: number): string {
  if (y > 0) return String(y);
  return getLang() === 'en' ? `${1 - y} BCE` : `${1 - y} a. C.`;
}

const START = HISTORY_YEARS.indexOf(1700);

export function Historical() {
  const [at, setAt] = useState(START);
  const [map, setMap] = useState<HistoryMap | null>(null);
  const [failed, setFailed] = useState(false);
  const year = HISTORY_YEARS[at];
  const earn = useStore((s) => s.earn);
  // The two ends of the slider, seen on this visit: the secret of the time traveller.
  const seen = useRef(new Set<number>());
  useEffect(() => {
    seen.current.add(year);
    if (seen.current.has(HISTORY_YEARS[0]) && seen.current.has(HISTORY_YEARS[HISTORY_YEARS.length - 1])) earn(['egg-viajero']);
  }, [year, earn]);

  useEffect(() => {
    let live = true;
    setFailed(false);
    loadHistoryMap(year).then(
      (m) => live && setMap(m),
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, [year]);

  // The map of the year on screen only: while the next one comes, nothing of the last one is passed off as it.
  const shown = map && map.year === year ? map : null;
  const names = useMemo(() => (shown ? [...shown.features].sort((a, b) => a.n.localeCompare(b.n, getLang())) : []), [shown]);

  return (
    <div className="about history">
      <header className="about-head">
        <p className="kicker">{L('Historia', 'History')}</p>
        <h1>{L('Mapas de otros tiempos', 'Maps of other times')}</h1>
        <p className="about-lead">
          {L(
            'Mira quién tenía el territorio en algunos años del pasado. Donde no hay color, la fuente no tiene ninguna entidad registrada.',
            'See who held the land in some years of the past. Where there is no colour, the source has no entity recorded.',
          )}
        </p>
      </header>

      <section className="about-block" aria-labelledby="history-year">
        <h2 id="history-year" className="history-year">
          {L('Año', 'Year')}: <strong>{yearText(year)}</strong>
        </h2>
        <input
          className="history-slider"
          type="range"
          min={0}
          max={HISTORY_YEARS.length - 1}
          step={1}
          value={at}
          aria-label={L('Año del mapa', 'Year of the map')}
          aria-valuetext={yearText(year)}
          onChange={(e) => setAt(Number(e.target.value))}
        />
        <div className="history-ticks" aria-hidden="true">
          {HISTORY_YEARS.map((y) => (
            <span key={y}>{yearText(y)}</span>
          ))}
        </div>

        <figure className="history-figure" aria-busy={!shown && !failed}>
          {shown ? (
            <svg viewBox="-180 -85 360 150" role="img" aria-label={L(`Mapa de ${yearText(year)}`, `Map of ${yearText(year)}`)}>
              <rect x="-180" y="-85" width="360" height="150" className="history-sea" />
              {shown.features.map((e, i) => (
                <path key={`${e.n}-${e.from}-${i}`} d={pathOf(e)} fill={colourOf(i)} className="history-land" fillRule="evenodd">
                  <title>{e.n}</title>
                </path>
              ))}
            </svg>
          ) : failed ? (
            <p className="history-state" role="alert">
              {L('No se ha podido cargar el mapa de este año.', 'The map of this year could not be loaded.')}
            </p>
          ) : (
            <p className="history-state">{L('Cargando el mapa…', 'Loading the map…')}</p>
          )}
        </figure>

        {shown && (
          <>
            <h2 className="history-list-head">
              {L(`Entidades en ${yearText(year)}: ${names.length}`, `Entities in ${yearText(year)}: ${names.length}`)}
            </h2>
            <ul className="history-list">
              {names.map((e) => (
                <li key={`${e.n}-${e.from}`}>
                  {e.n}
                  <span className="history-dates">
                    {' '}
                    {L(`(de ${yearText(e.from)} a ${yearText(e.to)})`, `(from ${yearText(e.from)} to ${yearText(e.to)})`)}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className="about-block" aria-labelledby="history-src">
        <h2 id="history-src">{L('Fuente y licencia', 'Source and licence')}</h2>
        <p>
          {L('Los mapas son de ', 'The maps come from ')}
          <a href={CLIOPATRIA.url} target="_blank" rel="noopener noreferrer">
            {CLIOPATRIA.name} {CLIOPATRIA.version}
            <ExternalLink size={12} aria-hidden="true" />
          </a>
          {L(` (${CLIOPATRIA.citation}; `, ` (${CLIOPATRIA.citation}; `)}
          <a href={CLIOPATRIA.doi} target="_blank" rel="noopener noreferrer">
            DOI
            <ExternalLink size={12} aria-hidden="true" />
          </a>
          {L('), con licencia ', '), under the ')}
          <a href={CLIOPATRIA.licenceUrl} target="_blank" rel="noopener noreferrer">
            {CLIOPATRIA.licence}
            <ExternalLink size={12} aria-hidden="true" />
          </a>
          {L('. Se han simplificado y redondeado; los nombres son los de la fuente.', '. They are simplified and rounded; the names are the source’s.')}
        </p>
        <p>
          {L(
            'Las fronteras son aproximadas. Muchas fueron zonas y no líneas, y aquí se dibujan como líneas.',
            'The borders are approximate. Many were zones rather than lines, and here they are drawn as lines.',
          )}
        </p>
      </section>
    </div>
  );
}
