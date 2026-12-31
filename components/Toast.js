'use client';

import { createContext, useCallback, useContext, useState } from 'react';
import { cn, Icon } from './ui';

const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);

  const toast = useCallback((message, tone = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setItems((s) => [...s, { id, message, tone }]);
    setTimeout(() => setItems((s) => s.filter((t) => t.id !== id)), tone === 'error' ? 6000 : 3500);
  }, []);

  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top,0px)+1rem)] z-[60] flex flex-col items-center gap-2 px-4">
        {items.map((t) => (
          <div
            key={t.id}
            role="status"
            className={cn(
              'toast-in pointer-events-auto flex max-w-md items-center gap-2.5 rounded-full px-5 py-3 text-sm font-semibold text-white shadow-xl',
              t.tone === 'error' ? 'bg-bad' : t.tone === 'warn' ? 'bg-warn' : 'bg-night',
            )}
          >
            <Icon name={t.tone === 'success' ? 'check' : 'alert'} className="size-4 shrink-0" />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
