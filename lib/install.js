'use client';

import { useSyncExternalStore } from 'react';

// Chrome fires this once, early, so it is caught when the module loads.
let prompt = null;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    prompt = e;
    emit();
  });
  window.addEventListener('appinstalled', () => {
    prompt = null;
    emit();
  });
}

/** Returns an install function when the browser offers one, otherwise null. */
export function useInstall() {
  const event = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => prompt,
    () => null,
  );
  if (!event) return null;
  return async () => {
    await event.prompt();
    prompt = null;
    emit();
  };
}
