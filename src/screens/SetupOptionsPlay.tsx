/**
 * The options of how it is played: the pairs, the cards, the flags, the format, the lesson, the answer, the length and the rules.
 */

import { LESSON_SIZES, OLD, lessonOrder, lessonOrders, lessonSize } from '../games/lesson';
import { Seg, Toggle, capitalise } from '../components/ui';

import { duoRule } from '../lib/duo';

import { L } from '../lib/i18n';

import { cardAskName } from '../lib/modes';
import { CLOCKS, LIVES, MADE_UP_MODES, PAIRS_MIN, PAIR_SIZES, TRIES, USUAL_RULES, type PairSize } from '../lib/rules';
import { clockShort, clockText, livesText, rulesText, triesText } from '../lib/ruleset';
import { type LessonOrder } from '../lib/store';
import { nf } from '../lib/text';

import type { SetupState } from './setupState';

export function SetupOptionsPlay({ s }: { s: SetupState }) {
  const { asked, cardAsk, cardAsks, chosen, custom, def, duoOn, duoUi, exam, fact, finite, initials, initialsSample, lengths, listed, opts, paced, pairSize, ruled, rules, section, set, show, typed, typeinsHref } = s;
  return (
    <>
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
    </>
  );
}
