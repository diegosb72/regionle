/**
 * The overlay of the map: the labels, the marks, the cursor and the paint of the shapes over the land.
 */

import 'd3-transition';

import { forwardRef, memo, useImperativeHandle, useMemo, useRef, useState } from 'react';

import { TEXT_SCALE, labelScale } from '../lib/reading';
import { useStore } from '../lib/store';
import { cx } from '../lib/text';

import { OverlayHandle, OverlayProps, Shape } from './mapTypes';
import { RING_R, STEPS, pickRings } from './mapShapes';
/**
 * Rings and names: the only parts of the map that keep their size on screen. They live in their own
 * component so that zooming a map of thousands of shapes re-renders nothing else, and only what is
 * visible at the current zoom is in the document at all.
 */
export const Overlay = memo(
  forwardRef<OverlayHandle, OverlayProps>(function Overlay({ shapes, paint, labels, pinned, tags, only, marks, cursor, cursorText, cross }, ref) {
    const gRef = useRef<SVGGElement>(null);
    const stepRef = useRef<number | null>(null);
    const [step, setStep] = useState<number | null>(null);

    useImperativeHandle(
      ref,
      () => ({
        zoomed(k) {
          gRef.current?.style.setProperty('--ik', String(1 / k));
          const next = Math.floor(Math.log2(k) * STEPS);
          if (next !== stepRef.current) {
            stepRef.current = next;
            setStep(next);
          }
        },
      }),
      [],
    );

    const k = step == null ? 0 : 2 ** (step / STEPS);
    // A larger letter, or the typeface for dyslexia, and each name takes more room: fewer of them fit.
    const textSize = useStore((st) => st.textSize);
    const dyslexia = useStore((st) => st.dyslexia);
    const tall = TEXT_SCALE[textSize];
    const wide = labelScale({ textSize, dyslexia });
    const rings = useMemo(() => (k ? pickRings(only ? shapes.filter((s) => only.has(s.id)) : shapes, k, paint) : []), [shapes, k, paint, only]);

    const dots = useMemo(() => shapes.filter((s) => s.kind === 'point' && (!only || only.has(s.id))), [shapes, only]);
    const named = useMemo(() => {
      if (!labels && !pinned?.size) return [];
      const out: { s: Shape; min: number; pin: boolean; text: string; tag: boolean }[] = [];
      for (const s of shapes) {
        const pin = !!pinned?.has(s.id);
        if (!pin && !(labels === 'all' || labels?.has(s.id))) continue;
        if (only && !only.has(s.id)) continue;
        const tag = tags?.get(s.id);
        const text = tag ?? s.name;
        // A dot has no room of its own: whether its name fits depends on what lies around it, and is settled below.
        const room = s.kind === 'point' ? Infinity : Math.max(s.x1 - s.x0, (s.y1 - s.y0) * 0.6, 0.02);
        out.push({ s, pin, text, tag: tag != null, min: pin ? 0 : ((text.length * 6.3 * wide + 8) * 0.9) / room });
      }
      return out;
    }, [shapes, labels, pinned, tags, only, wide]);
    /** Maps of dots, and physical maps that mix kinds lying on top of one another (a river crossing a desert): names can collide. */
    const crowded = useMemo(() => shapes.some((s) => s.kind !== 'area' || !!s.cls), [shapes]);
    const shown = useMemo(() => {
      if (!k) return [];
      const fit = named.filter((l) => l.min <= k);
      if (!crowded || !fit.length) return fit;
      // Pinned names first, then those of the bigger features; a name that would sit on another, or on a dot, waits for more zoom.
      const placed: [number, number, number][] = [];
      return [...fit]
        .sort((a, b) => Number(b.pin) - Number(a.pin) || a.min - b.min)
        .filter((l) => {
          const half = (l.text.length * 6.3 * wide + 10) / 2;
          const x = l.s.x * k;
          const y = l.s.y * k - (l.s.kind === 'point' ? 12 * tall : 0);
          if (!l.pin) {
            if (placed.some((q) => Math.abs(q[0] - x) < q[2] + half && Math.abs(q[1] - y) < 15 * tall)) return false;
            if (l.s.kind === 'point' && dots.some((d) => d !== l.s && Math.abs(d.x * k - x) < half + 6 && Math.abs(d.y * k - y) < 13 * tall)) return false;
          }
          placed.push([x, y, half]);
          return true;
        });
    }, [named, k, crowded, dots, wide, tall]);

    const cursorSmall = !!cursor && (cursor.kind === 'point' || cursor.size * k < 26);

    return (
      <g ref={gRef}>
        <g className="m-rings">
          {rings.map((s) => (
            <g key={s.id} transform={`translate(${s.x} ${s.y})`}>
              <circle r={RING_R} data-id={s.id} className={cx('m-ring', paint?.[s.id] && `st-${paint[s.id]}`)} />
            </g>
          ))}
        </g>
        {dots.length > 0 && (
          <g className="m-dots">
            {dots.map((s) => (
              <g key={s.id} transform={`translate(${s.x} ${s.y})`}>
                {s.cls === 'peak' ? (
                  <path d="M0 -6.4 6.2 4.6H-6.2Z" data-id={s.id} className={cx('m-dot', 'k-peak', paint?.[s.id] && `st-${paint[s.id]}`)} />
                ) : s.cls === 'cape' ? (
                  <path d="M0 -6 6 0 0 6 -6 0Z" data-id={s.id} className={cx('m-dot', 'k-cape', paint?.[s.id] && `st-${paint[s.id]}`)} />
                ) : s.cls === 'fall' ? (
                  <path d="M0 -7C2.6 -3.4 5 -0.6 5 2a5 5 0 0 1-10 0C-5 -0.6 -2.6 -3.4 0 -7Z" data-id={s.id} className={cx('m-dot', 'k-fall', paint?.[s.id] && `st-${paint[s.id]}`)} />
                ) : (
                  <circle r={4.6} data-id={s.id} className={cx('m-dot', paint?.[s.id] && `st-${paint[s.id]}`)} />
                )}
                <circle r={13} data-id={s.id} className="m-dot-hit" />
              </g>
            ))}
          </g>
        )}
        {marks && marks.length > 0 && (
          <g className="m-marks">
            {marks.map((m, i) => (
              <g key={i} transform={`translate(${m.x} ${m.y})`}>
                <g className={`m-mark m-mark-${m.kind}`}>
                  <circle r={9} className="m-mark-ring" />
                  <path d="M-5 -5 5 5M5 -5-5 5" />
                </g>
              </g>
            ))}
          </g>
        )}
        <g className="m-labels">
          {shown.map(({ s, pin, text, tag }) =>
            // The name under the keyboard cursor is written by the cursor itself.
            cursorText && s.id === cursor?.id ? null : (
              <g key={s.id} transform={`translate(${s.x} ${s.y})`}>
                <text className={cx('m-lbl', pin && 'm-lbl-pin', tag && 'm-lbl-tag')} y={s.kind === 'point' ? -12 * tall : undefined}>
                  {text}
                </text>
              </g>
            ),
          )}
        </g>
        {cursor && (
          <g transform={`translate(${cursor.x} ${cursor.y})`} className="m-cur-at">
            {/* A dot, or a piece too small for its outline to be seen, gets a ring around it. */}
            {cursorSmall && <circle r={cursor.kind === 'point' ? 11 : RING_R + 5} className="m-cur-ring" />}
            {cursorText && (
              <text className="m-lbl m-lbl-pin m-lbl-cur" y={cursorSmall ? -(cursor.kind === 'point' ? 11 + 11 * tall : RING_R + 5 + 11 * tall) : undefined}>
                {cursorText}
              </text>
            )}
          </g>
        )}
        {cross && (
          <g transform={`translate(${cross[0]} ${cross[1]})`}>
            <g className="m-cross">
              <circle r={12} />
              <path d="M-22 0H-5M5 0H22M0 -22V-5M0 5V22" />
            </g>
          </g>
        )}
      </g>
    );
  }),
);
