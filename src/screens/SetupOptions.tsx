import { EmbedButton } from '../components/EmbedButton';
import { TaskButton } from '../components/TaskButton';
import { LESSON_SIZES, OLD, lessonOrder, lessonOrders, lessonSize } from '../games/lesson';
import { Flag, Seg, Toggle, capitalise } from '../components/ui';
import { levelOf } from '../lib/data';
import { duoRule } from '../lib/duo';
import { CITY_COUNTS } from '../lib/extra';
import { L, levelNoun, nm } from '../lib/i18n';
import { COUNTRY_FIGS, isBookFig } from '../lib/metricNames';
import { cardAskName, factName } from '../lib/modes';
import { CLOCKS, FACT_KINDS, LIVES, MADE_UP_MODES, PAIRS_MIN, PAIR_SIZES, TRIES, USUAL_RULES, embeddable, type PairSize } from '../lib/rules';
import { clockShort, clockText, livesText, rulesText, triesText } from '../lib/ruleset';
import { type LessonOrder } from '../lib/store';
import { nf } from '../lib/text';
import { areaUnit, distWord } from '../lib/units';
import type { FactKind } from '../lib/types';

import { CopyLink } from './SetupParts';
import { COUNTDOWNS } from './setupState';
import { figAbout, figLabel } from './setupFigures';

import type { SetupState } from './setupState';

