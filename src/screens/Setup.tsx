/** The setup screen of a section: what to play with, the mode, the options, and the start. */
import { ChevronDown, Globe, Link2, Play, Printer, Shuffle, Target, Timer, X } from 'lucide-react';
import { EmbedButton } from '../components/EmbedButton';
import { TaskButton } from '../components/TaskButton';
import { GoalBar } from '../components/GoalBar';
import { HelpButton } from '../components/Help';
import { Picker } from '../components/Picker';
import { Flag } from '../components/ui';
import { type World } from '../lib/data';
import { physTokens } from '../lib/extra';
import { L } from '../lib/i18n';
import { encodeList, listConfig } from '../lib/lists';
import { type MapLink } from '../lib/maplink';
import { GROUP_NAME, formatName } from '../lib/modes';
import { minutesOf, percentOf } from '../lib/pace';
import { embeddable } from '../lib/rules';
import { rulesText } from '../lib/ruleset';
import { cx, nf, plural } from '../lib/text';
import type { Section } from '../lib/types';

import { ListBar, ListCard, PhysPicker } from './SetupParts';
import { SetupOptions } from './SetupOptions';
import { levelName } from './setupConsts';
import { useSetupState } from './setupState';

export function Setup({ section, world, link }: { section: Section; world: World; link?: MapLink }) {
  const s = useSetupState({ section, world, link });
  const { active, begin, boards, byWorld, chosenGame, cityCountOf, current, custom, def, duoOn, editList, estimate, exam, finite, flags, format, ghosts, grouped, groups, hasCities, isPhys, landed, meta, mine, modeRef, modes, newList, noMap, noun, opened, opts, pace, paced, physical, problem, questions, race, removeList, rules, selected, setListOn, setMode, setOpened, setSel, show, spec, summary, units, upTo } = s;
  return (
    <div className="setup">
      <header className="setup-head">
        <p className="kicker">{meta.name}</p>
        <h1>{landed ? landed.name : meta.title}</h1>
        <p className="lead">{landed ? landed.description : meta.blurb}</p>
      </header>

      <section className="step setup-main">
        {opened && (
          <p className={cx('linked', !opened.map && !opened.mode && 'linked-none')} role="status">
            <Link2 size={16} aria-hidden="true" />
            <span>
              {opened.map && opened.mode
                ? L('Has abierto un enlace: ya están elegidos el mapa y el juego que traía.', 'You have opened a link: the map and the game it brought are already chosen.')
                : opened.map
                  ? L('Has abierto un enlace: ya está elegido el mapa que traía.', 'You have opened a link: the map it brought is already chosen.')
                  : opened.mode
                    ? L('Has abierto un enlace: ya está elegido el juego que traía. Su mapa no está entre los de esta sección.', 'You have opened a link: the game it brought is already chosen. Its map is not among those of this section.')
                    : L('Ese enlace no trae nada que esta sección tenga: se queda lo que había elegido.', 'That link brings nothing this section has: what was chosen stays.')}
            </span>
            <button type="button" className="icon-btn" onClick={() => setOpened(null)} aria-label={L('Cerrar el aviso', 'Close the notice')}>
              <X size={15} aria-hidden="true" />
            </button>
          </p>
        )}
        <h2>
          <span className="step-n">01</span> {active ? L('Lista', 'List') : isPhys ? L('Qué y dónde', 'What and where') : L('Países', 'Countries')}
        </h2>
        {active ? (
          <>
            <ListCard key={active.id} list={active} others={mine.filter((l) => l.id !== active.id)} world={world} onEdit={() => editList(active)} onLeave={() => setListOn(section, null)} onRemove={() => removeList(active.id)} onUse={(id) => setListOn(section, id)}
              // The list with the game that is chosen, for a box in another page: where that game is played with a list.
              more={
                problem ? undefined : (
                  <>
                    {embeddable(def.id) && <EmbedButton small source={{ list: encodeList(active), mode: def.id }} opts={opts} what={`${active.name} · ${def.name}`} />}
                    {/* …and as homework (lib/task.ts), where the game is one of questions that one player does. */}
                    {show.format && format !== 'duo' && <TaskButton small source={{ list: encodeList(active), mode: def.id }} opts={opts} world={world} />}
                  </>
                )
              }
            />
            <GoalBar key={`goal:${active.id}`} section={section} mode={def.id} config={listConfig(active, 'pin', opts)} />
          </>
        ) : (
          <>
            {section !== 'pops' && <ListBar lists={mine} canNew={!noMap} onUse={(id) => setListOn(section, id)} onNew={newList} />}
            {section !== 'pops' && <GoalBar section={section} mode={def.id} config={noMap ? null : current('pin')} />}
            {isPhys ? (
              <PhysPicker spec={spec} file={physical} world={world} onChange={(next) => setSel(section, physTokens(next))} />
            ) : (
              <Picker section={section} world={world} selected={selected} onChange={(ids) => setSel(section, ids)} allow={section === 'cities' ? hasCities : undefined} count={section === 'cities' ? cityCountOf : undefined} />
            )}
          </>
        )}
      </section>

      <aside className="setup-side">
        <div className="setup-scroll">
          <section className="step step-mode" ref={modeRef}>
            <h2>
              <span className="step-n">02</span> {L('Modo', 'Mode')}
            </h2>
            {/* Gathered by what each game asks for: a section with a dozen games is read by its headings. */}
            {groups.map((g) => (
              <div key={g} className="mode-group" role="group" aria-label={GROUP_NAME[g]}>
                {grouped && <h3 className="mode-group-name">{GROUP_NAME[g]}</h3>}
                <div className="modes">
                  {modes
                    .filter((m) => m.group === g)
                    .map((m) => {
                      const Icon = m.icon;
                      return (
                        <button key={m.id} type="button" className={cx('mode', m.id === def.id && 'on')} aria-pressed={m.id === def.id} title={m.desc} onClick={() => setMode(section, m.id)}>
                          <span className="mode-icon">
                            <Icon size={18} aria-hidden="true" />
                          </span>
                          <span className="mode-name">
                            {m.name}
                            {/* What is not played is neither easy nor hard. */}
                            {m.level > 0 ? (
                              <span className="mode-level" title={levelName(m.level)} aria-label={levelName(m.level)}>
                                {[1, 2, 3].map((n) => (
                                  <i key={n} className={n <= m.level ? 'on' : undefined} />
                                ))}
                              </span>
                            ) : (
                              <span className="mode-level mode-paper">{m.id === 'bingo' ? L('en grupo', 'for a group') : L('en papel', 'on paper')}</span>
                            )}
                          </span>
                        </button>
                      );
                    })}
                </div>
              </div>
            ))}
            <p className="mode-about" aria-live="polite">
              {def.level > 0 && <strong>{levelName(def.level)}. </strong>}
              {def.desc} {/* The rules of the game, step by step: the panel a game opens the first time it is played. */}
              <HelpButton key={def.id} mode={def.id} section={section} rules={custom ? rulesText(rules) : undefined} />
            </p>
            {(estimate || questions != null || pace.first != null || boards === 'few' || byWorld) && (
              <ul className="mode-facts">
                {(estimate || questions != null) && (
                  <li
                    title={
                      !estimate
                        ? undefined
                        : estimate.own
                          ? L('Calculado con tus partidas de este modo.', 'Worked out from your games of this mode.')
                          : L('Una estimación general: en cuanto juegues una partida se ajusta a tu ritmo.', 'A general estimate: it follows your pace as soon as you play a game.')
                    }
                  >
                    <Timer size={14} aria-hidden="true" />
                    <span>
                      {estimate && L(minutesOf(estimate.ms) === 1 ? 'Alrededor de 1 min' : `Unos ${nf(minutesOf(estimate.ms))} min`, `About ${nf(minutesOf(estimate.ms))} min`)}
                      {estimate && questions != null && ' · '}
                      {questions != null && (def.id === 'nameall' ? plural(questions, noun[0], noun[1]) : def.id === 'alphabet' ? plural(questions, L('letra', 'letter'), L('letras', 'letters')) : def.id === 'connect' ? plural(questions, L('grupo', 'group'), L('grupos', 'groups')) : def.id === 'hangman' || def.id === 'wordsearch' || def.id === 'crossword' ? `${upTo ? L('hasta ', 'up to ') : ''}${plural(questions, L('nombre', 'name'), L('nombres', 'names'))}` : plural(questions, L('pregunta', 'question'), L('preguntas', 'questions')))}
                      {duoOn && questions != null && questions > 0 && <small> {L(`(${nf(questions / 2)} para cada uno)`, `(${nf(questions / 2)} each)`)}</small>}
                      {estimate?.own && !duoOn && <small> {L('a tu ritmo', 'at your pace')}</small>}
                    </span>
                  </li>
                )}
                {pace.first != null && (
                  <li title={L('En tus últimas partidas de este modo en esta sección.', 'In your latest games of this mode in this section.')}>
                    <Target size={14} aria-hidden="true" />
                    <span>
                      {L(`Aciertas el ${percentOf(pace.first)} % a la primera`, `You get ${percentOf(pace.first)}% right first time`)}
                      <small> {L(`en ${plural(pace.games, 'partida', 'partidas')}`, `in ${plural(pace.games, 'game', 'games')}`)}</small>
                    </span>
                  </li>
                )}
                {byWorld && (
                  <li title={L('Con pocos países apenas sale un tablero. Los que elijas en la lista se quedan elegidos, para este juego y para los demás.', 'With few countries there is hardly a board. Those you choose in the list stay chosen, for this game and for the others.')}>
                    <Globe size={14} aria-hidden="true" />
                    <span>{L('Empieza con el mundo: aún no has elegido países', 'It opens with the world: you have not chosen countries yet')}</span>
                  </li>
                )}
                {boards === 'few' && !problem && (
                  <li title={L('Con pocos países, o muy parecidos, hay pocas maneras de agruparlos de cuatro en cuatro.', 'With few countries, or countries much alike, there are few ways of grouping them four by four.')}>
                    <Shuffle size={14} aria-hidden="true" />
                    <span>{L('Con estos países el tablero se repite: elige más', 'With these countries the board repeats: choose more')}</span>
                  </li>
                )}
              </ul>
            )}
            {ghosts && !problem && <ghosts.GhostOffer cfg={chosenGame()} country={(id) => world.byId.get(id)} onPlay={race} />}
          </section>

          <SetupOptions s={s} />
        </div>
        <div className="startbar">
          <button type="button" className="startbar-info" title={L('Ver modo y ajustes', 'See mode and settings')} onClick={() => modeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
            <strong>
              {summary}
              {(active || (section !== 'countries' && section !== 'pops')) && units > 0 ? ` · ${plural(units, noun[0], noun[1])}` : ''}
            </strong>
            <span>
              <b className={problem ? 'problem' : undefined}>
                {problem ?? `${def.name}${paced || exam || duoOn ? ` · ${formatName(opts.format).toLowerCase()}` : show.length && opts.length === 'endless' && !finite ? ` · ${L('sin fin', 'endless')}` : ''}${custom ? ` · ${rulesText(rules)}` : ''}`}
              </b>
              <ChevronDown size={14} aria-hidden="true" />
            </span>
          </button>
          <div className="startbar-flags" aria-hidden="true">
            {flags.slice(0, 7).map((c) => (
              <Flag key={c.id} code={c.fl} size="sm" />
            ))}
            {flags.length > 7 && <small>+{flags.length - 7}</small>}
          </div>
          <button type="button" className="btn btn-primary btn-lg" onClick={begin} disabled={!!problem}>
            {/* The sheet is not started: it is laid out to be looked at and sent to the printer. */}
            {def.id === 'print' ? <Printer size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
            {def.id === 'print' ? L('Ver la hoja', 'See the sheet') : def.id === 'bingo' ? L('Abrir el bingo', 'Open the bingo') : L('Empezar', 'Start')}
          </button>
        </div>
      </aside>
    </div>
  );
}
