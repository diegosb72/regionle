/**
 * The panel of a question game: the verdict of the last answer, the hints and the box where the answer is typed or chosen.
 */
import { ArrowRight, ChevronDown, Flag as FlagIcon, Lightbulb, MapPin } from 'lucide-react';
import { AnswerInput } from '../components/AnswerInput';
import { Flag } from '../components/ui';
import { isDigits } from '../lib/hints';
import { L } from '../lib/i18n';
import { cx, hintMax, letterHint } from '../lib/text';
import { Verdict } from './common';
import type { ReactNode } from 'react';
import type { QuizView } from './quizView';

export function renderPanel(v: QuizView & { question: ReactNode }) {
  const {
    s, mode, told, clicky, item, box, asking, duo, duoUi, players, whose, duoLate, question,
    kinds, help, theOne, exam, maxTries, left, typed, choices, picked, onChoice, answerOf,
    onSubmit, suggest, shake, mustType, one, lettersShown, answer, note, opts, format,
    spent, ownHint, hint, showMap, voiced, offer, sole, more, labelOf, setHelp, shut,
    giveUp, next, dispatch,
  } = v;
  const verdictTitle =
    s.last === 'ok' ? (
      mode === 'pin' ? (
        L('¡Correcto!', 'Correct!')
      ) : (
        <>
          {mode === 'puzzle' ? L('¡Encaja!', 'It fits!') : L('¡Correcto!', 'Correct!')} <b>{told}</b>
        </>
      )
    ) : s.last === 'warn' ? (
      <>
        {L('Bien, con ayuda:', 'Right, with help:')} <b>{told}</b>
      </>
    ) : clicky ? (
      <>
        {L('Era aquí:', 'It was here:')} <b>{item?.name}</b>
      </>
    ) : (
      <>
        {L('Era', 'It was')} <b>{told}</b>
      </>
    );

  return (
    <div className="q" ref={box}>
      {s.round === 2 && <p className="q-round">{L(`Repaso de fallos · quedan ${s.queue.length + (asking ? 1 : 0)}`, `Reviewing misses · ${s.queue.length + (asking ? 1 : 0)} left`)}</p>}
      {duo && (duoUi ? <duoUi.DuoTurn names={players} who={whose} /> : duoLate && <p role="status">{L(`Turno de ${players[whose]}`, `${players[whose]}’s turn`)}</p>)}
      <div className="q-prompt">{question}</div>

      {/* Said aloud to whoever does not see them: the region is there, empty, before the first one comes. */}
      {asking && kinds.length > 0 && (
        <div className="q-said" aria-live="polite" tabIndex={-1}>
          {help.said.length > 0 && (
            <ul className="q-hints" aria-label={L('Pistas dadas', 'Hints given')}>
              {help.said.map((h) => (
                <li key={h.kind}>
                  <Lightbulb size={14} aria-hidden="true" />
                  <span>
                    {h.text}
                    {h.flag && <Flag code={h.flag} size="md" className="q-hint-flag" />}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {asking && clicky && (
        <p className="q-how">
          <MapPin size={15} aria-hidden="true" /> {mode === 'puzzle' ? L('Haz clic en su sitio en el mapa.', 'Click where it goes on the map.') : L(`Haz clic en ${theOne}.`, `Click ${theOne}.`)}{' '}
          {/* In an exam every question has its one try: counting it down to nothing would say nothing. */}
          {exam ? L('El primer clic es tu respuesta.', 'Your first click is your answer.') : maxTries === 1 ? L('Solo hay un intento.', 'There is only one try.') : left(maxTries - s.tries)}
        </p>
      )}

      {!clicky && !typed && (
        <div className="choices" tabIndex={-1}>
          {choices.map((c, i) => {
            const isRight = !asking && c.id === item?.id;
            const isWrong = !asking && c.id === picked;
            /** Taken away by a hint: it stays where it was, struck out, so that the other two do not jump. */
            const out = asking && help.cut.includes(c.id);
            return (
              <button key={c.id} type="button" className={cx('choice', isRight && 'right', isWrong && 'wrong', out && 'out')} disabled={!asking || out} onClick={() => onChoice(c.id)}>
                <kbd>{i + 1}</kbd>
                <span>{answerOf(c)}</span>
              </button>
            );
          })}
        </div>
      )}

      {typed && asking && (
        <>
          <AnswerInput
            label={L('Tu respuesta', 'Your answer')}
            placeholder={mode === 'capital' ? L('Escribe la capital…', 'Type the capital…') : mode === 'parent' || mode === 'fact' ? L('Escribe tu respuesta…', 'Type your answer…') : L(`Escribe ${theOne}…`, `Type ${theOne}…`)}
            onSubmit={onSubmit}
            suggest={suggest}
            shake={shake}
            // Emptied with the question itself, not by what tidies up after it: in an exam the field stays where it
            // is from one question to the next, and what is typed at once is the answer to the new one.
            clear={s.n}
          />
          {mustType && s.asked === 0 && s.tries === 0 && s.hints === 0 && (
            <p className="q-note">
              {mode === 'fact'
                ? L('Aquí la respuesta se escribe: este mapa no da cuatro respuestas distintas entre las que elegir.', 'Here the answer is typed: this map does not give four different answers to choose from.')
                : L(
                    `Aquí la respuesta se escribe: entre cuatro opciones, las demás capitales se llaman como su ${one} y dejarían la buena a la vista.`,
                    `Here the answer is typed: among four options, the other capitals are named after their ${one} and would leave the right one in plain sight.`,
                  )}
            </p>
          )}
          {(lettersShown > 0 || help.used.includes('count')) && <p className="q-letters">{letterHint(answer, lettersShown)}</p>}
        </>
      )}

      {asking && note && (
        <p className="q-note" role="status">
          {note}
          {typed && !exam && ` ${left(maxTries - s.tries)}`}
        </p>
      )}

      {!asking && s.last && (
        <Verdict res={s.last} title={verdictTitle} item={item} wiki={opts.wiki && format !== 'timed'} say={told}>
          {s.phase === 'reveal' && <p className="q-how">{L(`Haz clic en ${theOne} que parpadea para seguir.`, `Click the blinking ${one} to go on.`)}</p>}
          {spent && <p className="q-how">{L('Te has quedado sin vidas.', 'You are out of lives.')}</p>}
          {duo && duoUi && <duoUi.DuoGain names={players} who={whose} res={s.last} last={s.asked >= s.total} />}
        </Verdict>
      )}

      <div className="q-actions">
        {asking ? (
          <>
            {ownHint && (
              <button type="button" className="btn btn-sm" onClick={hint} disabled={clicky ? help.main > 0 : mode === 'outline' && !typed ? showMap : help.main >= hintMax(answer)}>
                <Lightbulb size={15} aria-hidden="true" />
                {voiced ? L('Ver el nombre', 'Show the name') : clicky ? L('Pista', 'Hint') : mode === 'outline' && (!showMap || !typed) ? L('Ver en el mapa', 'Show on the map') : isDigits(answer) ? L('Una cifra', 'A digit') : L('Una letra', 'A letter')}
              </button>
            )}
            {offer.length > 0 && sole && (
              <button type="button" className="btn btn-sm q-more-btn" onClick={() => more(sole)}>
                {!ownHint && <Lightbulb size={15} aria-hidden="true" />}
                {labelOf(sole)}
              </button>
            )}
            {offer.length > 0 && !sole && (
              <button type="button" className={cx('btn btn-sm q-more-btn', help.open && 'on')} aria-expanded={help.open} aria-controls="q-more" onClick={() => setHelp((h) => ({ ...h, open: !h.open }))} onKeyDown={shut}>
                {!ownHint && <Lightbulb size={15} aria-hidden="true" />}
                {ownHint ? L('Otra pista', 'Another hint') : L('Pista', 'Hint')}
                <ChevronDown size={14} aria-hidden="true" />
              </button>
            )}
            <button type="button" className="btn btn-sm" onClick={giveUp}>
              {exam ? L('Dejar en blanco', 'Leave it blank') : L('No lo sé', "I don't know")}
            </button>
          </>
        ) : (
          <button type="button" className="btn btn-primary" onClick={next} autoFocus={s.last !== 'ok'}>
            {spent ? L('Ver resultado', 'See the result') : L('Siguiente', 'Next')}
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        )}
        <button type="button" className="btn btn-sm btn-ghost q-end" onClick={() => dispatch({ type: 'finish' })}>
          <FlagIcon size={15} aria-hidden="true" />
          {exam ? L('Entregar', 'Hand in') : L('Terminar', 'Finish')}
        </button>
      </div>

      {asking && help.open && !sole && offer.length > 0 && (
        <div className="q-more" id="q-more" role="group" aria-label={L('Otras pistas', 'Other hints')} onKeyDown={shut}>
          {offer.map((k) => (
            <button key={k} type="button" className="chip" onClick={() => more(k)}>
              {labelOf(k)}
            </button>
          ))}
          <p>{L('Con cualquiera de ellas la respuesta cuenta como dada con ayuda.', 'With any of them the answer counts as given with help.')}</p>
        </div>
      )}
    </div>
  );
}
