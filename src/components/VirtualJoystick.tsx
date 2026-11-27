import React, { useCallback, useEffect, useRef, useState } from 'react';

interface VirtualJoystickProps {
  /** Dipanggil dengan vektor arah (x, y) bernilai -1..1. (0, 0) = joystick dilepas. */
  onMove: (x: number, y: number) => void;
}

/** Jarak geser minimum (0..1) sebelum karakter mulai bergerak. */
const DEADZONE = 0.2;
/**
 * Jika arah jempol hanya meleset sedikit (sekitar 20°) dari sumbu horizontal/vertikal,
 * arah dikunci lurus supaya mudah masuk lorong sempit di arena.
 */
const AXIS_SNAP = 0.38;
/** Seberapa jauh knob boleh bergeser, sebagai pecahan dari jari-jari base. */
const TRAVEL = 0.58;

export const VirtualJoystick: React.FC<VirtualJoystickProps> = ({ onMove }) => {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const onMoveRef = useRef(onMove);
  onMoveRef.current = onMove;

  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  const update = useCallback((clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const radius = rect.width / 2;
    const travel = radius * TRAVEL;
    const dx = clientX - (rect.left + radius);
    const dy = clientY - (rect.top + rect.height / 2);
    const dist = Math.hypot(dx, dy);

    if (dist < 0.001) {
      setKnob({ x: 0, y: 0 });
      onMoveRef.current(0, 0);
      return;
    }

    const shown = Math.min(dist, travel);
    setKnob({ x: (dx / dist) * shown, y: (dy / dist) * shown });

    if (shown / travel < DEADZONE) {
      onMoveRef.current(0, 0);
      return;
    }

    let ux = dx / dist;
    let uy = dy / dist;
    if (Math.abs(uy) < AXIS_SNAP * Math.abs(ux)) {
      ux = Math.sign(ux);
      uy = 0;
    } else if (Math.abs(ux) < AXIS_SNAP * Math.abs(uy)) {
      uy = Math.sign(uy);
      ux = 0;
    }
    onMoveRef.current(ux, uy);
  }, []);

  const release = useCallback(() => {
    pointerIdRef.current = null;
    setActive(false);
    setKnob({ x: 0, y: 0 });
    onMoveRef.current(0, 0);
  }, []);

  // Pastikan karakter berhenti kalau joystick hilang (pause / game over).
  useEffect(() => {
    return () => onMoveRef.current(0, 0);
  }, []);

  return (
    <div
      ref={baseRef}
      role="application"
      aria-label="Joystick gerak"
      onContextMenu={(e) => e.preventDefault()}
      onPointerDown={(e) => {
        if (pointerIdRef.current !== null) return;
        pointerIdRef.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        setActive(true);
        update(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (e.pointerId === pointerIdRef.current) update(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (e.pointerId === pointerIdRef.current) release();
      }}
      onPointerCancel={(e) => {
        if (e.pointerId === pointerIdRef.current) release();
      }}
      onLostPointerCapture={(e) => {
        if (e.pointerId === pointerIdRef.current) release();
      }}
      className={`relative w-full h-full rounded-full border-2 touch-none select-none ${
        active ? 'bg-slate-800/70 border-slate-400' : 'bg-slate-900/60 border-slate-600'
      }`}
    >
      {/* Penanda 4 arah (hanya hiasan) */}
      <span className="absolute left-1/2 top-1.5 -translate-x-1/2 text-[10px] leading-none text-slate-500 pointer-events-none">▲</span>
      <span className="absolute left-1/2 bottom-1.5 -translate-x-1/2 text-[10px] leading-none text-slate-500 pointer-events-none">▼</span>
      <span className="absolute top-1/2 left-1.5 -translate-y-1/2 text-[10px] leading-none text-slate-500 pointer-events-none">◀</span>
      <span className="absolute top-1/2 right-1.5 -translate-y-1/2 text-[10px] leading-none text-slate-500 pointer-events-none">▶</span>

      {/* Knob */}
      <div
        className={`absolute left-1/2 top-1/2 w-[42%] h-[42%] -ml-[21%] -mt-[21%] rounded-full pointer-events-none border-2 ${
          active ? 'bg-amber-300 border-amber-100' : 'bg-slate-300/90 border-slate-100'
        } shadow-lg`}
        style={{
          transform: `translate(${knob.x}px, ${knob.y}px)`,
          transition: active ? 'none' : 'transform 80ms ease-out',
        }}
      />
    </div>
  );
};
