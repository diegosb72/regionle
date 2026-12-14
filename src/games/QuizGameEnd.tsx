/**
 * The end of a question game: the result, the marking of an exam and what is kept of the game.
 */
import { ChallengeBox } from '../components/ChallengeBox';
import { datedNote } from '../lib/dated';
import { otherOf, tally, verdictOf } from '../lib/duo';
import { L } from '../lib/i18n';
import { MODE_NAME, formatName } from '../lib/modes';
import { clockText, customRules, rulesText } from '../lib/ruleset';
import { isDated } from '../lib/store';
import { fmtTime, nf } from '../lib/text';
import type { Item, Res } from '../lib/types';
import { GameShell, Hud, Results, type ResultRow } from './common';
import { gradeOf, scoreOf } from './quiz';
import { NO_GHOST, UNDATED } from './quizGameConsts';
import type { ReactNode } from 'react';
import type { QuizBase } from './quizView';

export function renderEnd(v: QuizBase & { stage: ReactNode }) {
  const {
    modeOf, given, medley, exam, answerOf, waysOf, duo, plays, s, deck, format,
    rules, ghostEnd, onAgain, cfg, first, players, duoUi, title, subtitle, onExit, ms,
    stage, several, paced, kept, retired, one, mark, racing, seed, homework, limit, ghosts,
    rival, about,
  } = v;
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
