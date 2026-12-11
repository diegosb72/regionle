/**
 * Question-by-question games: pin on the map (by its written name or by ear), jigsaw, identify, outline,
 * capitals, flags, one thing said of each country (its currency, its language…), what each piece belongs to,
 * and the medley that deals the others by turns.
 */
import { ArrowRight, ChevronDown, Flag as FlagIcon, Heart, Lightbulb, MapPin, Timer } from 'lucide-react';
import { type CSSProperties } from 'react';
import { AnswerInput } from '../components/AnswerInput';
import { ChallengeBox } from '../components/ChallengeBox';
import { MapView } from '../components/MapView';
import { SpeakButton } from '../components/Speak';
import { Flag } from '../components/ui';
import { datedNote } from '../lib/dated';
import { otherOf, tally, verdictOf, whoOf, type Who } from '../lib/duo';
import { halve, hintLabel, hintOf, isDigits, type HintKind } from '../lib/hints';
import { L, nm } from '../lib/i18n';
import { MODE_NAME, formatName } from '../lib/modes';
import { clockText, customRules, rulesText } from '../lib/ruleset';
import { isDated, type FlagLook } from '../lib/store';
import type { Places } from '../lib/sets';
import { cx, fmtTime, hintMax, letterHint, mulberry32, nf } from '../lib/text';
import type { Item, Res } from '../lib/types';
import { GameShell, Hud, Results, Verdict, type GameProps, type ResultRow } from './common';
import { FLAG_BLUR, gradeOf, scoreOf } from './quiz';
import './quiz.css';
import { useQuizGame, NO_GHOST, UNDATED } from './quizGameState';

