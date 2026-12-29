'use client';

import { useRef, useState, type PointerEvent, type WheelEvent } from 'react';
import Image from 'next/image';

const MAX_SCALE = 4;
const TAP_SCALE = 2.5;
type View = { scale: number; x: number; y: number };
const RESET: View = { scale: 1, x: 0, y: 0 };

/** Fullscreen product photo: tap or +/− to zoom, drag to look around, pinch or scroll on the photo. */
export default function ZoomImage({ src, alt }: { src: string; alt: string }) {
  const [view, setView] = useState<View>(RESET);
  const box = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const moved = useRef(false);

  /* Zoom around (px, py), measured from the centre, and never let the photo leave the frame. */
  function zoomTo(next: (scale: number) => number, px = 0, py = 0, dx = 0, dy = 0) {
    const size = box.current?.getBoundingClientRect();
    if (!size) return;
    setView(current => {
      const scale = Math.min(MAX_SCALE, Math.max(1, next(current.scale)));
      const ratio = scale / current.scale;
      const clamp = (value: number, length: number) => Math.min((length * (scale - 1)) / 2, Math.max((-length * (scale - 1)) / 2, value));
      return { scale, x: clamp(px - (px - current.x) * ratio + dx, size.width), y: clamp(py - (py - current.y) * ratio + dy, size.height) };
    });
  }

  function fromCentre(clientX: number, clientY: number) {
    const size = box.current!.getBoundingClientRect();
    return [clientX - size.left - size.width / 2, clientY - size.top - size.height / 2] as const;
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    if (!pointers.current.size) moved.current = false;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const previous = pointers.current.get(event.pointerId);
    if (!previous) return;
    const point = { x: event.clientX, y: event.clientY };
    const dx = point.x - previous.x, dy = point.y - previous.y;
    const other = [...pointers.current].find(([id]) => id !== event.pointerId)?.[1];
    pointers.current.set(event.pointerId, point);
    if (other) {
      moved.current = true;
      const before = Math.hypot(previous.x - other.x, previous.y - other.y);
      const after = Math.hypot(point.x - other.x, point.y - other.y);
      if (before > 0) zoomTo(scale => scale * (after / before), ...fromCentre((point.x + other.x) / 2, (point.y + other.y) / 2), dx / 2, dy / 2);
    } else if (dx || dy) {
      if (Math.abs(dx) + Math.abs(dy) > 2) moved.current = true;
      zoomTo(scale => scale, 0, 0, dx, dy);
    }
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    if (!pointers.current.delete(event.pointerId) || moved.current || pointers.current.size) return;
    if (view.scale > 1) setView(RESET);
    else zoomTo(() => TAP_SCALE, ...fromCentre(event.clientX, event.clientY));
  }

  function onWheel(event: WheelEvent<HTMLDivElement>) {
    zoomTo(scale => scale * (event.deltaY < 0 ? 1.15 : 1 / 1.15), ...fromCentre(event.clientX, event.clientY));
  }

  return (
    <>
      <div
        ref={box}
        className={`pd-zoom${view.scale > 1 ? ' zoomed' : ''}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={event => pointers.current.delete(event.pointerId)}
        onWheel={onWheel}
      >
        <div className="pd-zoom-layer" style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}>
          {/* Larger than the screen on purpose, so the photo stays sharp when zoomed. */}
          <Image src={src} alt={alt} fill sizes="250vw" style={{ objectFit: 'contain' }} draggable={false} />
        </div>
      </div>
      <div className="pd-zoom-controls">
        <button type="button" onClick={() => zoomTo(scale => scale - 0.75)} disabled={view.scale <= 1} aria-label="Zoom out">−</button>
        <button type="button" onClick={() => zoomTo(scale => scale + 0.75)} disabled={view.scale >= MAX_SCALE} aria-label="Zoom in">+</button>
      </div>
    </>
  );
}
