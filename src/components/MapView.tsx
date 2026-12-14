import 'd3-transition';

import { Expand, Maximize, Minus, Plus, Shrink } from 'lucide-react';
import { forwardRef } from 'react';

import { L } from '../lib/i18n';

import { cx } from '../lib/text';

import { MapHandle } from './mapTypes';
import { Backdrop, Land, LinePath, OutlinePath, ShapePath } from './mapShapes';
import { Grid } from './mapGrid';
import { Overlay } from './mapOverlay';
import { useMapView, Props } from './mapViewState';
export type { Paint, MapHandle, MarkKind, FocusOpts, Trace } from './mapTypes';
export const MapView = forwardRef<MapHandle, Props>(function MapView(props, ref) {
  const { cross, cursor, cursorText, detail, full, fullLabel, g, gridRef, gridShapes, gridView, halos, hintId, hotRef, idAt, keyable, keying, keysHint, linkLines, markPoints, onKeyDown, overlayRef, rawId, rootRef, seeAll, setKeying, spoken, svgRef, tRef, tipFn, tipRef, traceLines, wasKeying, wrapRef, zoomBy } = useMapView(props, ref);
  const { blind, deck, grid, labels, onPick, onPoint, only, paint, pickable, pinned, pressable, tags } = props;

  return (
    <div className="map" ref={wrapRef}>
      <svg
        ref={svgRef}
        className={cx('map-svg', (pickable || pressable) && 'pickable', blind && 'blind', onPoint && 'pointable', deck.outline.length > 12 && 'dense')}
        role={keyable ? 'application' : 'img'}
        aria-roledescription={keyable ? L('mapa', 'map') : undefined}
        aria-label={L(`Mapa: ${deck.title}`, `Map: ${deck.title}`)}
        aria-describedby={keyable ? hintId : undefined}
        tabIndex={keyable ? 0 : undefined}
        onKeyDown={onKeyDown}
        onPointerDown={() => {
          wasKeying.current = false;
          if (keying) setKeying(false);
        }}
        onFocus={() => {
          wasKeying.current = false;
        }}
        onBlur={() => {
          wasKeying.current = keying;
          if (keying) setKeying(false);
        }}
        onClick={(e) => {
          if (onPoint) {
            const svg = svgRef.current;
            if (!svg) return;
            const t = tRef.current;
            const box = svg.getBoundingClientRect();
            const ll = g.view.projection.invert?.([(e.clientX - box.left - t.x) / t.k, (e.clientY - box.top - t.y) / t.k]);
            if (ll && Number.isFinite(ll[0]) && Number.isFinite(ll[1])) onPoint([ll[0], ll[1]]);
            return;
          }
          const id = idAt(e);
          if (id && onPick) onPick(id);
        }}
        onPointerMove={(e) => {
          const el = tipRef.current;
          if (!el || e.pointerType !== 'mouse' || e.buttons) return;
          const id = idAt(e);
          // The dot a click would take lights up: with overlapping click areas, `:hover` would point at the wrong one.
          const dot = id && e.target instanceof Element && e.target.matches('.m-dot, .m-dot-hit') ? svgRef.current?.querySelector(`.m-dot[data-id="${CSS.escape(id)}"]`) ?? null : null;
          if (dot !== hotRef.current) {
            hotRef.current?.classList.remove('hot');
            dot?.classList.add('hot');
            hotRef.current = dot;
          }
          const extra = id ? null : rawId(e.target, 'data-x');
          const text = id ? tipFn.current?.(id) : extra ? `${g.extras.find((x) => x.id === extra)?.name ?? ''} · ${L('no se pregunta', 'not asked')}` : null;
          if (!text) {
            el.style.opacity = '0';
            return;
          }
          const box = wrapRef.current!.getBoundingClientRect();
          el.textContent = text;
          el.style.opacity = '1';
          el.style.transform = `translate(${Math.min(e.clientX - box.left + 14, box.width - el.offsetWidth - 6)}px, ${Math.max(4, e.clientY - box.top - 34)}px)`;
        }}
        onPointerLeave={() => {
          if (tipRef.current) tipRef.current.style.opacity = '0';
          hotRef.current?.classList.remove('hot');
          hotRef.current = null;
        }}
      >
        <defs>
          <pattern id="m-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="6" height="6" className="m-hatch-bg" />
            <line x1="0" y1="0" x2="0" y2="6" className="m-hatch-line" />
          </pattern>
          {/* Textures of the colour-blind palette: stripes for a miss, dots for a right answer with help. They keep their size on screen. */}
          <pattern id="m-cb-bad" data-fixed="45" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="7" height="7" className="m-cb-bg-bad" />
            <line x1="0" y1="0" x2="0" y2="7" strokeWidth="2.4" className="m-cb-ink" />
          </pattern>
          <pattern id="m-cb-warn" data-fixed="0" width="7" height="7" patternUnits="userSpaceOnUse">
            <rect width="7" height="7" className="m-cb-bg-warn" />
            <circle cx="3.5" cy="3.5" r="1.3" stroke="none" className="m-cb-ink" />
          </pattern>
          {/* A piece that a route cannot go through (games/journey.css): a lattice, whatever the palette. */}
          <pattern id="m-shut" data-fixed="45" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="8" height="8" className="m-shut-bg" />
            <path d="M0 0V8M0 0H8" strokeWidth="2.2" className="m-shut-ink" />
          </pattern>
        </defs>
        <g ref={rootRef}>
          {/* A grid of its own takes the place of the faint one under the land: two would not be told apart. */}
          <Backdrop sphere={g.sphere} grat={grid ? '' : g.grat} />
          {g.under.length > 0 && (
            <g className="m-items m-under">
              {(only ? g.under.filter((s) => only.has(s.id)) : g.under).map((s) => (
                <ShapePath key={s.id} id={s.id} d={s.d} st={paint?.[s.id]} cls={s.cls} />
              ))}
            </g>
          )}
          <Land ctx={g.ctx} base={g.base} />
          <g className="m-items">
            {(only ? g.over.filter((s) => only.has(s.id)) : g.over).map((s) =>
              s.kind === 'line' ? (
                <LinePath key={s.id} id={s.id} d={s.d} st={paint?.[s.id]} cls={s.cls} />
              ) : (
                <ShapePath key={s.id} id={s.id} d={detail?.has(s.id) ? g.fullOf(s.id) : s.d} st={paint?.[s.id]} cls={s.cls} />
              ),
            )}
          </g>
          {g.extras.map((e) => (
            <path key={e.id} className="m-extra" d={e.d} data-x={e.id} />
          ))}
          {g.outlines.map((o) => (
            <OutlinePath key={o.id} d={detail?.has(o.id) ? g.fullOf(o.id) : o.d} />
          ))}
          {gridShapes && <Grid ref={gridRef} lines={gridShapes} step={grid!} view={gridView} />}
          {traceLines.length > 0 && (
            <g className="m-traces">
              {/* Each line twice: a wide pale one under it, so that it stands out over any colour. */}
              {traceLines.map((t, i) => (
                <path key={`c${i}`} className="m-trace-case" d={t.d} />
              ))}
              {traceLines.map((t, i) => (
                <path key={i} className={`m-trace st-${t.st}`} d={t.d} />
              ))}
            </g>
          )}
          {linkLines.length > 0 && (
            <g className="m-links">
              {linkLines.map(([x1, y1, x2, y2], i) => (
                <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />
              ))}
            </g>
          )}
          <g className="m-halos">
            {halos.map(({ s, st, r, keep }) => (
              <g key={s.id} transform={`translate(${(s.x0 + s.x1) / 2} ${(s.y0 + s.y1) / 2})`} data-halo={keep ? 0 : s.land}>
                <circle r={r} className={`m-halo st-${st}`} />
              </g>
            ))}
          </g>
          {keying && cursor && cursor.kind !== 'point' && (
            <g className={cx('m-cur', cursor.kind === 'line' && 'm-cur-ln')}>
              <path className="m-cur-halo" d={g.fullOf(cursor.id)} />
              <path className="m-cur-line" d={g.fullOf(cursor.id)} />
            </g>
          )}
          <Overlay
            ref={overlayRef}
            shapes={g.shapes}
            paint={paint}
            labels={labels}
            pinned={pinned}
            tags={tags}
            only={only}
            marks={markPoints}
            cursor={keying ? cursor : null}
            cursorText={keying ? cursorText : null}
            cross={keying && onPoint ? cross : null}
          />
        </g>
      </svg>
      {keyable && (
        <>
          {/* Shown while the map has the keyboard, and read out as its description. */}
          <p className="map-keys" id={hintId}>
            {keysHint}
          </p>
          <p className="sr-only" role="status">
            {spoken}
          </p>
        </>
      )}
      <div className="map-tip" ref={tipRef} aria-hidden="true" />
      <div className="map-ctl">
        <button type="button" onClick={() => zoomBy(1.7)} aria-label={L('Acercar', 'Zoom in')} title={L('Acercar', 'Zoom in')}>
          <Plus size={18} aria-hidden="true" />
        </button>
        <button type="button" onClick={() => zoomBy(1 / 1.7)} aria-label={L('Alejar', 'Zoom out')} title={L('Alejar', 'Zoom out')}>
          <Minus size={18} aria-hidden="true" />
        </button>
        <button type="button" onClick={seeAll} aria-label={L('Ver todo', 'See everything')} title={L('Ver todo', 'See everything')}>
          <Maximize size={16} aria-hidden="true" />
        </button>
        {/* The whole game, not the map alone: the question stays next to it. */}
        {full.can && (
          <button type="button" className="map-full" onClick={full.toggle} aria-pressed={full.on} aria-label={fullLabel} title={fullLabel}>
            {full.on ? <Shrink size={16} aria-hidden="true" /> : <Expand size={16} aria-hidden="true" />}
          </button>
        )}
      </div>
    </div>
  );
});
