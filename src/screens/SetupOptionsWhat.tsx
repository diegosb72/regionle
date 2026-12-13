/**
 * The options of what is asked: the levels, the cities, the figures, the time, the order, the pin, the facts and the bearings.
 */

import { Flag, Seg, capitalise } from '../components/ui';
import { levelOf } from '../lib/data';

import { CITY_COUNTS } from '../lib/extra';
import { L, levelNoun, nm } from '../lib/i18n';
import { COUNTRY_FIGS, isBookFig } from '../lib/metricNames';
import { factName } from '../lib/modes';
import { FACT_KINDS } from '../lib/rules';

import { nf } from '../lib/text';
import { areaUnit, distWord } from '../lib/units';
import type { FactKind } from '../lib/types';

import { COUNTDOWNS } from './setupConsts';
import { figAbout, figLabel } from './setupFigures';
import type { SetupState } from './setupState';

export function SetupOptionsWhat({ s }: { s: SetupState }) {
  const { book, canPeople, chosen, fact, factAsked, figured, levels, metric, multi, need, opts, peopleYears, regionFig, routeRule, section, set, setLevel, show, unpeopled } = s;
  return (
    <>
      {section === 'regions' && multi.length > 0 && (
                <details className="levels" open={multi.length <= 4}>
                  <summary>
                    <span className="opt-label">{L('Nivel de detalle', 'Level of detail')}</span>
                    {multi.length > 4 && <small>{L(`${multi.length} países con varios niveles`, `${multi.length} countries with several levels`)}</small>}
                  </summary>
                  <ul>
                    {multi.map((c) => (
                      <li key={c.id}>
                        <span className="levels-name">
                          <Flag code={c.fl} size="sm" /> {nm(c.n)}
                        </span>
                        <Seg small label={L(`Nivel de ${nm(c.n)}`, `Level of ${nm(c.n)}`)} value={levelOf(c, levels).k} onChange={(k) => setLevel(c.id, k)} options={c.lv.map((l) => ({ value: l.k, label: `${capitalise(levelNoun(l).many)} · ${l.n}` }))} />
                      </li>
                    ))}
                  </ul>
                </details>
              )}
      {show.cities && (
                <>
                  <div className="opt">
                    <span className="opt-label">{L('Qué ciudades', 'Which cities')}</span>
                    <Seg
                      label={L('Qué ciudades', 'Which cities')}
                      value={opts.cityPick}
                      onChange={(cityPick) => set({ cityPick })}
                      options={[
                        { value: 'top', label: L('Las más pobladas', 'The largest') },
                        { value: 'caps', label: L('Capitales de país', 'National capitals'), title: L('Una por país: elige varios países o un continente', 'One per country: choose several countries or a continent') },
                        { value: 'regcaps', label: L('Capitales de región', 'Regional capitals') },
                      ]}
                    />
                  </div>
                  {opts.cityPick === 'top' && (
                    <div className="opt">
                      <span className="opt-label">{L('Cuántas', 'How many')}</span>
                      <Seg label={L('Cuántas ciudades', 'How many cities')} value={opts.cityCount} onChange={(cityCount) => set({ cityCount })} options={CITY_COUNTS.map((n) => ({ value: n as number, label: String(n) }))} />
                    </div>
                  )}
                </>
              )}
      {show.metric && (
                <div className="opt">
                  <span className="opt-label">{L('Cifra', 'Figure')}</span>
                  <Seg
                    label={L('Cifra', 'Figure')}
                    value={metric}
                    onChange={(metric) => set({ metric })}
                    options={COUNTRY_FIGS.map((id) => ({ value: id, label: figLabel(id), title: id === 'density' ? L(`Habitantes por ${areaUnit()}`, `People per ${areaUnit()}`) : isBookFig(id) ? figAbout(id) : undefined }))}
                  />
                  {isBookFig(metric) && (
                    <p className="opt-hint">
                      {figAbout(metric)}{' '}
                      {book?.y[metric]
                        ? L(`Cifras de The World Factbook, de ${book.y[metric]}: cada una dice su año.`, `Figures from The World Factbook, of ${book.y[metric]}: each says its year.`)
                        : L('Cifras de The World Factbook.', 'Figures from The World Factbook.')}
                      {figured < chosen.length &&
                        figured >= need &&
                        ` ${L(`La tienen ${nf(figured)} de los ${nf(chosen.length)} países elegidos: se juega con esos.`, `${nf(figured)} of the ${nf(chosen.length)} countries chosen have it: the game is played with those.`)}`}
                    </p>
                  )}
                </div>
              )}
      {show.regionFig && (
                <div className="opt">
                  <span className="opt-label">{L('Cifra', 'Figure')}</span>
                  {canPeople ? (
                    <>
                      <Seg
                        label={L('Cifra', 'Figure')}
                        value={regionFig}
                        onChange={(regionFig) => set({ regionFig })}
                        options={[
                          { value: 'area', label: L('Superficie', 'Area') },
                          { value: 'pop', label: L('Población', 'Population') },
                          { value: 'density', label: L('Densidad', 'Density'), title: L(`Habitantes por ${areaUnit()}`, `People per ${areaUnit()}`) },
                        ]}
                      />
                      {regionFig !== 'area' && <p className="opt-hint">{L(`Cifras de Wikidata, de ${peopleYears}: cada una dice su año.`, `Figures from Wikidata, of ${peopleYears}: each says its year.`)}</p>}
                    </>
                  ) : (
                    <p className="opt-hint">{L(`Se juega con la superficie: de ${unpeopled} no hay cifras de población de fiar.`, `Played by area: there are no population figures to rely on for ${unpeopled}.`)}</p>
                  )}
                </div>
              )}
      {show.countdown && (
                <div className="opt">
                  <span className="opt-label">{L('Tiempo', 'Time')}</span>
                  <Seg
                    label={L('Tiempo para rellenar el mapa', 'Time to fill the map in')}
                    value={COUNTDOWNS.includes(opts.countdown) ? opts.countdown : 0}
                    onChange={(countdown) => set({ countdown })}
                    options={COUNTDOWNS.map((secs) => ({ value: secs, label: secs ? L(`${secs / 60} min`, `${secs / 60} min`) : L('Sin límite', 'No limit') }))}
                  />
                  {opts.countdown > 0 && <p className="opt-hint">{L('Cuenta atrás: lo que no esté escrito cuando llegue a cero se queda en blanco.', 'A countdown: what is not written when it reaches zero stays blank.')}</p>}
                </div>
              )}
      {show.axis && (
                <div className="opt">
                  <span className="opt-label">{L('Orden', 'Order')}</span>
                  <Seg
                    label={L('En qué orden', 'In which order')}
                    value={opts.axis}
                    onChange={(axis) => set({ axis })}
                    options={[
                      { value: 'ns', label: L('De norte a sur', 'North to south') },
                      { value: 'we', label: L('De oeste a este', 'West to east') },
                    ]}
                  />
                  <p className="opt-hint">
                    {section === 'cities'
                      ? L('Cuenta dónde está cada ciudad.', 'What counts is where each city is.')
                      : L('Cuenta el centro de cada pieza: las que quedan casi a la misma altura no salen juntas.', 'What counts is the centre of each piece: those lying almost level are not dealt together.')}
                  </p>
                </div>
              )}
      {show.pinBy && (
                <div className="opt">
                  <span className="opt-label">{L('Te mostramos', 'You are shown')}</span>
                  <Seg
                    label={L('Qué se muestra', 'What is shown')}
                    value={opts.pinBy}
                    onChange={(pinBy) => set({ pinBy })}
                    options={[
                      { value: 'name', label: L('El nombre', 'The name') },
                      { value: 'capital', label: L('La capital', 'The capital') },
                      { value: 'flag', label: L('La bandera', 'The flag') },
                      { value: 'domain', label: L('El dominio', 'The domain'), title: L('Su dominio de internet: «.de»', 'Its internet domain: “.de”') },
                      { value: 'dial', label: L('El prefijo', 'The dialling code'), title: L('Su prefijo telefónico: «+49»', 'Its dialling code: “+49”') },
                    ]}
                  />
                  {fact && (
                    <p className="opt-hint">
                      {fact === 'domain'
                        ? L('Te damos un dominio de internet («.de») y señalas de qué país es.', 'You get an internet domain (“.de”) and pin the country it belongs to.')
                        : L('Te damos un prefijo telefónico («+49») y señalas de qué país es.', 'You get a dialling code (“+49”) and pin the country it belongs to.')}
                      {factAsked &&
                        factAsked.n > 0 &&
                        factAsked.n < factAsked.of &&
                        ` ${L(
                          `Se pregunta por ${nf(factAsked.n)} de los ${nf(factAsked.of)} países: los demás lo comparten con otro del mapa, o no lo tienen.`,
                          `${nf(factAsked.n)} of the ${nf(factAsked.of)} countries are asked: the others share theirs with another on the map, or have none.`,
                        )}`}
                    </p>
                  )}
                </div>
              )}
      {show.fact && fact && (
                <div className="opt">
                  <span className="opt-label">{L('Dato', 'Fact')}</span>
                  <Seg label={L('Qué dato se pregunta', 'Which fact is asked')} value={fact} onChange={(next: FactKind) => set({ fact: next })} options={FACT_KINDS.map((kind) => ({ value: kind, label: factName(kind) }))} />
                  <p className="opt-hint">
                    {fact === 'currency'
                      ? L('La moneda de cada país, por su nombre a secas: «dólar», «franco», «peso».', 'The currency of each country, by its plain name: “dollar”, “franc”, “peso”.')
                      : fact === 'language'
                        ? L('El idioma oficial de cada país. Donde hay varios, escribiendo vale cualquiera.', 'The official language of each country. Where there are several, any of them is right when typed.')
                        : fact === 'domain'
                          ? L('El dominio de internet de cada país: «.es», «.fr».', 'The internet domain of each country: “.es”, “.fr”.')
                          : L('El prefijo telefónico de cada país: «+34», «+33».', 'The dialling code of each country: “+34”, “+33”.')}
                    {factAsked &&
                      factAsked.n > 0 &&
                      factAsked.n < factAsked.of &&
                      ` ${
                        fact === 'currency' || fact === 'language'
                          ? L(
                              `Se pregunta de ${nf(factAsked.n)} de los ${nf(factAsked.of)} países: de los demás lo dice ya su nombre, o no lo tenemos.`,
                              `${nf(factAsked.n)} of the ${nf(factAsked.of)} countries are asked: the name of the others gives it away, or we do not have it.`,
                            )
                          : L(`Lo tienen ${nf(factAsked.n)} de los ${nf(factAsked.of)} países: se juega con esos.`, `${nf(factAsked.n)} of the ${nf(factAsked.of)} countries have one: the game is played with those.`)
                      }`}
                  </p>
                </div>
              )}
      {show.bearingAsk && (
                <div className="opt">
                  <span className="opt-label">{L('Pregunta', 'Question')}</span>
                  <Seg
                    label={L('Qué se pregunta', 'What is asked')}
                    value={opts.bearingAsk ?? 'both'}
                    onChange={(bearingAsk) => set({ bearingAsk })}
                    options={[
                      { value: 'both', label: L('Las dos cosas', 'Both') },
                      { value: 'dir', label: L('Rumbo', 'Bearing') },
                      { value: 'dist', label: L('Distancia', 'Distance') },
                    ]}
                  />
                  <p className="opt-hint">
                    {(opts.bearingAsk ?? 'both') === 'dir'
                      ? L('Hacia dónde queda cada sitio desde otro: norte, noreste, este…', 'Which way each place is from another: north, north-east, east…')
                      : opts.bearingAsk === 'dist'
                        ? L(`A cuántos ${distWord()} está cada sitio de otro, entre cuatro distancias.`, `How many ${distWord()} each place is from another, out of four distances.`)
                        : L('Una pregunta de rumbo y otra de distancia, por turnos.', 'A question about the bearing and one about the distance, in turn.')}
                  </p>
                </div>
              )}
      {show.routeRule && (
                <div className="opt">
                  <span className="opt-label">{L('Condición', 'Condition')}</span>
                  <Seg
                    label={L('Condición de la ruta', 'Condition of the route')}
                    value={routeRule}
                    onChange={(rule) => set({ routeRule: rule })}
                    options={[
                      { value: 'none', label: L('Ninguna', 'None') },
                      { value: 'avoid', label: L('Un cierre', 'A closure') },
                      { value: 'via', label: L('Una parada', 'A stop') },
                      { value: 'land', label: L('Solo por tierra', 'By land only') },
                    ]}
                  />
                  <p className="opt-hint">
                    {routeRule === 'avoid'
                      ? L('Una pieza del camino más corto está cerrada: hay que rodearla.', 'A piece on the shortest way is closed: you have to go around it.')
                      : routeRule === 'via'
                        ? L('Además de unir los dos extremos, la ruta tiene que llegar a una tercera pieza que queda a desmano.', 'As well as joining both ends, the route has to reach a third piece that is out of the way.')
                        : routeRule === 'land'
                          ? L(
                              'Las travesías cortas por mar no valen: solo cuentan las fronteras por tierra. Hace falta un mapa con travesías, como el del mundo.',
                              'The short sea crossings do not count: only land borders do. It takes a map with crossings, such as that of the world.',
                            )
                          : L('El camino más corto entre dos piezas, sin más.', 'The shortest way between two pieces, and nothing else.')}
                  </p>
                </div>
              )}
      {show.coordsAsk && (
                <div className="opt">
                  <span className="opt-label">{L('Pregunta', 'Question')}</span>
                  <Seg
                    label={L('Qué se pregunta', 'What is asked')}
                    value={opts.coordsAsk ?? 'mark'}
                    onChange={(coordsAsk) => set({ coordsAsk })}
                    options={[
                      { value: 'mark', label: L('Marcar el punto', 'Mark the point') },
                      { value: 'read', label: L('Leer el punto', 'Read the point') },
                    ]}
                  />
                  <p className="opt-hint">
                    {opts.coordsAsk === 'read'
                      ? L('El mapa marca un punto y eliges sus coordenadas entre cuatro.', 'The map marks a point and you choose its coordinates out of four.')
                      : L('Te damos las coordenadas y haces clic en el punto; cuenta lo cerca que caigas.', 'You get the coordinates and click on the point; how close you fall is what counts.')}
                  </p>
                </div>
              )}
    </>
  );
}
