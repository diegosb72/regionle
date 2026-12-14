/** Parts of the settings screen: the rows of the things in the game, with their short forms, and the add and the pattern forms. */
import { Check, Plus, RotateCcw, TriangleAlert, X } from 'lucide-react';
import { memo, useState, type FormEvent } from 'react';
import { L } from '../lib/i18n';
import { spellingsOf, type Spellings } from '../lib/spellings';
import { useStore } from '../lib/store';
import { cx, looksLikePattern } from '../lib/text';
import { TAB_PATH, TYPEIN_TABS, type ChipView, type TypeinRow, type TypeinTab } from '../lib/typeinList';
import { MAX_PATTERN, SHIPPED_AUTO, addForm, formKey, resetForms, switchForm, type AddError, type TypeinSettings } from '../lib/typeins';

const TAB_BY_PATH = Object.fromEntries(TYPEIN_TABS.map((t) => [TAB_PATH[t], t])) as Record<string, TypeinTab | undefined>;

export function parsePath(path: string): { tab: TypeinTab | null; scope: string } {
  const [a = '', b = ''] = path.split('/');
  return { tab: TAB_BY_PATH[a] ?? null, scope: /^[A-Z]{2}$/.test(b) ? b : '' };
}

export type Only = 'all' | 'short' | 'mine';

/** Rows drawn at first, and how many more each time they are asked for: a list can run to hundreds. */
export const PAGE = 80;

/**
 * A pattern shows as the spellings it takes: all of them while they are this few, the first ones and a
 * way to the rest otherwise.
 */
const FEW = 8;
const FIRST = 6;

/** The spellings of a pattern in a word or two: the first one, and a sign that there are more. */
export const firstOf = (spelt: Spellings): string => (spelt.forms.length > 1 || spelt.more ? `${spelt.forms[0]}…` : spelt.forms[0]);

/**
 * How the patterns of the rows that have been in sight were named, by id and pattern: a change made in
 * one list is called the same from another, where the names of the thing are not at hand.
 */
export const namedBefore = new Map<string, string>();

/**
 * A short form as the list of changes names it: a pattern, by the first spelling it takes, which is how
 * its row shows it when the row is in sight (`chips`).
 */
export function briefly(id: string, text: string, chips?: ChipView[]): string {
  if (!looksLikePattern(text)) return text;
  const k = formKey(text);
  const here = chips?.find((c) => c.key === k)?.spelt;
  if (here) return firstOf(here);
  const before = namedBefore.get(`${id}\n${k}`);
  if (before) return before;
  // Left to the pattern, it is its shortest spelling.
  const bare = spellingsOf(text);
  return bare ? firstOf(bare) : text;
}

const current = (): TypeinSettings => {
  const s = useStore.getState();
  return { auto: s.typeinAuto ?? SHIPPED_AUTO, edits: s.typeins };
};

function addErrorText(why: AddError): string {
  if (why === 'name') return L('Ya vale: es uno de sus nombres.', 'It counts already: it is one of its names.');
  if (why === 'have') return L('Esa ya la tiene.', 'It has that one already.');
  if (why === 'full') return L('Tiene demasiadas: quita alguna antes.', 'It has too many: remove one first.');
  if (why === 'pattern') return L('Ese patrón no se puede leer: revisa sus paréntesis y corchetes.', 'That pattern cannot be read: check its brackets.');
  return L('Escribe letras o números.', 'Type letters or digits.');
}

/** What a short form in force comes to on a map where it is not this thing's alone. */
function clashText(chip: ChipView): string {
  const others = chip.clash ?? [];
  const list = others.length > 3 ? `${others.slice(0, 3).join(', ')}…` : others.join(others.length === 2 ? L(' y ', ' and ') : ', ');
  const text = chip.spelt ? firstOf(chip.spelt) : chip.text;
  if (!others.length) return L(`${text}: en este mapa puede ser más de un nombre, y no vale.`, `${text}: on this map it could be more than one name, and does not count.`);
  if (chip.taken) return L(`${text}: en un mapa donde también esté ${list} vale para las dos.`, `${text}: on a map that also holds ${list} it counts for both.`);
  return L(`${text}: no vale en un mapa donde también esté ${list}.`, `${text}: does not count on a map that also holds ${list}.`);
}

