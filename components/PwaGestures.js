'use client';

import { useEffect, useState } from 'react';

const TRIGGER = 70; // px of visible pull needed to refresh
const MAX = 110;

/** Is the touch inside something that is itself scrolled down? */
const insideScrolled = (el) => {
  for (; el && el !== document.body; el = el.parentElement) {
    if (el.scrollTop > 0) return true;
  }
  return false;
};

/** Installed app only: no zooming, and pull down to refresh. Browser tabs are left alone. */
export default function PwaGestures() {
  const [pull, setPull] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    if (!standalone) return;

    const root = document.documentElement;
    root.classList.add('pwa');

    let start = null;
    let distance = 0;

    const reset = () => {
      start = null;
      distance = 0;
      setPull(0);
    };

    const onStart = (e) => {
      reset();
      // body overflow is hidden while a sheet is open
      if (e.touches.length !== 1 || window.scrollY > 0 || document.body.style.overflow === 'hidden') return;
      if (insideScrolled(e.target)) return;
      start = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };

    const onMove = (e) => {
      if (!start) return;
      const dx = e.touches[0].clientX - start.x;
      const dy = e.touches[0].clientY - start.y;
      if (e.touches.length !== 1 || dy <= 0 || Math.abs(dx) > dy || window.scrollY > 0) return reset();
      if (e.cancelable) e.preventDefault();
      distance = Math.min(dy * 0.5, MAX);
      setPull(distance);
    };

    const onEnd = () => {
      const go = distance >= TRIGGER;
      reset();
      if (go && navigator.onLine) {
        setBusy(true);
        window.location.reload();
      }
    };

    // iOS pinch
    const noPinch = (e) => e.preventDefault();

    document.addEventListener('touchstart', onStart, { passive: true });
    document.addEventListener('touchmove', onMove, { passive: false });
    document.addEventListener('touchend', onEnd);
    document.addEventListener('touchcancel', reset);
    document.addEventListener('gesturestart', noPinch);

    return () => {
      root.classList.remove('pwa');
      document.removeEventListener('touchstart', onStart);
      document.removeEventListener('touchmove', onMove);
      document.removeEventListener('touchend', onEnd);
      document.removeEventListener('touchcancel', reset);
      document.removeEventListener('gesturestart', noPinch);
    };
  }, []);

  if (!pull && !busy) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 z-[60] flex justify-center"
      style={{ top: `calc(env(safe-area-inset-top, 0px) + ${busy ? TRIGGER : pull}px - 40px)` }}
      role="status"
      aria-label={busy ? 'Refreshing' : 'Pull to refresh'}
    >
      <span className="flex size-10 items-center justify-center rounded-full border border-line bg-white shadow-lg">
        <span
          className={`size-5 rounded-full border-2 border-brand-600 border-t-transparent ${busy ? 'animate-spin' : ''}`}
          style={busy ? undefined : { transform: `rotate(${pull * 4}deg)`, opacity: Math.min(pull / TRIGGER, 1) }}
        />
      </span>
    </div>
  );
}
