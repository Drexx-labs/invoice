'use client';

import { useState } from 'react';
import { Style, Avatar as DiceAvatar } from '@dicebear/core';
import notionists from '@dicebear/styles/notionists.json';

export const cn = (...a) => a.filter(Boolean).join(' ');

const ICONS = {
  plus: 'M12 5v14M5 12h14',
  back: 'M15 18l-6-6 6-6',
  next: 'M9 18l6-6-6-6',
  down: 'M6 9l6 6 6-6',
  calendar: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z',
  clock: 'M12 22a10 10 0 100-20 10 10 0 000 20zM12 6v6l4 2',
  alert: 'M12 22a10 10 0 100-20 10 10 0 000 20zM12 8v5M12 16.5v.01',
  link: 'M10 13a5 5 0 007.5.5l3-3a5 5 0 00-7-7l-1.7 1.7M14 11a5 5 0 00-7.5-.5l-3 3a5 5 0 007 7l1.7-1.7',
  mail: 'M4 4h16a2 2 0 012 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2zM22 7l-10 7L2 7',
  edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4 12.5-12.5z',
  check: 'M20 6L9 17l-5-5',
  x: 'M18 6L6 18M6 6l12 12',
  search: 'M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3',
  filter: 'M4 6h16M7 12h10M10 18h4',
  user: 'M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z',
  settings: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z',
  file: 'M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6M8 13h8M8 17h8',
  wallet: 'M20 12V8H6a2 2 0 010-4h12v4M4 6v12a2 2 0 002 2h14v-4M18 12a2 2 0 000 4h4v-4z',
  trend: 'M23 6l-9.5 9.5-5-5L1 18M17 6h6v6',
  download: 'M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3',
  logout: 'M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  more: 'M12 12h.01M19 12h.01M5 12h.01',
};

export function Icon({ name, className = 'size-5', strokeWidth = 1.8 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d={ICONS[name] || ICONS.more} />
    </svg>
  );
}

export function Spinner({ className = 'size-4' }) {
  return (
    <svg className={cn('animate-spin', className)} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 00-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

const VARIANTS = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700 shadow-[0_8px_20px_-8px_rgba(22,163,74,0.55)]',
  dark: 'bg-night text-white hover:bg-night-3',
  light: 'bg-white text-ink border border-line hover:bg-brand-50',
  white: 'bg-white text-ink hover:bg-white/90',
  ghost: 'text-ink hover:bg-black/5',
  onDark: 'bg-white/10 text-white hover:bg-white/20',
  accent: 'bg-brand-400 text-night hover:bg-[#6ee79a] shadow-[0_8px_24px_-10px_rgba(74,222,128,0.7)]',
  outlineBrand: 'border border-white/30 text-white hover:bg-white/15',
  danger: 'bg-white text-bad border border-red-200 hover:bg-red-50',
};
const SIZES = { sm: 'h-9 px-4 text-sm', md: 'h-11 px-5 text-sm', lg: 'h-12 px-6 text-base' };

export function Button({ variant = 'primary', size = 'md', loading, icon, className, children, disabled, ...rest }) {
  return (
    <button
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition disabled:cursor-not-allowed disabled:opacity-50',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...rest}
    >
      {loading ? <Spinner /> : icon ? <Icon name={icon} className="size-4" /> : null}
      {children}
    </button>
  );
}

export function IconButton({ icon, label, className, variant = 'light', ...rest }) {
  return (
    <button
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex size-11 shrink-0 items-center justify-center rounded-full transition disabled:opacity-50',
        variant === 'light' && 'border border-line bg-white text-ink hover:bg-brand-50',
        variant === 'onDark' && 'border border-white/15 bg-white/10 text-white hover:bg-white/20',
        variant === 'onBrand' && 'border border-white/30 text-white hover:bg-white/15',
        className,
      )}
      {...rest}
    >
      <Icon name={icon} className="size-5" />
    </button>
  );
}

const fieldBase =
  'w-full rounded-2xl border border-line bg-white px-4 text-[15px] text-ink outline-none transition placeholder:text-muted/60 focus:border-brand focus:ring-4 focus:ring-brand/10 disabled:bg-black/[0.03] disabled:text-muted';

