'use client';

import { useEffect, useMemo, useRef } from 'react';

const HANG_TAGS = [
  { word: 'Wear',   bg: '#CBA49F', fg: '#4D0E13' },
  { word: 'your',   bg: '#DBC4AC', fg: '#4D0E13' },
  { word: 'story.', bg: '#4D0E13', fg: '#EEE4DA' },
] as const;

export default function HangingTagline({ compact = false }: { compact?: boolean }) {
  const itemRefs = useRef<(HTMLDivElement | null)[]>([null, null, null]);

  const phys = useRef([
    { angle: -0.14, vel:  0.012, dragging: false, startX: 0, startAngle: 0 },
    { angle:  0.09, vel: -0.009, dragging: false, startX: 0, startAngle: 0 },
    { angle: -0.11, vel:  0.016, dragging: false, startX: 0, startAngle: 0 },
  ]);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const DAMP = 0.966, G = 0.52, L = 1.08;
    const tick = () => {
      phys.current.forEach((p, i) => {
        if (!p.dragging) {
          p.vel = (p.vel + -(G / L) * Math.sin(p.angle) * 0.016) * DAMP;
          p.angle += p.vel;
        }
        const el = itemRefs.current[i];
        if (el) el.style.transform = `rotate(${p.angle * (180 / Math.PI)}deg)`;
      });
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const handlers = useMemo(() =>
    HANG_TAGS.map((_, i) => ({
      onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        const p = phys.current[i];
        p.dragging = true; p.startX = e.clientX; p.startAngle = p.angle; p.vel = 0;
      },
      onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
        const p = phys.current[i];
        if (!p.dragging) return;
        const dx = e.clientX - p.startX;
        p.vel = (Math.max(-0.72, Math.min(0.72, p.startAngle + dx / 82)) - p.angle) * 0.28;
        p.angle = Math.max(-0.72, Math.min(0.72, p.startAngle + dx / 82));
      },
      onPointerUp()    { phys.current[i].dragging = false; },
      onPointerCancel(){ phys.current[i].dragging = false; },
      onMouseEnter()   {
        const p = phys.current[i];
        if (!p.dragging) p.vel += (i % 2 === 0 ? 0.028 : -0.028) + (Math.random() - 0.5) * 0.02;
      },
    })),
  []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={`ht-root${compact ? ' ht-root--compact' : ''}`} aria-label="Wear your story">
      <div className="ht-rail" aria-hidden="true" />
      <div className="ht-tags" role="heading" aria-level={1}>
        {HANG_TAGS.map((tag, i) => (
          <div
            key={i}
            className="ht-item"
            ref={el => { itemRefs.current[i] = el; }}
            {...(handlers[i] as object)}
          >
            <div className="ht-chain" aria-hidden="true">
              <div className="ht-line" />
              <div className="ht-bead" />
            </div>
            <div className="ht-tag" style={{ background: tag.bg, color: tag.fg }}>
              {tag.word}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
