/** The settings: every thing in the game by its id, and the short forms it answers to when its name is typed. */
import { ArrowDown, Check, Download, RotateCcw, Search, Upload, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Seg, Spinner, Toggle } from '../components/ui';
import type { World } from '../lib/data';
import { L, nm } from '../lib/i18n';
import { useStore } from '../lib/store';
import { key, looksLikePattern } from '../lib/text';
import { SCOPED, TYPEIN_TABS, chipViews, locateTypein, settingsLink, typeinGroups, typeinScopes, type ChipView, type TypeinGroup, type TypeinRow, type TypeinTab } from '../lib/typeinList';
import { SHIPPED_AUTO, readTypeinFile, resetForms, typeinFile, type TypeinSettings } from '../lib/typeins';
import type { Country } from '../lib/types';
import { briefly, firstOf, namedBefore, Only, PAGE, parsePath, Row, signature } from './settingsParts';

export function Settings({ world, path }: { world: World; path: string }) {
  const edits = useStore((s) => s.typeins);
  const auto = useStore((s) => s.typeinAuto) ?? SHIPPED_AUTO;
  const setTypeins = useStore((s) => s.setTypeins);
  const setTypeinAuto = useStore((s) => s.setTypeinAuto);
  const settings = useMemo<TypeinSettings>(() => ({ auto, edits }), [auto, edits]);

  const [tab, setTab] = useState<TypeinTab>(() => parsePath(path).tab ?? 'regions');
  /** The country each list was left on. */
  const [scopes, setScopes] = useState<Record<TypeinTab, string>>(() => {
    const first = parsePath(path);
    const sel = useStore.getState().sel;
    const at = (t: TypeinTab, usual: string) => (first.tab === t && first.scope ? first.scope : usual);
    return { countries: '', physical: '', regions: at('regions', sel.regions[0] ?? 'ES'), cities: at('cities', sel.cities[0] ?? 'ES'), capitals: at('capitals', '') };
  });
  const scope = SCOPED.includes(tab) ? scopes[tab] : '';
  const [scopeList, setScopeList] = useState<Country[]>([]);
  const [groups, setGroups] = useState<TypeinGroup[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState('');
  const [only, setOnly] = useState<Only>('all');
  const [shown, setShown] = useState(PAGE);
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const listTop = useRef<HTMLElement>(null);
  const yours = useRef<HTMLElement>(null);

  // A link followed while the screen is open lands on its list.
  const seen = useRef(path);
  useEffect(() => {
    if (seen.current === path) return;
    seen.current = path;
    const next = parsePath(path);
    if (!next.tab) return;
    const t = next.tab;
    setTab(t);
    if (SCOPED.includes(t) && (next.scope || t === 'capitals')) setScopes((s) => ({ ...s, [t]: next.scope }));
  }, [path]);

  // The address follows the list in sight, so that it can be reloaded or sent; the page does not move.
  useEffect(() => {
    const hash = settingsLink(tab, scope);
    if (window.location.hash !== hash) window.history.replaceState(null, '', hash);
  }, [tab, scope]);

  useEffect(() => {
    let alive = true;
    setGroups(null);
    setError(null);
    (async () => {
      const list = SCOPED.includes(tab) ? await typeinScopes(tab) : [];
      if (!alive) return;
      setScopeList(list);
      // A country that has no such list gives way to one that has: Spain if it can be, the first otherwise.
      if (SCOPED.includes(tab) && !list.some((c) => c.id === scope) && !(tab === 'capitals' && !scope)) {
        const usual = tab === 'capitals' ? '' : ((list.find((c) => c.id === 'ES') ?? list[0])?.id ?? '');
        if (usual !== scope) {
          setScopes((s) => ({ ...s, [tab]: usual }));
          return;
        }
      }
      const got = await typeinGroups(tab, scope);
      if (alive) setGroups(got);
    })().catch((e: unknown) => alive && setError(e instanceof Error ? e.message : String(e)));
    return () => {
      alive = false;
    };
  }, [tab, scope, attempt]);

  useEffect(() => {
    setShown(PAGE);
  }, [tab, scope, query, only]);

  const views = useMemo(() => (groups ?? []).map((g) => chipViews(g, settings)), [groups, settings]);
  useEffect(() => {
    for (const view of views) for (const [id, chips] of view) for (const c of chips) if (c.spelt) namedBefore.set(`${id}\n${c.key}`, firstOf(c.spelt));
  }, [views]);

  const q = key(query);
  const rawQ = query.trim().toLowerCase();
  const matches = (row: TypeinRow, chips: ChipView[]): boolean => {
    if (only === 'short' && !chips.length) return false;
    if (only === 'mine' && !edits[row.id]) return false;
    if (!rawQ) return true;
    if (row.id.toLowerCase().includes(rawQ)) return true;
    if (!q) return false;
    if (key(row.name).includes(q) || (!!row.note && key(row.note).includes(q)) || row.also.some((a) => key(a).includes(q))) return true;
    // A pattern is found by the spellings it shows, as any other short form is by its own.
    const Q = q.toUpperCase();
    return chips.some((c) => (c.spelt ? c.spelt.forms.some((f) => f.startsWith(Q)) : c.key.startsWith(q)));
  };

  let left = shown;
  let hidden = 0;
  let total = 0;
  const drawn = (groups ?? []).map((g, i) => {
    const all = g.rows.filter((r) => matches(r, views[i].get(r.id) ?? []));
    const rows = all.slice(0, Math.max(0, left));
    left -= rows.length;
    hidden += all.length - rows.length;
    total += all.length;
    return { group: g, view: views[i], rows, count: all.length, withShort: g.rows.filter((r) => (views[i].get(r.id) ?? []).some((c) => c.on)).length };
  });

  const changedIds = Object.keys(edits).sort();
  /** The short forms of a row in sight: a pattern among the changes is named the way its row shows it. */
  const chipsFor = (id: string): ChipView[] | undefined => views.find((v) => v.has(id))?.get(id);
  const scopeCountry = scope ? world.byId.get(scope) : undefined;

  const pick = (t: TypeinTab) => {
    setTab(t);
    setQuery('');
  };

  /** Opens the list a thing is in, with the thing alone in sight. */
  const jump = (id: string) => {
    locateTypein(id)
      .then((at) => {
        if (!at) return setMessage(L(`${id} ya no está entre las piezas del juego.`, `${id} is no longer among the pieces of the game.`));
        setTab(at.tab);
        if (SCOPED.includes(at.tab)) setScopes((s) => ({ ...s, [at.tab]: at.scope }));
        setOnly('all');
        setQuery(id);
        listTop.current?.scrollIntoView({ block: 'start' });
      })
      .catch(() => undefined);
  };

  const exportFile = () => {
    const blob = new Blob([JSON.stringify(typeinFile(settings), null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `regionle-${L('abreviaturas', 'typeins')}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    try {
      const got = readTypeinFile(JSON.parse(await f.text()));
      if (!got) setMessage(L('Ese archivo no trae abreviaturas de Regionle.', 'That file holds no Regionle short forms.'));
      else {
        setTypeins(got.edits);
        if (got.auto !== undefined) setTypeinAuto(got.auto === SHIPPED_AUTO ? null : got.auto);
        const n = Object.keys(got.edits).length;
        setMessage(L(`Importado: ${n} ${n === 1 ? 'pieza cambiada' : 'piezas cambiadas'}.`, `Imported: ${n} ${n === 1 ? 'piece' : 'pieces'} changed.`));
      }
    } catch {
      setMessage(L('No se ha podido leer el archivo.', 'The file could not be read.'));
    }
    if (file.current) file.current.value = '';
  };

  const tabName: Record<TypeinTab, string> = {
    countries: L('Países', 'Countries'),
    regions: L('Regiones', 'Regions'),
    cities: L('Ciudades', 'Cities'),
    capitals: L('Capitales', 'Capitals'),
    physical: L('Física', 'Physical'),
  };

  return (
    <div className="ti">
      <header className="setup-head">
        <p className="kicker">{L('Configuración', 'Settings')}</p>
        <h1>{L('Respuestas aceptadas', 'Accepted answers')}</h1>
        <p className="lead">
          {L(
            'Cada pieza tiene un ID y admite abreviaturas y variantes además de su nombre. Desactiva las que no quieras o añade las tuyas; se aplican en todos los modos con respuestas escritas.',
            'Each piece has an ID and accepts short forms and variants alongside its name. Switch off any you do not want or add your own; your changes apply in every mode with typed answers.',
          )}
        </p>
      </header>

      <div className="ti-layout">
        <section className="ti-card ti-rule">
          <h2>{L('Siglas', 'Initials')}</h2>
          <Toggle
            checked={auto}
            onChange={(v) => setTypeinAuto(v === SHIPPED_AUTO ? null : v)}
            hint={L(
              'Con la opción activa, un nombre de varias palabras también vale por sus iniciales: NZ por Nueva Zelanda, BA por Buenos Aires. No se aplica a las regiones con una lista propia; allí cuentan las variantes activadas. Si la desactivas, solo valen las siglas que actives manualmente. EEUU, UK y CDMX se controlan por separado.',
              'When this is on, a multi-word name also counts by its initials: NZ for New Zealand, BA for Buenos Aires. This does not apply to regions with their own list; only enabled variants count there. When it is off, only initials you enable manually count. USA, UK and CDMX are controlled separately.',
            )}
          >
            {L('Siglas automáticas', 'Automatic initials')}
          </Toggle>
          {/* On a narrow screen the list comes next, and what was changed after it. */}
          <button type="button" className="ti-skip" onClick={() => yours.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
            {changedIds.length ? L(`Tus cambios (${changedIds.length}) y copia`, `Your changes (${changedIds.length}) and backup`) : L('Tus cambios y copia', 'Your changes and backup')}
            <ArrowDown size={14} aria-hidden="true" />
          </button>
        </section>

        <section className="ti-main" ref={listTop} aria-label={L('Piezas del juego', 'Pieces of the game')}>
          <div className="ti-bar">
            <Seg label={L('Qué piezas', 'Which pieces')} value={tab} onChange={pick} options={TYPEIN_TABS.map((t) => ({ value: t, label: tabName[t] }))} />
            <div className="ti-find">
              {SCOPED.includes(tab) && (
                <label className="select">
                  <span>{L('País', 'Country')}</span>
                  <select value={scope} onChange={(e) => setScopes((s) => ({ ...s, [tab]: e.target.value }))}>
                    {tab === 'capitals' && <option value="">{L('Todos: capitales de país', 'All: capitals of countries')}</option>}
                    {/* Until the list of countries is here, the one in force stands alone. */}
                    {scope && !scopeList.some((c) => c.id === scope) && <option value={scope}>{scopeCountry ? nm(scopeCountry.n) : scope}</option>}
                    {scopeList.map((c) => (
                      <option key={c.id} value={c.id}>
                        {nm(c.n)}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label className="search">
                <Search size={16} aria-hidden="true" />
                <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={L('Buscar nombre, id o abreviatura…', 'Search name, id or short form…')} aria-label={L('Buscar pieza', 'Search piece')} />
              </label>
            </div>
            <Seg<Only>
              small
              label={L('Cuáles se ven', 'Which ones show')}
              value={only}
              onChange={setOnly}
              options={[
                { value: 'all', label: L('Todas', 'All') },
                { value: 'short', label: L('Con abreviaturas', 'With short forms') },
                { value: 'mine', label: L('Cambiadas', 'Changed') },
              ]}
            />
          </div>
          <p className="ti-fine ti-legend">
            <span className="ti-key">
              <span className="ti-chip on" aria-hidden="true">
                <Check size={13} />
                <span>NH</span>
              </span>
              {L('vale', 'counts')}
            </span>
            <span className="ti-key">
              <span className="ti-chip off" aria-hidden="true">
                <span>RI</span>
              </span>
              {L('apagada', 'switched off')}
            </span>
            <span className="ti-key">
              <span className="ti-chip ti-own" aria-hidden="true">
                MA
                <X size={13} />
              </span>
              {L('añadida por ti', 'added by you')}
            </span>
            <span className="ti-key">
              <span className="ti-chip on ti-many" aria-hidden="true">
                <span className="ti-many-main">
                  <Check size={13} />
                  <span>GALICIA · GALIZA</span>
                </span>
              </span>
              {L('variantes que van juntas', 'variants that go together')}
            </span>
            <span className="ti-legend-how">
              {L(
                'Toca una para cambiarla; escribe y pulsa Intro para añadir. Las variantes que van juntas se encienden y se apagan a la vez, y +N las enseña todas. Van sin espacios ni tildes, que al escribir no cuentan, y basta con que lo escrito empiece por una de ellas. Para añadir varias de golpe vale un patrón como los de JetPunk (con r: o c: delante): se verá con las variantes que acepta.',
                'Tap one to change it; type and press Enter to add. Variants that go together are switched on and off as one, and +N shows them all. They are written without spaces or accents, which do not count when typing, and it is enough for what is typed to begin with one of them. To add several at once, a pattern like those of JetPunk will do (with r: or c: in front): it shows as the variants it takes.',
              )}
            </span>
          </p>
          {tab === 'regions' && (
            <p className="ti-fine ti-codes">
              {L(
                'El código gris de cada pieza es el suyo en la norma ISO 3166-2; los que llevan una x son del juego, para las piezas que la norma no recoge.',
                'The grey code of each piece is its own in ISO 3166-2; those with an x are the game’s, for pieces the standard does not list.',
              )}
              {(groups?.length ?? 0) > 1 &&
                ` ${L('Cada nivel tiene sus códigos, todos en vigor, así que una misma tierra puede salir dos veces', 'Each level has its codes, all of them in force, so the same land can show up twice')}${
                  scope === 'ES' ? L(': Asturias es ES-AS como comunidad autónoma y ES-O como provincia.', ': Asturias is ES-AS as an autonomous community and ES-O as a province.') : '.'
                }`}
            </p>
          )}

          {error ? (
            <div className="empty-state">
              <p>{L(`No se ha podido cargar la lista (${error}).`, `The list could not be loaded (${error}).`)}</p>
              <button type="button" className="btn btn-primary" onClick={() => setAttempt((n) => n + 1)}>
                {L('Reintentar', 'Retry')}
              </button>
            </div>
          ) : !groups ? (
            <div className="ti-loading">
              <Spinner />
            </div>
          ) : !total ? (
            <p className="empty">
              {groups.every((g) => !g.rows.length)
                ? L('Aquí no hay nada que escribir.', 'There is nothing to type here.')
                : only === 'mine' && !rawQ
                  ? L('No has cambiado ninguna de esta lista.', 'You have changed none in this list.')
                  : L('Nada coincide con lo que buscas.', 'Nothing matches your search.')}
            </p>
          ) : (
            <>
              {drawn.map(({ group, view, rows, count, withShort }) =>
                count ? (
                  <section key={group.key} className="ti-group">
                    <h3>
                      {group.title}
                      <small>
                        {count === group.rows.length
                          ? L(`${group.rows.length} · ${withShort} con abreviaturas`, `${group.rows.length} · ${withShort} with short forms`)
                          : L(`${count} de ${group.rows.length}`, `${count} of ${group.rows.length}`)}
                      </small>
                    </h3>
                    {rows.length > 0 && (
                      <ul className="ti-list">
                        {rows.map((row) => {
                          const chips = view.get(row.id) ?? [];
                          return <Row key={row.id} row={row} chips={chips} sig={signature(chips)} changed={!!edits[row.id]} />;
                        })}
                      </ul>
                    )}
                  </section>
                ) : null,
              )}
              {hidden > 0 && (
                <div className="ti-more">
                  <button type="button" className="btn" onClick={() => setShown((n) => n + PAGE * 2)}>
                    {L(`Mostrar ${Math.min(hidden, PAGE * 2)} más`, `Show ${Math.min(hidden, PAGE * 2)} more`)}
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={() => setShown(Number.MAX_SAFE_INTEGER)}>
                    {L(`Mostrar las ${total}`, `Show all ${total}`)}
                  </button>
                </div>
              )}
            </>
          )}
        </section>

        <aside className="ti-card ti-yours" ref={yours}>
          <h2>{L('Tus cambios', 'Your changes')}</h2>
          {changedIds.length ? (
            <>
              <p className="tip-line">
                {L(
                  `Has cambiado ${changedIds.length} ${changedIds.length === 1 ? 'pieza' : 'piezas'}. Toca un id para ir a ella.`,
                  `You have changed ${changedIds.length} ${changedIds.length === 1 ? 'piece' : 'pieces'}. Tap an id to go to it.`,
                )}
              </p>
              <ul className="ti-changes">
                {changedIds.map((id) => (
                  <li key={id}>
                    <button type="button" className="ti-jump" onClick={() => jump(id)} title={L('Ir a esta pieza', 'Go to this piece')}>
                      <code>{id}</code>
                    </button>
                    <span className="ti-diff">
                      {(edits[id].add ?? []).map((a) => (
                        <b key={`+${a}`} className="ti-plus" title={looksLikePattern(a) ? a : undefined}>
                          +{briefly(id, a, chipsFor(id))}
                        </b>
                      ))}
                      {(edits[id].off ?? []).map((k) => (
                        <s key={`-${k}`} className="ti-minus">
                          {looksLikePattern(k) ? briefly(id, k, chipsFor(id)) : k.toUpperCase()}
                        </s>
                      ))}
                    </span>
                    <button type="button" className="ti-reset" onClick={() => setTypeins(resetForms(edits, [id]))} aria-label={L(`Restablecer ${id}`, `Reset ${id}`)} title={L('Dejarla como viene', 'Put it back as it comes')}>
                      <RotateCcw size={14} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="tip-line">{L('Ninguno todavía: valen las abreviaturas con las que viene el juego.', 'None yet: the short forms the game comes with apply.')}</p>
          )}
          <div className="backup">
            <button type="button" className="btn btn-sm" onClick={exportFile}>
              <Download size={15} aria-hidden="true" />
              {L('Exportar', 'Export')}
            </button>
            <button type="button" className="btn btn-sm" onClick={() => file.current?.click()}>
              <Upload size={15} aria-hidden="true" />
              {L('Importar', 'Import')}
            </button>
            <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => void onFile(e.target.files?.[0])} />
            {confirming ? (
              <span className="confirm">
                {L('¿Deshacer todos tus cambios?', 'Undo all your changes?')}
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  onClick={() => {
                    setTypeins({});
                    setTypeinAuto(null);
                    setConfirming(false);
                    setMessage(L('Todo vuelve a estar como viene.', 'Everything is back as it comes.'));
                  }}
                >
                  {L('Sí, deshacer', 'Yes, undo')}
                </button>
                <button type="button" className="btn btn-sm" onClick={() => setConfirming(false)}>
                  No
                </button>
              </span>
            ) : (
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => setConfirming(true)} disabled={!changedIds.length && auto === SHIPPED_AUTO}>
                <RotateCcw size={15} aria-hidden="true" />
                {L('Restablecer todo', 'Reset everything')}
              </button>
            )}
          </div>
          {message && (
            <p className="q-note" role="status">
              {message}
            </p>
          )}
          <p className="ti-fine">{L('Se guarda solo en este navegador. El archivo exportado sirve para llevarlo a otro.', 'It is kept in this browser only. The exported file takes it to another.')}</p>
        </aside>
      </div>
    </div>
  );
}
