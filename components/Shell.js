'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from './Auth';
import { Avatar, Icon, IconButton, Logo, cn } from './ui';

const NAV = [
  { href: '/dashboard', label: 'Overview', icon: 'grid' },
  { href: '/invoices', label: 'Invoices', icon: 'file' },
  { href: '/payments', label: 'Payments', icon: 'wallet' },
  { href: '/customers', label: 'Customers', icon: 'user' },
  { href: '/settings', label: 'Settings', icon: 'settings' },
];

/**
 * One rounded canvas that uses the full width, like the inspiration: a floating dark pill nav
 * on desktop, a pinned bottom tab bar on phones.
 */
export default function Shell({ children }) {
  const pathname = usePathname();
  const { admin, logout } = useAuth();
  const active = (href) => pathname === href || pathname.startsWith(href + '/');

  return (
    <div className="min-h-dvh p-0 sm:p-3 lg:p-5">
      <div className="mx-auto flex min-h-dvh w-full max-w-[1600px] flex-col bg-[#f7fcf9] sm:min-h-[calc(100dvh-1.5rem)] sm:rounded-[36px] lg:min-h-[calc(100dvh-2.5rem)]">
        <header className="flex items-center justify-between gap-3 px-4 pb-2 pt-4 sm:px-8 sm:pt-6">
          <Link href="/dashboard" className="shrink-0">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-1 rounded-full bg-night p-1.5 lg:flex" aria-label="Main">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={cn(
                  'rounded-full px-5 py-2.5 text-sm font-semibold transition',
                  active(n.href) ? 'bg-brand-600 text-white' : 'text-white/75 hover:text-white',
                )}
              >
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold leading-tight">{admin.name || admin.email}</p>
              <p className="text-xs capitalize text-muted">{admin.role}</p>
            </div>
            <Avatar email={admin.email} size="size-11" />
            <IconButton icon="logout" label="Sign out" onClick={logout} />
          </div>
        </header>

        <main className="flex-1 px-4 pb-28 pt-4 sm:px-8 lg:pb-10">{children}</main>
      </div>

      <nav
        className="fixed inset-x-3 bottom-3 z-40 flex items-center justify-between rounded-full bg-night p-1.5 shadow-xl lg:hidden"
        aria-label="Main"
        style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
      >
        {NAV.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            aria-label={n.label}
            className={cn(
              'flex flex-1 flex-col items-center gap-0.5 rounded-full py-2 text-[10px] font-semibold transition',
              active(n.href) ? 'bg-brand-600 text-white' : 'text-white/70',
            )}
          >
            <Icon name={n.icon} className="size-5" />
            {n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

export function PageHeader({ title, subtitle, actions, back }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3 sm:mb-6">
      <div className="flex items-center gap-3">
        {back && (
          <Link
            href={back}
            aria-label="Back"
            className="inline-flex size-11 items-center justify-center rounded-full border border-line bg-white hover:bg-brand-50"
          >
            <Icon name="back" />
          </Link>
        )}
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
          {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