/** The spellings a pattern takes, in one piece: they count or not together, because they are one pattern. */
function Many({ chip, name, spelt, open, onOpen, onFlip }: { chip: ChipView; name: string; spelt: Spellings; open: boolean; onOpen: () => void; onFlip: () => void }) {
  const total = spelt.forms.length;
  const few = total <= FEW;
  const shown = few || open ? spelt.forms : spelt.forms.slice(0, FIRST);
  const left = total - shown.length;
  const own = chip.from === 'own';
  const several = total > 1 || spelt.more;
  const lost = !own && chip.on && !!chip.clash;
  const said = `${shown.slice(0, 3).join(', ')}${total > 3 || spelt.more ? '…' : ''}`;
  // With all of them in sight, it is said that there are more still: a loose pattern takes more than can be read.
  const tail = spelt.more && (few || open) ? L(' … y muchas más', ' … and many more') : '';
  const title = own
    ? `${several ? L('Añadidas por ti. Toca para quitarlas.', 'Added by you. Tap to remove them.') : L('Añadida por ti. Toca para quitarla.', 'Added by you. Tap to remove it.')} (${chip.text})`
    : chip.on
      ? several
        ? L('Valen. Toca para apagarlas todas.', 'They count. Tap to switch them all off.')
        : L('Vale. Toca para apagarla.', 'It counts. Tap to switch it off.')
      : several
        ? L('No valen. Toca para encenderlas todas.', 'They do not count. Tap to switch them all on.')
        : L('No vale. Toca para encenderla.', 'It does not count. Tap to switch it on.');
  return (
    <span className={cx('ti-chip ti-many', own ? 'ti-own' : chip.on ? 'on' : 'off', lost && 'clash', open && 'ti-open')} data-forms={total}>
      <button type="button" className="ti-many-main" aria-pressed={own ? undefined : chip.on} onClick={onFlip} title={title} aria-label={own ? L(`Quitar ${said} de ${name}`, `Remove ${said} from ${name}`) : L(`${said} por ${name}`, `${said} for ${name}`)}>
        {!own && chip.on && (lost ? <TriangleAlert size={13} aria-hidden="true" /> : <Check size={13} aria-hidden="true" />)}
        <span>
          {/* A line may end after a dot, never before one. */}
          {shown.join('\u00a0· ')}
          {tail}
        </span>
        {own && <X size={13} aria-hidden="true" />}
      </button>
      {!few && (
        <button type="button" className="ti-many-more" aria-expanded={open} onClick={onOpen} title={open ? L('Ver solo las primeras', 'Show the first ones only') : L('Ver todas las variantes', 'Show every variant')}>
          {open ? L('menos', 'less') : spelt.more ? L('+más', '+more') : `+${left}`}
        </button>
      )}
    </span>
  );
}

