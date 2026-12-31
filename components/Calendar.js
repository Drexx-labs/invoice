'use client';

import { localToday, monthLabel, shiftMonth, nairaShort } from '@/lib/format';
import { cn, Icon, Skeleton } from './ui';

const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** Month grid. Each day shows payments collected and invoices falling due. */
export default function Calendar({ month, onMonthChange, data, loading, selected, onSelect }) {
  const [y, m] = month.split('-').map(Number);
  const first = new Date(y, m - 1, 1);
  const lead = (first.getDay() + 6) % 7; // Monday first
  const total = new Date(y, m, 0).getDate();
  const today = localToday();

  const cells = [...Array(lead).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);

  return (
    <div className="rounded-[28px] border border-line bg-white p-4 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold tracking-tight sm:text-xl">{monthLabel(month)}</h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSelect?.(null)}
            className={cn('h-9 rounded-full px-4 text-sm font-semibold', selected ? 'text-brand-600 hover:bg-brand-50' : 'hidden')}
          >
            Clear day
          </button>
          <button
            type="button"
            onClick={() => onMonthChange(today.slice(0, 7))}
            className="h-9 rounded-full border border-line px-4 text-sm font-semibold hover:bg-brand-50"
          >
            Today
          </button>
          <button type="button" aria-label="Previous month" onClick={() => onMonthChange(shiftMonth(month, -1))} className="inline-flex size-9 items-center justify-center rounded-full border border-line hover:bg-brand-50">
            <Icon name="back" className="size-4" />
          </button>
          <button type="button" aria-label="Next month" onClick={() => onMonthChange(shiftMonth(month, 1))} className="inline-flex size-9 items-center justify-center rounded-full border border-line hover:bg-brand-50">
            <Icon name="next" className="size-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
        {WEEK.map((d) => (
          <div key={d} className="pb-1 text-center text-[11px] font-semibold uppercase tracking-wide text-muted">
            <span className="sm:hidden">{d[0]}</span>
            <span className="hidden sm:inline">{d}</span>
          </div>
        ))}

        {cells.map((day, i) => {
          if (!day) return <div key={`e${i}`} />;
          const key = `${month}-${String(day).padStart(2, '0')}`;
          const info = data?.days?.[key];
          const hasPay = info?.paymentsCount > 0;
          const hasDue = info?.dueCount > 0;
          const isSel = selected === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelect?.(isSel ? null : key)}
              aria-pressed={isSel}
              aria-label={`${key}${hasPay ? `, ${info.paymentsCount} payments` : ''}${hasDue ? `, ${info.dueCount} due` : ''}`}
              className={cn(
                'flex min-h-14 flex-col items-center justify-start gap-0.5 rounded-2xl border p-1 text-sm transition sm:min-h-24 sm:items-stretch sm:p-2',
                isSel ? 'border-brand bg-brand-600 text-white' : key === today ? 'border-brand/50 bg-brand-50' : 'border-transparent bg-[#f0f8f3] hover:border-brand/40',
              )}
            >
              <span className={cn('text-xs font-bold sm:text-sm', !isSel && key === today && 'text-brand-600')}>{day}</span>
              {loading ? (
                <Skeleton className="hidden h-3 w-10 sm:block" />
              ) : (
                <>
                  <span className="flex gap-1 sm:hidden">
                    {hasPay && <span className={cn('size-1.5 rounded-full', isSel ? 'bg-white' : 'bg-ok')} />}
                    {hasDue && <span className={cn('size-1.5 rounded-full', isSel ? 'bg-white/70' : 'bg-warn')} />}
                  </span>
                  <span className="hidden flex-col gap-0.5 text-left text-[11px] font-semibold leading-tight sm:flex">
                    {hasPay && <span className={isSel ? 'text-white' : 'text-ok'}>{nairaShort(info.amountCollected)} in</span>}
                    {hasDue && <span className={isSel ? 'text-white/85' : 'text-warn'}>{info.dueCount} due</span>}
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-ok" /> Payments collected</span>
        <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-warn" /> Invoices due</span>
      </div>
    </div>
  );
}
