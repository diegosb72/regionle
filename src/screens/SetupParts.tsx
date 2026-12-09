/** Parts of the setup screen: the physical-map picker, the lists and the copy-link button. */
import { Check, Link2, ListChecks, ListPlus, Pencil, Share2, Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { QrButton } from '../components/QrButton';
import { Flag, Seg, capitalise } from '../components/ui';
import { type World } from '../lib/data';
import { describeMap } from '../lib/describe';
import { PHYS_KINDS, PHYS_PLACES, kindNoun, loadPhysical, physCountries, physMatches, pickOf, type PhysKind, type PhysSpec } from '../lib/extra';
import { L, getLang, nm } from '../lib/i18n';
import { encodeList, listUrl } from '../lib/lists';
import { type CustomList } from '../lib/store';
import { cx, nf } from '../lib/text';
import type { Country } from '../lib/types';

/** The type of a physical map as the game file has it. */
export type Physical = Awaited<ReturnType<typeof loadPhysical>>;

/** The country whose physical map comes first among the countries: the one this game was made for. */
export const PHYS_HOME = 'ES';

/** What a physical map is made of: kinds of feature, where (continents, or one country) and how many. */
export function PhysPicker({ spec, file, world, onChange }: { spec: PhysSpec; file: Physical | null; world: World; onChange(spec: PhysSpec): void }) {
  const list = file ? file.f.filter((f) => physMatches(f, spec)) : [];
  /** Countries with enough to ask about for a map of their own, by name. */
  const lands = useMemo(() => {
    if (!file) return [];
    const count = physCountries(file.f);
    return [...count]
      .map(([id, n]) => ({ c: world.byId.get(id), n }))
      .filter((x): x is { c: Country; n: number } => !!x.c)
      .sort((a, b) => nm(a.c.n).localeCompare(nm(b.c.n), getLang()));
  }, [file, world]);
  const home = lands.find((x) => x.c.id === PHYS_HOME);
  const toggleKind = (k: PhysKind) => {
    const kinds = spec.kinds.includes(k) ? spec.kinds.filter((x) => x !== k) : [...spec.kinds, k];
    if (kinds.length) onChange({ ...spec, kinds: PHYS_KINDS.filter((x) => kinds.includes(x)) });
  };
  const togglePlace = (p: string) => {
    if (p === 'W') return onChange({ ...spec, places: [], country: undefined });
    onChange({ ...spec, country: undefined, places: spec.places.includes(p) ? spec.places.filter((x) => x !== p) : [...spec.places, p] });
  };
  const setCountry = (id: string) => onChange({ ...spec, places: [], country: id || undefined });
  return (
    <div className="phys">
      <div className="frow">
        <span className="frow-label">{L('Qué', 'What')}</span>
        <div className="frow-chips">
          {PHYS_KINDS.map((k) => {
            const on = spec.kinds.includes(k);
            // What the kind brings by itself: the oceans count with the continents and with the seas alike.
            const shown = file ? file.f.filter((f) => physMatches(f, { ...spec, kinds: [k] })).length : null;
            // A kind the place has none of is not offered: there are no deserts in Europe, and the continents
            // are only asked on the map of the whole world.
            if (file && !on && !file.f.some((f) => physMatches(f, { ...spec, kinds: [k], all: true }))) return null;
            return (
              <button key={k} type="button" aria-pressed={on} className={cx('chip', `chip-${k}`, on && 'on')} onClick={() => toggleKind(k)}>
                <i className={`kdot kdot-${k}`} aria-hidden="true" />
                {capitalise(kindNoun(k).many)}
                {shown != null && <small>{shown}</small>}
              </button>
            );
          })}
        </div>
      </div>
      <div className="frow">
        <span className="frow-label">{L('Dónde', 'Where')}</span>
        <div className="frow-chips">
          {PHYS_PLACES.map((p) => {
            const on = !spec.country && (p === 'W' ? !spec.places.length : spec.places.includes(p));
            return (
              <button key={p} type="button" aria-pressed={on} className={cx('chip', on && 'on')} onClick={() => togglePlace(p)}>
                {p === 'W' ? L('Todo el mundo', 'The whole world') : nm(world.index.continents[p])}
              </button>
            );
          })}
        </div>
      </div>
      {lands.length > 0 && (
        <div className="frow">
          <span className="frow-label">{L('O un país', 'Or a country')}</span>
          <div className="frow-chips">
            {home && (
              <button type="button" aria-pressed={spec.country === PHYS_HOME} className={cx('chip', spec.country === PHYS_HOME && 'on')} onClick={() => setCountry(spec.country === PHYS_HOME ? '' : PHYS_HOME)}>
                <Flag code={home.c.fl} size="sm" />
                {nm(home.c.n)}
                <small>{home.n}</small>
              </button>
            )}
            <label className="select phys-land">
              <span className="sr-only">{L('Otro país', 'Another country')}</span>
              <select value={spec.country && spec.country !== PHYS_HOME ? spec.country : ''} onChange={(e) => setCountry(e.target.value)}>
                <option value="">{L('Otro país…', 'Another country…')}</option>
                {lands
                  .filter((x) => x.c.id !== PHYS_HOME)
                  .map((x) => (
                    <option key={x.c.id} value={x.c.id}>
                      {nm(x.c.n)} · {x.n}
                    </option>
                  ))}
              </select>
            </label>
          </div>
        </div>
      )}
      <div className="frow">
        <span className="frow-label">{L('Cuántos', 'How many')}</span>
        <Seg
          small
          label={L('Cuántos', 'How many')}
          value={spec.all ? 'all' : 'basic'}
          onChange={(v) => onChange({ ...spec, all: v === 'all' })}
          options={[
            { value: 'basic', label: L('Los más conocidos', 'The best known') },
            { value: 'all', label: L('Todos', 'All of them') },
          ]}
        />
      </div>
      <div className="phys-list" aria-live="polite">
        {!file ? (
          <p className="tip-line">{L('Cargando…', 'Loading…')}</p>
        ) : list.length ? (
          PHYS_KINDS.filter((k) => spec.kinds.includes(k)).map((k) => {
            // Each feature under the choice that brings it: the oceans with the continents, or else with the seas.
            const own = list.filter((f) => pickOf(f, spec) === k);
            // The continents come before the oceans; the rest, by name.
            const last = (f: (typeof own)[number]) => Number(k === 'continent' && f.k === 'ocean');
            const names = [...own].sort((a, b) => last(a) - last(b) || nm(a.n).localeCompare(nm(b.n), getLang())).map((f) => nm(f.n));
            if (!names.length) return null;
            return (
              <section key={k}>
                <h3>
                  <i className={`kdot kdot-${k}`} aria-hidden="true" />
                  {capitalise(kindNoun(k).many)} <small>{names.length}</small>
                </h3>
                <p>{names.join(' · ')}</p>
              </section>
            );
          })
        ) : (
          <p className="empty">{L('No hay nada de eso ahí: prueba con «Todos» o con otro sitio.', 'There is nothing like that there: try “All of them” or another place.')}</p>
        )}
      </div>
    </div>
  );
}

/** The custom lists of a section, and the way to start a new one from the map that is chosen. */
export function ListBar({ lists, canNew, onUse, onNew }: { lists: CustomList[]; canNew: boolean; onUse(id: string): void; onNew(): void }) {
  return (
    <div className="listbar">
      <span className="listbar-label">
        <ListChecks size={15} aria-hidden="true" /> {L('Listas a medida', 'Custom lists')}
      </span>
      {lists.map((l) => (
        <button key={l.id} type="button" className="chip" onClick={() => onUse(l.id)} title={L('Jugar solo con las piezas de esta lista', 'Play with just the pieces on this list')}>
          {l.name} <small>{l.ids.length}</small>
        </button>
      ))}
      <button type="button" className="chip chip-add" onClick={onNew} disabled={!canNew} title={L('Elige una a una las piezas del mapa que quieres practicar', 'Choose one by one the pieces of the map you want to practise')}>
        <ListPlus size={14} aria-hidden="true" /> {L('Nueva lista', 'New list')}
      </button>
      {!lists.length && <span className="listbar-hint">{L('solo las piezas que tú elijas: «las 12 del examen del jueves»', 'just the pieces you choose: “the 12 for Thursday’s exam”')}</span>}
    </div>
  );
}

/** The list in use: what it holds and what can be done with it. */
export function ListCard({ list, others, world, onEdit, onLeave, onRemove, onUse, more }: { list: CustomList; others: CustomList[]; world: World; onEdit(): void; onLeave(): void; onRemove(): void; onUse(id: string): void; more?: ReactNode }) {
  const [state, setState] = useState<'idle' | 'copied' | 'shown'>('idle');
  const [confirm, setConfirm] = useState(false);
  const url = useMemo(() => listUrl(encodeList(list)), [list]);
  const text = L(`Lista «${list.name}» de Regionle ∞ (${list.ids.length} piezas):`, `Regionle ∞ list “${list.name}” (${list.ids.length} pieces):`);
  const share = async () => {
    try {
      if (navigator.share && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)) {
        await navigator.share({ text, url });
        return;
      }
    } catch {
      // The share sheet was closed: fall back to copying.
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      setState('copied');
    } catch {
      setState('shown');
    }
  };
  return (
    <div className="listcard">
      <p className="kicker">
        <ListChecks size={15} aria-hidden="true" /> {L('Lista a medida', 'Custom list')}
      </p>
      <h3>{list.name}</h3>
      <p className="listcard-what">
        <b>{L(`${nf(list.ids.length)} piezas`, `${nf(list.ids.length)} pieces`)}</b> · {describeMap(list, world)}
      </p>
      <p className="tip-line">{L('Los juegos preguntan solo por las piezas de la lista. El resto del mapa sigue a la vista, de contexto.', 'Games only ask about the pieces on the list. The rest of the map stays in view, as context.')}</p>
      <div className="listcard-actions">
        <button type="button" className="btn btn-sm" onClick={onEdit}>
          <Pencil size={15} aria-hidden="true" />
          {L('Editar', 'Edit')}
        </button>
        <button type="button" className="btn btn-sm" onClick={share}>
          {state === 'copied' ? <Check size={15} aria-hidden="true" /> : <Share2 size={15} aria-hidden="true" />}
          {state === 'copied' ? L('Enlace copiado', 'Link copied') : L('Compartir', 'Share')}
        </button>
        <QrButton small url={url} what={L(`Lista «${list.name}»`, `List “${list.name}”`)} />
        {more}
        <button type="button" className="btn btn-sm" onClick={onLeave}>
          <X size={15} aria-hidden="true" />
          {L('Dejar de usarla', 'Stop using it')}
        </button>
        <button type="button" className={cx('btn btn-sm btn-ghost', confirm && 'danger')} onClick={() => (confirm ? onRemove() : setConfirm(true))} onBlur={() => setConfirm(false)}>
          <Trash2 size={15} aria-hidden="true" />
          {confirm ? L('¿Seguro? Borrar', 'Sure? Delete') : L('Borrar', 'Delete')}
        </button>
      </div>
      {state === 'shown' && <textarea className="duel-link" readOnly rows={3} value={url} aria-label={L('Enlace de la lista', 'Link to the list')} onFocus={(e) => e.currentTarget.select()} />}
      {others.length > 0 && (
        <div className="listbar">
          <span className="listbar-label">{L('Otras listas', 'Other lists')}</span>
          {others.map((l) => (
            <button key={l.id} type="button" className="chip" onClick={() => onUse(l.id)}>
              {l.name} <small>{l.ids.length}</small>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * `link` is a map and a game that the address asked for (`#/regiones/ES:p/capital`): they are chosen as if
 * the player had, and the address goes back to that of the section.
 */
/**
 * The link to the map and the game that are chosen: copied, or shown to be copied by hand where the browser
 * will not, or as a QR code to point a phone at. `what` names them: "España · Señalar".
 */
export function CopyLink({ url, what, more, task }: { url: string; what: string; more?: ReactNode; task?: ReactNode }) {
  const [state, setState] = useState<'idle' | 'copied' | 'shown'>('idle');
  // Another map is another link: what was said of the last one no longer holds.
  useEffect(() => setState('idle'), [url]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setState('copied');
    } catch {
      setState('shown');
    }
  };
  return (
    <div className="maplink">
      <div className="maplink-btns">
        <button type="button" className="btn btn-sm" onClick={copy}>
          {state === 'copied' ? <Check size={15} aria-hidden="true" /> : <Link2 size={15} aria-hidden="true" />}
          {state === 'copied' ? L('Enlace copiado', 'Link copied') : L('Copiar enlace a este mapa', 'Copy a link to this map')}
        </button>
        <QrButton small url={url} what={what} />
        {more}
        {task}
      </div>
      <p className="opt-hint">
        {L(
          'Abre el juego con este mapa y este juego ya elegidos: para mandárselo a alguien, guardarlo en marcadores o, con el código QR, abrirlo en clase desde la pizarra.',
          'It opens the game with this map and this game already chosen: to send to someone, to keep as a bookmark or, with the QR code, to open in class from the board.',
        )}
        {more && ` ${L('«Incrustar» da el código para ponerlo dentro de otra web.', '“Embed” gives the code to put it inside another page.')}`}
        {task && ` ${L('«Poner de tarea» da un enlace para una clase: quien la hace recibe un justificante con su nombre y su resultado.', '“Set as homework” gives a link for a class: whoever does it gets a receipt with their name and their result.')}`}
      </p>
      {state === 'shown' && <input className="maplink-url" type="text" readOnly value={url} aria-label={L('Enlace a este mapa', 'Link to this map')} onFocus={(e) => e.currentTarget.select()} />}
      <span className="sr-only" role="status">
        {state === 'copied' ? L('Enlace copiado', 'Link copied') : ''}
      </span>
    </div>
  );
}