export const Row = memo(
  function Row({ row, chips, changed }: { row: TypeinRow; chips: ChipView[]; changed: boolean; sig: string }) {
    const [text, setText] = useState('');
    const [why, setWhy] = useState<AddError | null>(null);
    /** The pattern whose spellings are all in sight. */
    const [open, setOpen] = useState<string | null>(null);

    const flip = (chip: ChipView) => {
      const s = useStore.getState();
      s.setTypeins(switchForm(s.typeins, row.id, chip, !chip.on));
    };
    const add = (e: FormEvent) => {
      e.preventDefault();
      if (!text.trim()) return;
      const s = useStore.getState();
      const res = addForm(s.typeins, row.id, text, row.item, current());
      if ('error' in res) return setWhy(res.error);
      s.setTypeins(res.edits);
      setText('');
      setWhy(null);
    };
    const reset = () => {
      const s = useStore.getState();
      s.setTypeins(resetForms(s.typeins, [row.id]));
      setWhy(null);
    };
    const clashes = chips.filter((c) => c.on && c.clash);

    return (
      <li className={cx('ti-row', changed && 'ti-changed')} data-id={row.id}>
        <div className="ti-what">
          <span className="ti-name">{row.name}</span>
          <code className="ti-id">{row.id}</code>
          {row.note && <span className="ti-note">{row.note}</span>}
          {row.also.length > 0 && (
            <span className="ti-also">
              {L('También', 'Also')}: {row.also.join(' · ')}
            </span>
          )}
        </div>
        <div className="ti-side">
          <div className="ti-forms">
            {chips.map((chip) => {
              if (chip.spelt) return <Many key={chip.key} chip={chip} name={row.name} spelt={chip.spelt} open={open === chip.key} onOpen={() => setOpen(open === chip.key ? null : chip.key)} onFlip={() => flip(chip)} />;
              // A pattern written with signs that cannot be spelt out stays as it was written.
              return chip.from === 'own' ? (
                <button key={chip.key} type="button" className={cx('ti-chip ti-own', chip.pattern && 'ti-raw')} onClick={() => flip(chip)} title={L('Añadida por ti. Toca para quitarla.', 'Added by you. Tap to remove it.')} aria-label={L(`Quitar ${chip.text} de ${row.name}`, `Remove ${chip.text} from ${row.name}`)}>
                  <span>{chip.text}</span>
                  <X size={13} aria-hidden="true" />
                </button>
              ) : (
                <button
                  key={chip.key}
                  type="button"
                  className={cx('ti-chip', chip.on ? 'on' : 'off', chip.on && chip.clash && 'clash', chip.pattern && 'ti-raw')}
                  aria-pressed={chip.on}
                  onClick={() => flip(chip)}
                  title={chip.on ? L('Vale. Toca para apagarla.', 'It counts. Tap to switch it off.') : L('No vale. Toca para encenderla.', 'It does not count. Tap to switch it on.')}
                  aria-label={L(`${chip.text} por ${row.name}`, `${chip.text} for ${row.name}`)}
                >
                  {chip.on && (chip.clash ? <TriangleAlert size={13} aria-hidden="true" /> : <Check size={13} aria-hidden="true" />)}
                  <span>{chip.text}</span>
                </button>
              );
            })}
            <form className="ti-add" onSubmit={add}>
              <input
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  setWhy(null);
                }}
                placeholder={L('Añadir…', 'Add…')}
                maxLength={MAX_PATTERN + 2}
                autoCapitalize="characters"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="done"
                aria-label={L(`Añadir una abreviatura a ${row.name}`, `Add a short form to ${row.name}`)}
              />
              <button type="submit" disabled={!text.trim()} aria-label={L('Añadir', 'Add')}>
                <Plus size={14} aria-hidden="true" />
              </button>
            </form>
            {changed && (
              <button type="button" className="ti-reset" onClick={reset} title={L('Dejarla como viene', 'Put it back as it comes')} aria-label={L(`Restablecer ${row.name}`, `Reset ${row.name}`)}>
                <RotateCcw size={14} aria-hidden="true" />
              </button>
            )}
          </div>
          {why && (
            <p className="ti-msg ti-msg-bad" role="status">
              {addErrorText(why)}
            </p>
          )}
          {clashes.map((c) => (
            <p key={c.key} className="ti-msg">
              {clashText(c)}
            </p>
          ))}
        </div>
      </li>
    );
  },
  (a, b) => a.row === b.row && a.sig === b.sig && a.changed === b.changed,
);

/** What a row shows of its short forms. The spellings of a pattern change only by those that it loses to other things. */
export const signature = (chips: ChipView[]): string => chips.map((c) => `${c.key}:${c.text}:${c.from}:${c.on ? 1 : 0}:${c.usual ? 1 : 0}:${c.clash ? `${c.taken ? 't' : 'f'}${c.clash.join(',')}` : ''}:${c.lost?.join(',') ?? ''}`).join('|');
