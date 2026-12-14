/**
 * Question-by-question games: pin on the map (by its written name or by ear), jigsaw, identify, outline,
 * capitals, flags, one thing said of each country (its currency, its language…), what each piece belongs to,
 * and the medley that deals the others by turns.
 */
import { Heart, Timer } from 'lucide-react';
import { MapView } from '../components/MapView';
import { L } from '../lib/i18n';
import type { Places } from '../lib/sets';
import { cx, fmtTime } from '../lib/text';
import { GameShell, Hud, type GameProps } from './common';
import './quiz.css';
import { useQuizGame } from './quizGameState';
import { deriveQuiz, type QuizBase, type QuizView } from './quizView';
import { renderEnd } from './QuizGameEnd';
import { renderPanel } from './QuizGamePanel';
import { renderQuestion } from './QuizGameQuestion';

export function QuizGame(props: GameProps & { places?: Places }) {
  const q = useQuizGame(props);
  const {
    clicky, duo, duoLate, duoUi, ended, exam, flash, format, ghosts, hidden, item, labels, limit, lives,
    map, mode, ms, onPick, outlinePath, paint, pinned, players, racing, rival, rules, s, showMap,
    subtitle, tallied, timeLeft, title, trace,
  } = q;
  const { deck, onExit } = props;

  const base: QuizBase = { ...q, ...props };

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

  if (ended) return renderEnd({ ...base, stage });

  const derived = deriveQuiz(base);
  const { asking, whose } = derived;
  const view: QuizView = { ...base, ...derived };

  const turn = asking ? s.asked + 1 : s.asked;
  const question = renderQuestion(view);
  const panel = renderPanel({ ...view, question });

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