export function Input({ className, ...rest }) {
  return <input className={cn(fieldBase, 'h-12', className)} {...rest} />;
}
export function Select({ className, children, ...rest }) {
  return (
    <select className={cn(fieldBase, 'h-12 appearance-none pr-10', className)} {...rest}>
      {children}
    </select>
  );
}
export function Textarea({ className, ...rest }) {
  return <textarea className={cn(fieldBase, 'min-h-24 py-3', className)} {...rest} />;
}

export function Field({ label, hint, error, children, className }) {
  return (
    <label className={cn('block', className)}>
      {label && <span className="mb-1.5 block text-[13px] font-semibold text-ink">{label}</span>}
      {children}
      {error ? (
        <span className="mt-1 block text-xs text-bad">{error}</span>
      ) : hint ? (
        <span className="mt-1 block text-xs text-muted">{hint}</span>
      ) : null}
    </label>
  );
}

const TONES = {
  neutral: 'bg-black/[0.06] text-ink',
  info: 'bg-brand-50 text-brand-600',
  success: 'bg-green-100 text-green-700',
  warn: 'bg-amber-100 text-amber-700',
  danger: 'bg-red-100 text-red-700',
};
const TONES_DARK = {
  neutral: 'bg-white/10 text-white/80',
  info: 'bg-white/10 text-white/90',
  success: 'bg-green-400/20 text-green-300',
  warn: 'bg-amber-400/20 text-amber-300',
  danger: 'bg-red-400/20 text-red-300',
};

export function Badge({ tone = 'neutral', dark, className, children }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold leading-none',
        (dark ? TONES_DARK : TONES)[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Toggle({ checked, onChange, disabled, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative h-7 w-12 shrink-0 rounded-full transition disabled:opacity-50',
        checked ? 'bg-brand' : 'bg-black/15',
      )}
    >
      <span className={cn('absolute top-1 size-5 rounded-full bg-white shadow transition-all', checked ? 'left-6' : 'left-1')} />
    </button>
  );
}

export function Segmented({ options, value, onChange, dark = false, className }) {
  return (
    <div className={cn('inline-flex max-w-full gap-1 overflow-x-auto rounded-full p-1 no-scrollbar', dark ? 'bg-white' : 'bg-white border border-line', className)}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={cn(
              'inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold transition',
              active ? 'bg-brand-600 text-white' : 'text-ink hover:bg-brand-50',
            )}
          >
            {o.label}
            {o.count !== undefined && (
              <span className={cn('inline-flex min-w-5 items-center justify-center rounded-full px-1.5 text-xs', active ? 'bg-white text-brand-600' : 'bg-black/[0.06]')}>
                {o.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// DiceBear "notionists" avatars, generated in the browser from an email. The same email always
// gives the same face. Results are cached so long lists do not regenerate them.
const avatarStyle = new Style(notionists);
const SOFT_GREENS = ['#dcfce7', '#bbf7d0', '#d1fae5', '#ecfccb', '#e7f8ee'];
const FALLBACK =
  'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#dcfce7"/></svg>');
const avatarCache = new Map();

function avatarUri(email) {
  const seed = (email || 'guest').trim().toLowerCase();
  let uri = avatarCache.get(seed);
  if (!uri) {
    try {
      const hash = [...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
      uri = new DiceAvatar(avatarStyle, { seed, backgroundColor: [SOFT_GREENS[hash % SOFT_GREENS.length]] }).toDataUri();
    } catch {
      uri = FALLBACK; // an avatar problem must never break the page
    }
    avatarCache.set(seed, uri);
  }
  return uri;
}

export function Avatar({ email, size = 'size-11', className }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={avatarUri(email)} alt="" className={cn('shrink-0 rounded-full bg-brand-50 object-cover', size, className)} />
  );
}

export function Logo({ className }) {
  const [broken, setBroken] = useState(false);
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      {!broken && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/logo.png" alt="Drexx" className="h-9 w-auto" onError={() => setBroken(true)} />
      )}
      <span className="leading-tight">
        <span className="block text-lg font-extrabold tracking-tight">Drexx Invoice</span>
        <span className="block text-[11px] text-muted">Innovating software beyond the ordinary</span>
      </span>
    </span>
  );
}

export function Empty({ title, hint, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
      <div className="mb-1 flex size-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
        <Icon name="file" />
      </div>
      <p className="font-semibold">{title}</p>
      {hint && <p className="max-w-xs text-sm text-muted">{hint}</p>}
      {action}
    </div>
  );
}

export function Skeleton({ className }) {
  return <div className={cn('animate-pulse rounded-2xl bg-black/[0.06]', className)} />;
}