export function QuizGame(props: GameProps & { places?: Places }) {
  const { about, answerOf, box, byEar, choices, clicky, dispatch, duo, duoLate, duoUi, ended, exam, fact, facts, fem, first, flash, format, ghostEnd, ghosts, giveUp, given, help, hidden, hint, homework, item, kept, kinds, labels, left, lettersShown, limit, lives, map, mark, maxTries, medley, mode, modeOf, ms, mustType, next, note, onChoice, onPick, onSubmit, one, opts, outlinePath, paced, paint, picked, piece, pinBy, pinned, players, plays, racing, retired, rival, rules, s, saidOf, seed, setHelp, several, shake, showMap, spent, subtitle, suggest, tallied, theOne, timeLeft, title, trace, typed, unaided, voiced, waysOf } = useQuizGame(props);
  const { cfg, deck, onAgain, onExit, places } = props;

  const stage = (
    <>
      <MapView
        ref={map}
        deck={deck}
        paint={paint}
        // Only while a question is open: after it, Enter on the map is "next", not an answer.
        pickable={clicky && s.phase === 'ask'}
        // After a miss the answer blinks and a click on it goes on: it has to look like it can be clicked.
        pressable={clicky && s.phase === 'reveal'}
        onPick={onPick}
        labels={labels}
        pinned={pinned}
        flash={flash}
        blind={mode === 'puzzle' && !ended}
        tip={(id) => (ended || (!exam && s.marks[id] && !hidden.has(id)) ? deck.byId.get(id)?.name : null)}
      />
      {mode === 'outline' && item && !ended && s.phase === 'ask' && !showMap && (
        <div className="outline-stage">
          <svg viewBox="0 0 400 400" role="img" aria-label={L('Silueta que hay que reconocer', 'Outline to recognise')}>
            <path d={outlinePath} />
          </svg>
        </div>
      )}
    </>
  );

  if (ended) {
    /** The marking of an exam: the answer where the name of the piece is not it, and what was answered where it was wrong. */
    const marking = (it: Item, res: Res): string | undefined => {
      const m = modeOf(it);
      const said = given.current[it.id];
      const parts = [
        // A medley says how each piece was asked about.
        medley ? MODE_NAME[m] : '',
        // What is said of a country is what its game is about: it is read beside each one, whatever the format.
        m === 'fact' || ((exam || medley) && (m === 'capital' || m === 'parent')) ? answerOf(it, m) : '',
        !exam || res !== 'bad' ? '' : !said ? L('en blanco', 'left blank') : waysOf(m).clicky ? L(`señalaste ${said}`, `you picked ${said}`) : L(`respondiste «${said}»`, `you answered “${said}”`),
      ];
      return parts.filter(Boolean).join(' · ') || undefined;
    };
    // In a game of two the order matters: it says whose each answer was.
    const rows: ResultRow[] = (duo ? plays : Object.entries(s.results)).map(([id, res]) => ({ item: deck.byId.get(id)!, res, note: marking(deck.byId.get(id)!, res) }));
    const score = scoreOf(s.ok, s.warn, s.asked);
    const hits = s.ok + s.warn;
    const grade = gradeOf(s.ok, s.total);
    const blank = Number.isFinite(s.total) ? s.total - s.asked : 0;
    /** The paced format as its record is told of: with its rule when it is not the usual one ("contrarreloj de 2 minutos"). */
    const paceName = `${formatName(format).toLowerCase()}${customRules(rules) ? L(` de ${rulesText(rules)}`, ` of ${rulesText(rules)}`) : ''}`;
    /** Played against the ghost to the end: who won is what the results open with, and the ghost's figures come under it. */
    const duel = rows.length && ghostEnd?.other && (ghostEnd.how === 'won' || ghostEnd.how === 'lost' || ghostEnd.how === 'tie') ? { how: ghostEnd.how, ghost: ghostEnd.other } : null;
    /** A game of two answered to its end; one ended before that is settled by its whole rounds, and nobody wins it. */
    const duoDone = s.asked >= s.total;
    /** Another game of two: the one who went second opens it. */
    const duoAgain = () => onAgain({ only: cfg.only, list: cfg.list, duo: { first: otherOf(first) } });
    /** What the result of a game of two says first, for when what draws it has not come. */
    const duoSaid = duo && rows.length ? verdictOf(players, tally(plays.map((p) => p[1]), first, true), duoDone) : null;
    if (duo && duoUi && rows.length)
      return (
        <GameShell
          title={title}
          subtitle={subtitle}
          onExit={onExit}
          hud={<Hud ms={ms} />}
          stage={stage}
          panel={<duoUi.DuoResults names={players} rows={rows} first={first} done={duoDone} several={several} onAgain={duoAgain} onExit={onExit} />}
        />
      );
    return (
      <GameShell
        title={title}
        subtitle={subtitle}
        onExit={onExit}
        hud={<Hud ms={ms} />}
        stage={stage}
        panel={
          <Results
            title={
              !rows.length
                ? L('Sin preguntas', 'No questions')
                : duoSaid
                  ? duoSaid.title
                : duel
                  ? duel.how === 'won'
                    ? L('¡Has ganado a tu fantasma!', 'You beat your ghost!')
                    : duel.how === 'lost'
                      ? L('Gana tu fantasma', 'Your ghost wins')
                      : L('Empate con tu fantasma', 'A tie with your ghost')
                : exam
                  ? L(`Nota: ${nf(grade, 1)}`, `Mark: ${nf(grade, 1)} out of 10`)
                  : paced
                  ? L(`${hits} ${hits === 1 ? 'acierto' : 'aciertos'}${format === 'timed' ? ` en ${clockText(rules.clock)}` : ''}`, `${hits} right${format === 'timed' ? ` in ${clockText(rules.clock)}` : ''}`)
                  : s.bad === 0 && s.warn === 0
                    ? L('¡Pleno!', 'Full marks!')
                    : s.bad === 0
                      ? L('¡Muy bien!', 'Well done!')
                      : L('Partida terminada', 'Game over')
            }
            note={
              kept != null && rows.length
                ? datedNote(subtitle, cfg, kept, score)
                : duoSaid
                ? duoSaid.note
                : duel
                ? L(`Tu fantasma: ${duel.ghost.score}\u00a0% en ${fmtTime(duel.ghost.ms)}.`, `Your ghost: ${duel.ghost.score}% in ${fmtTime(duel.ghost.ms)}.`)
                : !rows.length && retired.length
                ? L(
                    `Lo que tocaba repasar eran capitales que se llaman como su ${one}: ya no se preguntan, así que salen del repaso.`,
                    `What was due were capitals named after their ${one}: they are no longer asked, so they leave the review.`,
                  )
                : exam && rows.length
                  ? [
                      blank > 0
                        ? L(
                            `Entregaste con ${nf(blank)} ${blank === 1 ? 'pregunta' : 'preguntas'} sin responder, que ${blank === 1 ? 'cuenta' : 'cuentan'} como en blanco.`,
                            `You handed it in with ${nf(blank)} ${blank === 1 ? 'question' : 'questions'} unanswered, which ${blank === 1 ? 'counts' : 'count'} as left blank.`,
                          )
                        : L(`${nf(s.ok)} de ${nf(s.total)} bien.`, `${nf(s.ok)} of ${nf(s.total)} right.`),
                      mark === 'new'
                        ? L('Es tu mejor nota en este mapa.', 'It is your best mark on this map.')
                        : typeof mark === 'number'
                          ? L(`Tu mejor nota en este mapa: ${nf(mark / 10, 1)}.`, `Your best mark on this map: ${nf(mark / 10, 1)}.`)
                          : '',
                    ]
                      .filter(Boolean)
                      .join(' ')
                : !paced || !rows.length
                ? undefined
                : mark === 'new'
                  ? L(`Nuevo récord de ${paceName} en este mapa.`, `New ${paceName} record on this map.`)
                  : typeof mark === 'number'
                    ? L(`Tu récord de ${paceName} en este mapa: ${mark}.`, `Your ${paceName} record on this map: ${mark}.`)
                    : undefined
            }
            deck={deck}
            rows={rows}
            // An exam is marked over all its questions: the ones not reached count with the misses.
            counts={exam && rows.length ? { ok: s.ok, warn: 0, bad: s.total - s.ok } : undefined}
            ms={ms}
            stats={[{ label: L('Mejor racha', 'Best streak'), value: s.bestStreak }]}
            again={rows.length > 0 || !retired.length}
            // A challenge with a date that was left before its end is still to be played: again is the same one.
            // Once it is on record, again is a game like any other: new questions, and nothing written down.
            // Again after a game against the ghost is against the ghost: the one the map has now, which may be this game.
            onAgain={duo ? duoAgain : () => onAgain(isDated(cfg) && (kept == null || kept === 'short') ? {} : { only: cfg.only, list: cfg.list, ...UNDATED, ghost: racing && ghostEnd?.seed != null ? { seed: ghostEnd.seed } : undefined })}
            // The misses of a game of two are of both: there is no round of them for one.
            // The round of what was missed is not the assignment: it leaves no receipt.
            onReview={duo ? undefined : (ids) => onAgain({ only: ids, list: undefined, ...UNDATED, ...NO_GHOST, task: undefined, lot: medley ? (cfg.lot ?? seed) : undefined })}
            onExit={onExit}
            // Homework ends on its receipt: Enter must not start it again, which would be one more attempt.
            focus={!cfg.task}
          >
            {cfg.task &&
              rows.length > 0 &&
              (homework ? (
                <homework.TaskReceipt task={cfg.task} nonce={cfg.nonce} tally={{ ok: s.ok, warn: s.warn, bad: s.bad, total: !paced && Number.isFinite(s.total) ? s.total : 0, ms: format === 'timed' ? Math.min(ms, limit) : ms }} format={format} />
              ) : (
                <p role="status">{L('Preparando el justificante…', 'Getting the receipt ready…')}</p>
              ))}
            {rows.length > 0 && ghosts && ghostEnd && (
              <ghosts.GhostBox
                end={ghostEnd}
                racing={racing && !!rival}
                onRace={(k) => onAgain({ only: cfg.only, list: cfg.list, ghost: { seed: k } })}
                onPlain={() => onAgain({ only: cfg.only, list: cfg.list, ...NO_GHOST })}
              />
            )}
            {rows.length > 0 && format === 'normal' && s.asked >= s.total && <ChallengeBox cfg={cfg} score={score} ms={ms} what={`${deck.title} · ${title}${about}`} />}
          </Results>
        }
      />
    );
  }

  const answer = item ? answerOf(item) : '';
  /** …and as it is told once the question is settled: a country with two currencies or three languages has them all said. */
  const told = mode === 'fact' && item ? facts!.all(fact!, item.id) : answer;
  const asking = s.phase === 'ask';
  /** In a game of two, whose the question on screen is: it stays theirs until the next one comes. */
  const whose: Who = whoOf(Math.max(0, asking ? s.asked : s.asked - 1), first);
  /** The hint its game always had: a letter, the search narrowed, the map or the name. */
  const ownHint = (clicky || typed || mode === 'outline') && !unaided;
  /** The others that are still to be had: not the one that counts letters once some are in sight. */
  const offer = kinds.filter((k) => !help.used.includes(k) && !(k === 'count' && lettersShown > 0) && !(k === 'half' && choices.length < 4));
  /** What a hint is called in the menu: a dialling code has digits to count, not letters. */
  const labelOf = (k: HintKind) => (k === 'count' && isDigits(answer) ? L('Cuántas cifras', 'How many digits') : hintLabel(k));
  /** A question with one other hint and no more has no menu to choose from: its button says which it is, and gives it. */
  const sole = kinds.length === 1 ? kinds[0] : null;
  /** One more hint, of the kind chosen: like any other, it makes the answer one given with help. */
  const more = (kind: HintKind) => {
    if (!item || !asking || unaided || !offer.includes(kind)) return;
    dispatch({ type: 'hint' });
    const said = kind === 'half' ? null : hintOf(kind, item, deck, answer, places);
    // Two of the three wrong options go, by the lot of this question: the same two to whoever plays the same game.
    const cut = kind === 'half' ? halve(choices.map((c) => c.id), item.id, mulberry32(seed + s.n * 104729)) : [];
    setHelp((h) => ({ ...h, open: false, used: [...h.used, kind], said: said ? [...h.said, said] : h.said, cut: [...h.cut, ...cut] }));
  };
  /** Escape shuts the menu and leaves the keyboard on the button that opened it. */
  const shut = (e: { key: string; stopPropagation: () => void }) => {
    if (e.key !== 'Escape' || !help.open) return;
    e.stopPropagation();
    setHelp((h) => ({ ...h, open: false }));
    box.current?.querySelector<HTMLElement>('.q-more-btn')?.focus();
  };
  /** A flag is asked about as the player chose: once answered it is seen as it is. */
  const look: FlagLook = asking ? (opts.flagLook ?? 'plain') : 'plain';
  const flagOf = (code: string | undefined) => (
    <span
      className={cx('q-flagbox', look !== 'plain' && `look-${look}`)}
      // Out of focus, it comes a little clearer with each try.
      style={look === 'blur' ? ({ '--flag-blur': `${FLAG_BLUR[Math.min(s.tries, FLAG_BLUR.length - 1)]}px` } as CSSProperties) : undefined}
    >
      <Flag code={code} size="xl" className="q-flag" />
    </span>
  );
  /** By ear the name is not read until the question is settled, unless the hint wrote it. */
  const unread = voiced && asking && help.main === 0;
  const question = (() => {
    if (!item) return null;
    const c = item.country;
    if (mode === 'pin') {
      if (fact)
        return (
          <>
            <p className="kicker">{facts!.ask(fact, true)}</p>
            <h2 className="q-name">{saidOf(item)}</h2>
          </>
        );
      if (pinBy === 'flag')
        return (
          <>
            <p className="kicker">{L('Señala el país de esta bandera', 'Pin the country of this flag')}</p>
            {flagOf(c.fl)}
          </>
        );
      if (pinBy === 'capital')
        return (
          <>
            <p className="kicker">{L('Señala el país cuya capital es', 'Pin the country whose capital is')}</p>
            <h2 className="q-name">{item.capital![0]}</h2>
          </>
        );
      if (unread)
        return (
          <>
            <p className="kicker">{L('Escucha y señala en el mapa', 'Listen and find it on the map')}</p>
            <SpeakButton key={item.id} text={item.name} label={L('Oír otra vez', 'Hear it again')} className="q-listen" />
            {several && (
              <p className="q-sub">
                <Flag code={c.fl} size="sm" /> {L(`${item.type} de ${nm(c.n)}`, `${item.type} in ${nm(c.n)}`)}
              </p>
            )}
          </>
        );
      return (
        <>
          <p className="kicker">{byEar ? L('Escucha y señala en el mapa', 'Listen and find it on the map') : L('Señala en el mapa', 'Find it on the map')}</p>
          <h2 className="q-name">
            {/* Once answered, the verdict below brings its own loudspeaker. */}
            {item.name} {s.phase === 'ask' && <SpeakButton key={item.id} text={item.name} />}
          </h2>
          {byEar && !voiced && <p className="q-sub">{L('Este navegador no tiene voz: aquí el nombre se lee.', 'This browser has no voice: here the name is read.')}</p>}
          {several && (
            <p className="q-sub">
              <Flag code={c.fl} size="sm" /> {L(`${item.type} de ${nm(c.n)}`, `${item.type} in ${nm(c.n)}`)}
            </p>
          )}
        </>
      );
    }
    if (mode === 'puzzle')
      return (
        <>
          <p className="kicker">{L('Puzle', 'Jigsaw')}</p>
          <h2 className="q-ask">{s.phase === 'ask' ? L('¿Dónde va esta pieza?', 'Where does this piece go?') : item.name}</h2>
          {piece && (
            <div className="piece">
              <svg viewBox="0 0 240 240" role="img" aria-label={L('Pieza que hay que colocar', 'Piece to place')}>
                <g transform={`translate(120 120) scale(${piece.k.toFixed(3)}) translate(-120 -120)`}>
                  <path d={piece.d} />
                </g>
              </svg>
            </div>
          )}
          {several && help.main > 0 && (
            <p className="q-sub">
              <Flag code={c.fl} size="sm" /> {L(`Es de ${nm(c.n)}`, `It belongs to ${nm(c.n)}`)}
            </p>
          )}
        </>
      );
    if (mode === 'identify')
      return (
        <>
          <p className="kicker">{L('Identifica', 'Identify')}</p>
          <h2 className="q-ask">{L(`¿Qué ${one} está ${fem ? 'resaltada' : 'resaltado'} en el mapa?`, `Which ${one} is highlighted on the map?`)}</h2>
        </>
      );
    if (mode === 'outline')
      return (
        <>
          <p className="kicker">{L('Silueta', 'Outline')}</p>
          <h2 className="q-ask">
            {L(`¿Qué ${one} tiene esta forma?`, `Which ${one} has this shape?`)}
            {opts.turned && asking && !showMap && <small> {L('Está girada: el norte no queda arriba.', 'It is turned: north is not at the top.')}</small>}
            {several && help.main > 0 && <small> {L(`Está en ${nm(c.n)}.`, `It is in ${nm(c.n)}.`)}</small>}
          </h2>
        </>
      );
    if (mode === 'parent') {
      const kind = item.belongs!.type;
      return (
        <>
          <p className="kicker">{item.kind === 'city' ? L(`¿En qué ${kind} está?`, `Which ${kind} is it in?`) : L(`¿A qué ${kind} pertenece?`, `Which ${kind} does it belong to?`)}</p>
          {/* No flag here: on a map of several countries it would be the answer. */}
          <h2 className="q-name">
            {item.name} {s.phase === 'ask' && <SpeakButton key={item.id} text={item.name} />}
          </h2>
        </>
      );
    }
    if (mode === 'capital' || mode === 'fact')
      return (
        <>
          <p className="kicker">{mode === 'fact' ? facts!.ask(fact!) : L('¿Cuál es la capital de…?', 'What is the capital of…?')}</p>
          <h2 className="q-name">
            {(item.kind === 'country' || several) && <Flag code={c.fl} size="md" />} {item.name}
          </h2>
        </>
      );
    return (
      <>
        <p className="kicker">{L('¿De qué país es esta bandera?', 'Which country does this flag belong to?')}</p>
        {flagOf(c.fl)}
      </>
    );
  })();

  const turn = asking ? s.asked + 1 : s.asked;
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

  const panel = (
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

  return (
    <GameShell
      title={title}
      subtitle={subtitle}
      onExit={onExit}
      // Against the ghost, how far the game has got is said by its lane, beside the ghost's: the bar is drawn
      // only when there are no lanes, because there is no ghost after all or the code that draws them has not come.
      progress={racing && ghosts && rival ? undefined : format === 'timed' ? ms / limit : Number.isFinite(s.total) ? s.asked / s.total : undefined}
      // The two lanes take their room from the start, so that nothing moves when they come.
      under={
        duo ? (
          // The scoreboard of a game of two: its room is there from the start as well.
          <>{duoUi ? <duoUi.DuoBoard names={players} score={tallied} turn={whose} /> : duoLate && <p>{`${players[0]} ${tallied.of[0].pts} · ${players[1]} ${tallied.of[1].pts}`}</p>}</>
        ) : racing ? (
          <>{ghosts && rival !== undefined && <ghosts.GhostTrack rival={rival} trace={trace} total={s.total} ms={ms} />}</>
        ) : undefined
      }
      hud={
        format === 'timed' ? (
          <>
            <span className="hud-chip hud-main" title={L('Aciertos', 'Right answers')}>
              {s.ok}
            </span>
            <span className={cx('hud-chip hud-clock', timeLeft <= 10_000 && 'low')} title={L('Tiempo que queda', 'Time left')} role="timer">
              <Timer size={14} aria-hidden="true" />
              {fmtTime(timeLeft + 999)}
            </span>
          </>
        ) : format === 'lives' ? (
          <>
            <span className="hud-chip hud-main" title={L('Aciertos', 'Right answers')}>
              {s.ok}
            </span>
            <span className="hud-chip hud-lives" aria-label={L(`Vidas: ${lives} de ${rules.lives}`, `Lives: ${lives} of ${rules.lives}`)} title={L('Vidas', 'Lives')}>
              {Array.from({ length: rules.lives }, (_, i) => (
                <Heart key={i} size={14} className={i < lives ? 'on' : undefined} aria-hidden="true" />
              ))}
            </span>
          </>
        ) : (
          // The streak of an exam would say how each answer went. Against the ghost, the lanes say how far each
          // has got: one more count beside them, of the question in hand, would be one too many.
          <Hud
            ms={ms}
            // Nor is there a streak to show in a game of two: it would be of both.
            streak={exam || duo ? undefined : s.streak}
            progress={s.round === 2 ? L('Repaso', 'Review') : racing && ghosts && rival ? undefined : Number.isFinite(s.total) ? `${turn} / ${s.total}` : `${turn} · ${L('vuelta', 'lap')} ${s.lap}`}
          />
        )
      }
      panel={panel}
      stage={stage}
    />
  );
}
