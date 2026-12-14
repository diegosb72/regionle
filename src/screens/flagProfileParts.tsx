/** Parts of the flag profile page: the photo and its credit and licence, the sources, the place, the arms and the list of facts. */
import { ExternalLink } from 'lucide-react';
import { useMemo, type CSSProperties, type ReactNode } from 'react';
import { loadFacts } from '../lib/facts';
import { commonsPage, type CreditsFile, type FlagCard } from '../lib/flags';
import { L, fmtDay, getLang, nm } from '../lib/i18n';
import { locator } from '../lib/profileMap';
import { photoSet, photoSrc, type ProfileArms, type ProfilePhoto, type ProfileSource, type Said, type SaidIn } from '../lib/profiles';
import { cx } from '../lib/text';
import type { Country, Geo } from '../lib/types';
import './flagProfile.css';

export type Facts = Awaited<ReturnType<typeof loadFacts>>;

export const say = (text: Said): string => (getLang() === 'en' ? text.en : text.es);
/** What is said in the language on screen, where it is said in it. */
export const sayIn = (text: SaidIn | undefined): string | undefined => (getLang() === 'en' ? text?.en : text?.es) || undefined;
/** The same, or failing that what is said in the other language: a page to read is better in another language than not at all. */
export const sayAny = (text: SaidIn | undefined): string | undefined => sayIn(text) ?? text?.en ?? text?.es;
export const paragraphs = (text: { es: string[]; en: string[] }): string[] => (getLang() === 'en' ? text.en : text.es);
/** A day of a sheet as it is read: «19 de noviembre de 1889», or the year alone where only the year is known. */
export const dayText = (day: string): string => (/^\d{4}$/.test(day) ? day : fmtDay(day, true));

/** «5.º» · “5th”. */
export function nth(n: number): string {
  if (getLang() !== 'en') return `${n}.º`;
  const two = n % 100;
  const end = two >= 11 && two <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');
  return `${n}${end}`;
}

/**
 * How Wikipedia begins to tell of something, and whose that text is, under it: Wikipedia's, shortened, on
 * the terms it is given on, with the page it comes from to read on. `more` is what the link to that page
 * says, and `of` what it is called for whoever hears it apart from the text: where it leads and what of.
 */