/** The options of the game chosen: the step that asks what to tune, and the link to share the game as it is set. */
export function SetupOptions({ s }: { s: SetupState }) {
  const { active, anyOption, asked, book, canPeople, cardAsk, cardAsks, chosen, custom, def, duoOn, duoUi, exam, fact, factAsked, figured, finite, format, initials, initialsSample, isPhys, lengths, levels, listed, mapLink, mapUrl, meta, metric, multi, mute, need, noun, opts, paced, pairSize, peopleYears, problem, regionFig, routeRule, ruled, rules, set, setLevel, show, summary, typed, typeinsHref, unpeopled, section, world } = s;
  return (
          <section className="step">
            <h2>
              <span className="step-n">03</span> {L('Ajustes', 'Settings')}
            </h2>
            {!anyOption && !(section === 'regions' && multi.length > 0) && <p className="tip-line">{L(`«${def.name}» no necesita ajustes.`, `“${def.name}” needs no settings.`)}</p>}
            {def.id === 'listen' && !mute && (
              <p className="tip-line">
                {L(
                  'Los nombres los dice la voz de tu dispositivo: no se descarga ni se envía nada. Si no se oye, sube el volumen; «Ver el nombre» lo escribe, y cuenta como ayuda.',
                  'The names are said by the voice of your device: nothing is downloaded or sent. If you hear nothing, turn the volume up; “Show the name” writes it, and counts as help.',
                )}
              </p>
            )}
            <div className="options">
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
              {show.pairs && (
                <>
                  <div className="opt">
                    <span className="opt-label">{L('Parejas de', 'Pairs of')}</span>
                    <Seg
                      label={L('De qué son las parejas', 'What the pairs are made of')}
                      value={opts.pairOf === 'capital' ? 'capital' : 'flag'}
                      onChange={(pairOf) => set({ pairOf })}
                      options={[
                        { value: 'flag', label: L('Banderas', 'Flags') },
                        { value: 'capital', label: L('Capitales', 'Capitals') },
                      ]}
                    />
                    <p className="opt-hint">{opts.pairOf === 'capital' ? L('Cada capital, con su país.', 'Each capital with its country.') : L('Cada bandera, con el nombre de su país.', 'Each flag with the name of its country.')}</p>
                  </div>
                  <div className="opt">
                    <span className="opt-label">{L('Tamaño', 'Size')}</span>
                    <Seg
                      label={L('Número de cartas', 'Number of cards')}
                      value={pairSize}
                      onChange={(pairs: PairSize) => set({ pairs })}
                      options={PAIR_SIZES.map((n, i) => ({ value: n, label: i === 0 ? L(`${n * 2} cartas`, `${n * 2} cards`) : String(n * 2) }))}
                    />
                    {chosen.length >= PAIRS_MIN && chosen.length < pairSize && (
                      <p className="opt-hint">{L(`Con ${nf(chosen.length)} países salen ${nf(chosen.length * 2)} cartas.`, `With ${nf(chosen.length)} countries there are ${nf(chosen.length * 2)} cards.`)}</p>
                    )}
                  </div>
                </>
              )}
              {show.cardAsk && (
                <div className="opt">
                  <span className="opt-label">{L('Pregunta', 'Question')}</span>
                  <Seg
                    label={L('Qué pregunta cada tarjeta', 'What each card asks')}
                    value={cardAsk}
                    onChange={(v) => set({ cardAsk: v })}
                    options={cardAsks.map((value) => ({
                      value,
                      label: cardAskName(value),
                    }))}
                  />
                  <p className="opt-hint">
                    {cardAsk === 'name'
                      ? L('Se ilumina en el mapa y piensas su nombre.', 'It lights up on the map and you think of its name.')
                      : cardAsk === 'where'
                        ? L('Lees el nombre y piensas dónde está; al darle la vuelta, el mapa te lo enseña.', 'You read the name and think where it is; turned over, the map shows you.')
                        : cardAsk === 'capital'
                          ? L('Lees el nombre y piensas su capital.', 'You read the name and think of its capital.')
                          : L('Ves la bandera y piensas de qué país es.', 'You see the flag and think which country it belongs to.')}{' '}
                    {L('Nadie te corrige: tú dices si lo sabías.', 'Nobody marks you: you say whether you knew it.')}
                  </p>
                </div>
              )}
              {show.flagLook && (
                <div className="opt">
                  <span className="opt-label">{L('Banderas', 'Flags')}</span>
                  <Seg
                    label={L('Cómo se ven las banderas', 'How the flags are shown')}
                    value={opts.flagLook ?? 'plain'}
                    onChange={(flagLook) => set({ flagLook })}
                    options={[
                      { value: 'plain', label: L('Tal cual', 'As they are') },
                      { value: 'grey', label: L('En gris', 'In grey'), title: L('Más difícil: sin sus colores', 'Harder: without their colours') },
                      { value: 'blur', label: L('Desenfocadas', 'Out of focus'), title: L('Más difícil: solo las manchas de color', 'Harder: only the patches of colour') },
                    ]}
                  />
                  {(opts.flagLook ?? 'plain') !== 'plain' && (
                    <p className="opt-hint">
                      {opts.flagLook === 'grey'
                        ? L('Sin colores, una bandera se reconoce por su dibujo. Al responder la ves como es.', 'Without colours, a flag is known by its design. Once you answer you see it as it is.')
                        : L('Desenfocada, una bandera se reconoce por sus colores y dónde van; si escribes la respuesta, se aclara un poco con cada intento. Al responder la ves como es.', 'Out of focus, a flag is known by its colours and where they go; if you type the answer, it clears a little with each try. Once you answer you see it as it is.')}
                    </p>
                  )}
                </div>
              )}
              {show.format && (
                <div className="opt">
                  <span className="opt-label">{L('Formato', 'Format')}</span>
                  <Seg
                    label={L('Formato de la partida', 'Format of the game')}
                    value={opts.format}
                    onChange={(format) => set({ format })}
                    options={[
                      { value: 'normal', label: L('Normal', 'Standard') },
                      { value: 'timed', label: L('Contrarreloj', 'Time attack'), title: L(`Todas las que puedas en ${clockText(asked.clock)}`, `As many as you can in ${clockText(asked.clock)}`) },
                      { value: 'lives', label: L('Supervivencia', 'Survival'), title: L('Hasta que te quedes sin vidas', 'Until you run out of lives') },
                      { value: 'exam', label: L('Examen', 'Exam'), title: L('Sin pistas ni corrección hasta el final', 'No hints and no marking until the end') },
                      { value: 'duo', label: L('Dos jugadores', 'Two players'), title: L('Por turnos, en este dispositivo', 'By turns, on this device') },
                    ]}
                  />
                  {(paced || exam || duoOn) && (
                    <p className="opt-hint">
                      {duoOn
                        ? `${L('Dos personas con este dispositivo.', 'Two people with this device.')} ${duoRule()} ${L('Lo que se falla no vuelve a salir, y la partida no cuenta para tu progreso.', 'What is missed does not come up again, and the game does not count towards your progress.')}`
                        : exam
                        ? L(
                            'Como un examen: un intento por pregunta, sin pistas y sin saber si aciertas hasta entregarlo. Al final, la nota sobre 10 y la corrección, con lo que respondiste en cada fallo.',
                            'Like an exam: one try per question, no hints and no telling whether you are right until you hand it in. At the end, a mark out of 10 and the marking, with what you answered where you were wrong.',
                          )
                        : opts.format === 'timed'
                        ? L(
                            `${capitalise(clockText(rules.clock))}, un intento por pregunta y sin pistas. Se guarda tu récord en cada mapa, uno por cada duración.`,
                            `${capitalise(clockText(rules.clock))}, one try per question and no hints. Your record on each map is kept, one for each length.`,
                          )
                        : L(
                            `${capitalise(livesText(rules.lives))}: ${rules.lives === 1 ? 'el primer fallo termina la partida' : 'cada fallo quita una'}. Un intento por pregunta y sin pistas. Se guarda tu récord en cada mapa, uno por cada número de vidas.`,
                            `${capitalise(livesText(rules.lives))}: ${rules.lives === 1 ? 'the first miss ends the game' : 'each miss takes one'}. One try per question and no hints. Your record on each map is kept, one for each number of lives.`,
                          )}
                    </p>
                  )}
                  {duoOn && duoUi && <duoUi.DuoNames />}
                </div>
              )}
              {show.lesson && section !== 'pops' && (
                <>
                  <div className="opt">
                    <span className="opt-label">{L('Piezas por lección', 'Pieces per lesson')}</span>
                    <Seg
                      label={L('Cuántas piezas nuevas trae cada lección', 'How many new pieces each lesson brings')}
                      value={lessonSize(opts.lessonSize)}
                      onChange={(n) => set({ lessonSize: n })}
                      options={LESSON_SIZES.map((n) => ({ value: n, label: String(n) }))}
                    />
                    <p className="opt-hint">
                      {L(
                        `Cada lección son unas ${lessonSize(opts.lessonSize) * 2 + Math.min(lessonSize(opts.lessonSize), OLD) + OLD} preguntas: dónde está y cómo se llama cada pieza nueva, y un repaso con las anteriores.`,
                        `Each lesson is about ${lessonSize(opts.lessonSize) * 2 + Math.min(lessonSize(opts.lessonSize), OLD) + OLD} questions: where each new piece is and what it is called, and a round with the earlier ones.`,
                      )}
                    </p>
                  </div>
                  <div className="opt">
                    <span className="opt-label">{L('Orden', 'Order')}</span>
                    <Seg
                      label={L('En qué orden llegan las piezas nuevas', 'The order the new pieces come in')}
                      value={lessonOrder(section, opts.lessonOrder)}
                      onChange={(order) => set({ lessonOrder: order })}
                      options={lessonOrders(section).map((value: LessonOrder) => ({
                        value,
                        label: value === 'near' ? L('Por zonas', 'By area') : value === 'abc' ? L('Alfabético', 'Alphabetical') : section === 'cities' ? L('Por habitantes', 'By population') : L('Por tamaño', 'By size'),
                      }))}
                    />
                    <p className="opt-hint">
                      {lessonOrder(section, opts.lessonOrder) === 'near'
                        ? L('Cada lección es un rincón del mapa: una pieza y las que tiene alrededor.', 'Each lesson is one corner of the map: a piece and the ones around it.')
                        : lessonOrder(section, opts.lessonOrder) === 'abc'
                          ? L('Por sus nombres, como en una lista: cada lección salta de un lado a otro del mapa.', 'By their names, as in a list: each lesson jumps from one side of the map to the other.')
                          : section === 'cities'
                            ? L('Primero las ciudades con más habitantes.', 'The cities with the most people first.')
                            : L('Primero las más grandes, que son las más fáciles de encontrar.', 'The largest first, which are the easiest to find.')}
                    </p>
                  </div>
                </>
              )}
              {show.answer && (
                <div className="opt">
                  <span className="opt-label">{L('Respuesta', 'Answer')}</span>
                  <Seg
                    label={L('Forma de responder', 'How to answer')}
                    value={opts.answer}
                    onChange={(answer) => set({ answer })}
                    options={[
                      { value: 'choice', label: L('Cuatro opciones', 'Four options'), title: L('Más fácil: reconocer', 'Easier: recognise') },
                      { value: 'type', label: L('Escribir', 'Type it'), title: L('Más difícil: recordar', 'Harder: recall') },
                    ]}
                  />
                  {typed && def.id === 'fact' && (
                    <p className="opt-hint">
                      {fact === 'domain'
                        ? L('Con su punto o sin él: «.es» y «es» valen lo mismo.', 'With its dot or without it: “.es” and “es” are the same.')
                        : fact === 'dial'
                          ? L('Con el signo más o sin él: «+34» y «34» valen lo mismo.', 'With the plus sign or without it: “+34” and “34” are the same.')
                          : L('No importan tildes ni mayúsculas, y vale también el nombre en inglés.', 'Accents and capitals do not matter, and the name in Spanish is taken too.')}
                    </p>
                  )}
                  {typed && def.id !== 'fact' && (
                    <p className="opt-hint">
                      {listed
                        ? L(
                            `No importan tildes ni mayúsculas, y cada región vale también por sus abreviaturas y variantes${initialsSample}.`,
                            `Accents and capitals do not matter, and each region also answers to its short forms and variants${initialsSample}.`,
                          )
                        : initials
                          ? L(
                              `No importan tildes ni mayúsculas, y un nombre de varias palabras vale por sus siglas${initialsSample}.`,
                              `Accents and capitals do not matter, and a name of several words can be typed by its initials${initialsSample}.`,
                            )
                          : L('No importan tildes ni mayúsculas.', 'Accents and capitals do not matter.')}{' '}
                      <a href={typeinsHref}>{L('Elegir abreviaturas', 'Choose short forms')}</a>
                    </p>
                  )}
                </div>
              )}
              {show.length && (
                <div className="opt">
                  <span className="opt-label">{L('Preguntas', 'Questions')}</span>
                  <Seg
                    label={L('Número de preguntas', 'Number of questions')}
                    // "All" is twenty questions where they are made up as the game goes.
                    value={finite && opts.length === 'endless' ? 'all' : MADE_UP_MODES.includes(def.id) && opts.length === 'all' ? 20 : opts.length}
                    onChange={(length) => set({ length })}
                    options={lengths}
                  />
                </div>
              )}
              {ruled.length > 0 && (
                <div className="opt">
                  <span className="opt-label">{L('Reglas', 'Rules')}</span>
                  {ruled.includes('tries') && (
                    <Seg label={L('Intentos por pregunta', 'Tries per question')} value={asked.tries} onChange={(tries) => set({ tries })} options={TRIES.map((n) => ({ value: n, label: triesText(n) }))} />
                  )}
                  {ruled.includes('clock') && (
                    <Seg label={L('Duración de la contrarreloj', 'Length of the time attack')} value={asked.clock} onChange={(clock) => set({ clock })} options={CLOCKS.map((n) => ({ value: n, label: clockShort(n), title: clockText(n) }))} />
                  )}
                  {ruled.includes('lives') && (
                    <Seg label={L('Vidas de la supervivencia', 'Lives of the survival')} value={asked.lives} onChange={(lives) => set({ lives })} options={LIVES.map((n) => ({ value: n, label: livesText(n) }))} />
                  )}
                  {ruled.includes('hints') && (
                    <Toggle
                      checked={asked.hints}
                      onChange={(hints) => set({ hints })}
                      hint={
                        asked.hints
                          ? L('Puedes pedir pistas; una respuesta con pista cuenta como dada con ayuda.', 'You can ask for hints; an answer with a hint counts as given with help.')
                          : L('Sin el botón de pista ni el menú de otras pistas.', 'Without the hint button and the menu of other hints.')
                      }
                    >
                      {L('Pistas', 'Hints')}
                    </Toggle>
                  )}
                  {/* Rules that are not the usual ones are said, with the way back: they stay as they are left, and a game that is harder than it was would not say why. */}
                  {custom && (
                    <p className="opt-hint rules-custom">
                      {L(`Reglas a medida: ${rulesText(rules)}.`, `Custom rules: ${rulesText(rules)}.`)}{' '}
                      <button type="button" className="link" onClick={() => set(Object.fromEntries(ruled.map((rule) => [rule, USUAL_RULES[rule]])))}>
                        {L('Volver a las de siempre', 'Back to the usual ones')}
                      </button>
                    </p>
                  )}
                </div>
              )}
              {show.suggest && (
                <Toggle checked={opts.suggest} onChange={(suggest) => set({ suggest })} hint={L('Más fácil: eliges de una lista mientras escribes.', 'Easier: you pick from a list while typing.')}>
                  {L('Sugerencias al escribir', 'Suggestions while typing')}
                </Toggle>
              )}
              {show.turned && (
                <Toggle checked={!!opts.turned} onChange={(turned) => set({ turned })} hint={L('Más difícil: cada silueta sale girada, sin el norte arriba.', 'Harder: every outline comes turned, without north at the top.')}>
                  {L('Siluetas giradas', 'Turned outlines')}
                </Toggle>
              )}
              {show.labels && (
                <Toggle checked={opts.labels} onChange={(v) => set({ labels: v })} hint={L('Lo que vas resolviendo queda rotulado en el mapa.', 'What you solve stays labelled on the map.')}>
                  {L('Dejar los nombres en el mapa', 'Keep the names on the map')}
                </Toggle>
              )}
              {show.blind && (
                <Toggle checked={opts.blind} onChange={(blind) => set({ blind })} hint={L('Sin fronteras interiores hasta que aciertas: solo para valientes.', 'No inner borders until you get them right: for the brave only.')}>
                  {L('Mapa sin fronteras', 'Map without borders')}
                </Toggle>
              )}
              {show.wiki && (
                <Toggle
                  checked={opts.wiki}
                  onChange={(wiki) => set({ wiki })}
                  hint={
                    def.id === 'explore'
                      ? L('Dos líneas y una foto de Wikipedia de lo que toques. Necesita conexión.', 'Two lines and a picture from Wikipedia about whatever you tap. Needs a connection.')
                      : L('Al fallar, dos líneas y una foto de Wikipedia sobre la respuesta. Necesita conexión.', 'After a miss, two lines and a picture from Wikipedia about the answer. Needs a connection.')
                  }
                >
                  {def.id === 'explore' ? L('Ficha de Wikipedia', 'Wikipedia card') : L('Ficha de Wikipedia al fallar', 'Wikipedia card after a miss')}
                </Toggle>
              )}
            </div>
            {!active && (isPhys || chosen.length > 0) && (
              <CopyLink
                url={mapUrl}
                what={`${meta.name} · ${summary} · ${def.name}`}
                // What cannot be played (too few countries for the game) is not offered for another page; nor is a sheet to print.
                more={embeddable(def.id) && !problem ? <EmbedButton small source={{ section, link: mapLink }} opts={opts} what={`${section === 'regions' ? `${summary} · ${noun[1]}` : summary} · ${def.name}`} /> : undefined}
                // Homework is a game of questions that one player does (lib/task.ts).
                task={show.format && format !== 'duo' && !problem ? <TaskButton small source={{ section, link: mapLink }} opts={opts} world={world} /> : undefined}
              />
            )}
          </section>
  );
}
