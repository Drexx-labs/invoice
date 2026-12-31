'use client';

import Link from 'next/link';
import { useFetch } from '@/lib/hooks';
import { naira, fmtDateTime } from '@/lib/format';
import { Avatar, Badge, Empty, Skeleton } from './ui';

/** All successful payments for one day, month or year, with that period's stats on top. */
export default function PaymentsList({ period, keyValue }) {
  const { data, loading, error } = useFetch(keyValue ? `/admin/payments?period=${period}&key=${encodeURIComponent(keyValue)}` : null);

  if (error) return <p className="rounded-2xl bg-red-50 p-4 text-sm text-bad">{error.message}</p>;
  if (loading && !data) return <div className="space-y-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16" />)}</div>;
  if (!data) return null;

  const { stats, payments } = data;

  return (
    <div>
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Mini label="Payments" value={stats.paymentsCount} />
        <Mini label="Collected" value={naira(stats.amountCollected)} />
        <Mini label="Fees" value={naira(stats.feesCollected)} className="col-span-2 sm:col-span-1" />
      </div>

      {payments.length === 0 ? (
        <Empty title="No successful payments" hint="Nothing was paid in this period." />
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white">
          {payments.map((p) => (
            <li key={p.id}>
              <Link href={`/invoices?open=${encodeURIComponent(p.invoiceId)}`} className="flex items-center gap-3 p-3.5 hover:bg-brand-50 sm:p-4">
                <Avatar email={p.customer?.email} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{p.customer?.name || p.customer?.email}</p>
                  <p className="truncate text-xs text-muted">
                    {p.invoiceId} · {p.id} · {fmtDateTime(p.timestamps?.paidAt)}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="font-bold">{naira(p.amount)}</span>
                  <span className="flex gap-1">
                    {p.manual && <Badge>Manual</Badge>}
                    {p.installments?.length > 0 && <Badge tone="info">Inst. {p.installments[0]}</Badge>}
                    {p.needsReview && <Badge tone="warn">Review</Badge>}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Mini({ label, value, className }) {
  return (
    <div className={`rounded-3xl border border-line bg-white p-4 ${className || ''}`}>
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-xl font-extrabold tracking-tight">{value}</p>
    </div>
  );
}
