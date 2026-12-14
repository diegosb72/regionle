/**
 * The question in hand: the piece asked about, in the way the game asks it (a name, a flag, an outline, a fact).
 */
import { SpeakButton } from '../components/Speak';
import { Flag } from '../components/ui';
import { L, nm } from '../lib/i18n';
import type { QuizView } from './quizView';

export function renderQuestion(v: QuizView) {
  const {
    item, mode, fact, facts, saidOf, pinBy, flagOf, unread, several, byEar, s, voiced,
    piece, help, one, fem, opts, asking, showMap,
  } = v;
  return (() => {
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
}
