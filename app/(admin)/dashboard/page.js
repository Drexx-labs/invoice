'use client';

import { useState } from 'react';
import Link from 'next/link';
import { PageHeader } from '@/components/Shell';
import Calendar from '@/components/Calendar';
import PaymentsList from '@/components/PaymentsList';
import { Button, Icon, Skeleton, cn } from '@/components/ui';
import { useFetch } from '@/lib/hooks';
import { naira, nairaShort, localToday, monthLabel } from '@/lib/format';

export default function Dashboard() {
  const { data, loading, error } = useFetch('/admin/dashboard/summary');
  const [month, setMonth] = useState(localToday().slice(0, 7));
  const [day, setDay] = useState(null);
  const cal = useFetch(`/admin/dashboard/calendar?month=${month}`);

  const t = data?.totals;
  const maxMonthly = Math.max(1, ...(data?.monthly || []).map((m) => m.amountCollected));

  return (
    <>
      <PageHeader
        title="Overview"
        subtitle="Everything owed to you and everything you have collected."
        actions={
          <Link href="/invoices?new=1">
            <Button icon="plus">Create an invoice</Button>
          </Link>
        }
      />

      {error && <p className="mb-4 rounded-2xl bg-red-50 p-4 text-sm text-bad">{error.message}</p>}

      {/* Headline numbers: total paid, still unpaid, overdue, due soon. Add more cards here. */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total paid"
          icon="check"
          tone="ok"
          loading={loading}
          value={t && naira(t.totalPaid)}
          sub={t && `${t.paymentsCount} payment${t.paymentsCount === 1 ? '' : 's'} · ${t.paidInvoices} invoice${t.paidInvoices === 1 ? '' : 's'} fully paid`}
          href="/payments"
        />
        <StatCard
          label="Still unpaid"
          icon="wallet"
          tone="brand"
          loading={loading}
          value={t && naira(t.outstanding)}
          sub={t && `${t.openInvoices} open invoice${t.openInvoices === 1 ? '' : 's'} · ${t.draftInvoices} draft${t.draftInvoices === 1 ? '' : 's'}`}
          href="/invoices?tab=unpaid"
        />
        <StatCard
          label="Overdue"
          icon="alert"
          tone="bad"
          loading={loading}
          value={t && naira(t.overdue)}
          sub={t && `${t.overdueCount} invoice${t.overdueCount === 1 ? '' : 's'} past due`}
          href="/invoices?tab=overdue"
        />
        <StatCard
          label="Due within next 30 days"
          icon="calendar"
          tone="warn"
          loading={loading}
          value={t && naira(t.dueNext30)}
          sub={t && `${t.dueNext30Count} invoice${t.dueNext30Count === 1 ? '' : 's'}`}
          href="/invoices?tab=unpaid"
        />
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-3">
        <div className="rounded-[28px] border border-line bg-white p-5 sm:p-6 lg:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold tracking-tight">Collected per month</h2>
              <p className="text-xs text-muted">Last 6 months, from your stats records</p>
            </div>
            <span className="rounded-full bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-600">
              This month {data ? naira(data.thisMonth.amountCollected) : ''}
            </span>
          </div>
          {loading && !data ? (
            <Skeleton className="h-44" />
          ) : (
            <div className="flex h-44 items-end gap-2 sm:gap-4">
              {data?.monthly.map((m, i) => {
                const h = Math.max(4, Math.round((m.amountCollected / maxMonthly) * 100));
                const last = i === data.monthly.length - 1;
                return (
                  <div key={m.key} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                    <span className="text-[10px] font-semibold text-muted sm:text-xs">{m.amountCollected ? nairaShort(m.amountCollected) : ''}</span>
                    <div className={cn('w-full rounded-t-xl', last ? 'bg-brand' : 'bg-brand-400/50')} style={{ height: `${h}%` }} />
                    <span className="text-[10px] text-muted sm:text-xs">{new Date(`${m.key}-01T12:00:00`).toLocaleDateString('en-GB', { month: 'short' })}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
          <div className="rounded-[28px] border border-line bg-white p-5">
            <div className="flex items-center justify-between text-muted">
              <p className="text-sm font-semibold text-ink">Average time to get paid</p>
              <Icon name="clock" className="size-5 text-brand-600" />
            </div>
            <p className="mt-3 text-3xl font-extrabold tracking-tight">
              {loading ? '...' : t?.avgDaysToPay != null ? t.avgDaysToPay : 'n/a'}
              {t?.avgDaysToPay != null && <span className="ml-1.5 text-base font-semibold text-muted">days</span>}
            </p>
            <p className="mt-1 text-xs text-muted">From sent to fully paid, last 100</p>
          </div>
          <div className="rounded-[28px] border border-line bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">Needs your review</p>
              <Icon name="shield" className="size-5 text-warn" />
            </div>
            <p className="mt-3 text-3xl font-extrabold tracking-tight">{loading ? '...' : t?.needsReview ?? 0}</p>
            <p className="mt-1 text-xs text-muted">Payments that did not match their invoice</p>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <h2 className="mb-3 text-xl font-extrabold tracking-tight">Calendar</h2>
        <Calendar month={month} onMonthChange={(m) => { setMonth(m); setDay(null); }} data={cal.data} loading={cal.loading && !cal.data} selected={day} onSelect={setDay} />
      </div>

      <div className="mt-6">
        <h2 className="mb-3 text-xl font-extrabold tracking-tight">
          {day ? `Payments on ${new Date(`${day}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}` : `Payments in ${monthLabel(month)}`}
        </h2>
        <PaymentsList period={day ? 'day' : 'month'} keyValue={day || month} />
        <p className="mt-3 text-xs text-muted">
          Need a different range? Use the <Link href="/payments" className="font-semibold text-brand-600">Payments</Link> page to filter by any day, month or year.
        </p>
      </div>
    </>
  );
}

const TONES = {
  ok: 'bg-green-100 text-ok',
  brand: 'bg-brand-50 text-brand-600',
  bad: 'bg-red-100 text-bad',
  warn: 'bg-amber-100 text-warn',
};

function StatCard({ label, value, sub, icon, tone, loading, href }) {
  return (
    <Link href={href} className="group rounded-[28px] border border-line bg-white p-5 transition hover:border-brand/40 sm:p-6">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">{label}</p>
        <span className={cn('inline-flex size-10 items-center justify-center rounded-full', TONES[tone])}>
          <Icon name={icon} className="size-5" />
        </span>
      </div>
      {loading && !value ? <Skeleton className="mt-4 h-9 w-40" /> : <p className="mt-4 break-words text-2xl font-extrabold tracking-tight sm:text-[28px]">{value}</p>}
      <p className="mt-1.5 text-xs text-muted">{sub || ' '}</p>
    </Link>
  );
}
