'use client';

import { useEffect, useState } from 'react';
import { useMediaQuery } from '@/lib/hooks';
import { IconButton, cn } from './ui';

/**
 * Bottom sheet on phones (slides up), right drawer on larger screens (slides in).
 * No dimmed backdrop: a fully transparent layer only catches outside clicks, and the panel
 * separates itself from the page with a border and shadow.
 */
export default function Sheet({ open, onClose, title, subtitle, children, footer, size = 'md' }) {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [mounted, setMounted] = useState(open);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
      return () => cancelAnimationFrame(id);
    }
    setShown(false);
    const t = setTimeout(() => setMounted(false), 280);
    return () => clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!mounted) return null;

  const width = { md: 'md:w-[520px]', lg: 'md:w-[680px]' }[size];

  return (
    <div className="pointer-events-none fixed inset-0 z-50">
      <div className="pointer-events-auto absolute inset-0" onClick={onClose} aria-hidden="true" />
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          'pointer-events-auto absolute flex flex-col bg-white shadow-[0_24px_80px_-12px_rgba(15,42,26,0.45)] ring-1 ring-black/10 transition-transform duration-300 ease-out',
          isDesktop
            ? cn('bottom-3 right-3 top-3 max-w-[calc(100vw-24px)] rounded-[28px]', width, shown ? 'translate-x-0' : 'translate-x-[110%]')
            : cn('inset-x-0 bottom-0 max-h-[92dvh] rounded-t-[28px]', shown ? 'translate-y-0' : 'translate-y-full'),
        )}
      >
        {!isDesktop && <div className="mx-auto mt-2.5 h-1.5 w-11 shrink-0 rounded-full bg-black/15" />}
        <header className="flex items-start justify-between gap-4 px-5 pb-3 pt-4 sm:px-6 sm:pt-6">
          <div className="min-w-0">
            <h2 className="truncate text-xl font-extrabold tracking-tight">{title}</h2>
            {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
          </div>
          <IconButton icon="x" label="Close" onClick={onClose} className="size-10" />
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 sm:px-6">{children}</div>
        {footer && <footer className="shrink-0 border-t border-line px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">{footer}</footer>}
      </section>
    </div>
  );
}