export function Lead({ text, page, more, of }: { text: string[]; page: string | undefined; more: string; of: string }) {
  return (
    <>
      {text.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      <p className="fp-from">
        {L('De Wikipedia, abreviado', 'From Wikipedia, abridged')} ·{' '}
        <a href={L('https://creativecommons.org/licenses/by-sa/4.0/deed.es', 'https://creativecommons.org/licenses/by-sa/4.0/')} target="_blank" rel="noopener noreferrer license">
          CC BY-SA 4.0
        </a>
        {page && (
          <>
            {' · '}
            <a href={page} target="_blank" rel="noopener noreferrer" aria-label={of}>
              {more}
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          </>
        )}
      </p>
    </>
  );
}

/** Sources for text written for the game; unlike the Wikipedia lead, it is not a quotation of any one page. */
export function Sources({ sources }: { sources: ProfileSource[] | undefined }) {
  if (!sources?.length) return null;
  return (
    <p className="fp-from fp-sources">
      {sources.length === 1 ? L('Fuente:', 'Source:') : L('Fuentes:', 'Sources:')}{' '}
      {sources.map((source, i) => (
        <span key={source.url}>
          {i > 0 && ' · '}
          <a href={source.url} target="_blank" rel="noopener noreferrer">
            {say(source.title)}
            <ExternalLink size={12} aria-hidden="true" />
          </a>
        </span>
      ))}
    </p>
  );
}

/** What a picture of Commons says of whose it is: its title there, who made it and the terms it is given on. */
type Owned = Pick<ProfilePhoto, 'title' | 'by' | 'byUrl' | 'licence' | 'licenceUrl'>;

/** The terms a picture is given on, as they are written here: its licence, with where it is written. */
function Licence({ photo }: { photo: Owned }) {
  // The two that Commons names in English words, and not by letters: free of rights, and free as long as its author is named.
  const name = photo.licence === 'Public domain' ? L('Dominio público', 'Public domain') : photo.licence === 'Attribution' ? L('Uso libre con atribución', 'Free use with attribution') : photo.licence;
  return photo.licenceUrl ? (
    <a href={photo.licenceUrl} target="_blank" rel="noopener noreferrer license">
      {name}
    </a>
  ) : (
    <>{name}</>
  );
}

/** Whose a picture is: who made it, on what terms, its page in Commons, and what we changed. */
export function Credit({ photo, adjusted }: { photo: Owned; adjusted?: 'head' | 'photo' }) {
  return (
    <small className="fp-credit">
      {photo.by && (
        <>
          {photo.byUrl ? <a href={photo.byUrl} target="_blank" rel="noopener noreferrer">{photo.by}</a> : photo.by}
          {' · '}
        </>
      )}
      <Licence photo={photo} /> ·{' '}
      <a href={commonsPage(photo.title)} target="_blank" rel="noopener noreferrer">
        Wikimedia Commons
        <ExternalLink size={11} aria-hidden="true" />
      </a>
      {adjusted && <> · {adjusted === 'head' ? L('reducida a WebP y reencuadrada', 'resized to WebP and reframed') : L('reducida a WebP', 'resized to WebP')}</>}
    </small>
  );
}

/** A photograph with what is seen in it and whose it is, under it. `sizes` tells the browser how wide it will be shown. */
export function Photo({ photo, sizes, lazy = true, className }: { photo: ProfilePhoto; sizes: string; lazy?: boolean; className?: string }) {
  const focus = photo.focus ? ({ objectPosition: `${photo.focus[0]}% ${photo.focus[1]}%` } as CSSProperties) : undefined;
  return (
    <figure className={className}>
      <img
        src={photoSrc(photo.file, photo.sizes[0])}
        srcSet={photoSet(photo)}
        sizes={sizes}
        width={photo.w}
        height={photo.h}
        // What is seen in it is said under it, once.
        alt=""
        style={focus}
        loading={lazy ? 'lazy' : undefined}
        decoding="async"
        draggable={false}
      />
      <figcaption>
        {say(photo)} <Credit photo={photo} adjusted={className === 'fp-hero' ? 'head' : 'photo'} />
      </figcaption>
    </figure>
  );
}

/** A flag of the gallery, in the shape it has. */
export function FlagPicture({ card, alt, className, large }: { card: FlagCard; alt: string; className?: string; large?: boolean }) {
  return <img className={className} style={{ aspectRatio: String(card.ratio) }} src={large ? card.src : card.small} alt={alt} loading="lazy" decoding="async" draggable={false} />;
}

/** A Commons flag under a licence requiring credit, named beside the drawing rather than only in the gallery. */
export function FlagCredit({ card, credits }: { card: FlagCard; credits: CreditsFile | null }) {
  const file = card.file ? credits?.files[card.file] : undefined;
  const licence = file ? credits?.licences[file[2]] : undefined;
  if (!file || !licence || licence[0] === 'Public domain' || licence[0] === 'CC0') return null;
  return <Credit photo={{ title: file[0], by: file[1], licence: licence[0], licenceUrl: licence[1]?.replace(/^http:/, 'https:') }} />;
}

/** Where the country is: the half of the globe that has it in the middle. */
export function Where({ geo, country, under }: { geo: ReadonlyMap<string, Geo>; country: Country; under: string }) {
  const size = 220;
  const drawn = useMemo(() => locator(geo, country.id, country.lp, size), [geo, country]);
  if (!drawn) return null;
  return (
    <figure className="fp-where">
      <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={L(`Dónde está ${nm(country.n)} en el mundo`, `Where ${nm(country.n)} is in the world`)}>
        <path className="fp-sea" d={drawn.globe} />
        <path className="fp-land" d={drawn.land} />
        <path className="fp-own" d={drawn.own} />
        {drawn.ring && <circle className="fp-ring" cx={drawn.ring[0]} cy={drawn.ring[1]} r={9} />}
      </svg>
      <figcaption>{under}</figcaption>
    </figure>
  );
}

/**
 * The coat of arms of the country — or the emblem or the seal it has instead —, small: what it is, and under
 * that whose the drawing is. What is not drawn of it lets the sheet show through.
 */
export function Arms({ arms }: { arms: ProfileArms }) {
  return (
    <figure className="fp-arms">
      <img src={photoSrc(arms.file, arms.w)} width={arms.w} height={arms.h} alt="" loading="lazy" decoding="async" draggable={false} />
      <figcaption>
        {arms.kind === 'emblem' ? L('Emblema', 'Emblem') : arms.kind === 'seal' ? L('Sello', 'Seal') : L('Escudo', 'Coat of arms')} <Credit photo={arms} />
      </figcaption>
    </figure>
  );
}

/** A figure of the sheet: its name, what it is and what is said beside it. */
export interface Row {
  name: string;
  value: ReactNode;
  note?: string;
}

export function FactList({ rows, className }: { rows: Row[]; className?: string }) {
  return (
    <dl className={cx('fp-facts', className)}>
      {rows.map((row) => (
        <div key={row.name}>
          <dt>{row.name}</dt>
          <dd>
            {row.value}
            {row.note && <small> {row.note}</small>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
