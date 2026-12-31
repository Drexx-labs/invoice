'use client';

import { useState } from 'react';
import { useFetch } from '@/lib/hooks';
import { api, receiptUrl } from '@/lib/api';
import { naira, fmtDate, fmtDateTime, STATUS } from '@/lib/format';
import { Avatar, Badge, Button, Icon, Skeleton, cn } from './ui';
import { useToast } from './Toast';

const EVENT_LABEL = {
  created: 'Invoice created',
  edited: 'Invoice edited',
  status_changed: (e) => `Status changed: ${e.from} to ${e.to}`,
  viewed: 'Customer opened the invoice',
  invoice_email_sent: (e) => `Invoice emailed to ${e.to}`,
  invoice_email_failed: 'Invoice email failed',
  payment_received: (e) => `Payment received, ${naira(e.amount)}`,
  payment_needs_review: (e) => `Payment needs review (${String(e.reason).replace(/_/g, ' ')})`,
  payment_mismatch: 'Gateway amount did not match',
  payment_failed: 'Payment failed',
  receipt_email_sent: (e) => `Receipt emailed to ${e.to}`,
  receipt_email_failed: 'Receipt email failed',
};
const eventText = (e) => {
  const l = EVENT_LABEL[e.type];
  return typeof l === 'function' ? l(e) : l || e.type;
};

const feeText = (f) => {
  if (!f.enabled) return 'no fee';
  const parts = [f.percent ? `${f.percent}%` : '', f.flat ? naira(f.flat) : ''].filter(Boolean).join(' + ') || naira(0);
  return `fee ${parts}${f.cap ? `, capped at ${naira(f.cap)}` : ''}`;
};

/**
 * The green detail card from the inspiration, solid colour, no glass.
 * Shows items, installments, totals, actions, payment attempts and the full timeline.
 */
export default function InvoiceDetail({ id, onChanged, onEdit, compact = false }) {
  const toast = useToast();
  const { data, loading, error, reload } = useFetch(id ? `/admin/invoices/${encodeURIComponent(id)}` : null);
  const [busy, setBusy] = useState('');
  const [confirm, setConfirm] = useState(null); // 'paid' | 'void'

  if (!id) return null;
  if (error) return <div className="brand-card rounded-[32px] p-6"><p>{error.message}</p></div>;
  if (loading && !data) return <Skeleton className="h-96 rounded-[32px] bg-white/20" />;
  if (!data) return null;

  const inv = data.invoice;
  const st = STATUS[inv.displayStatus] || STATUS.draft;
  const open = ['sent', 'viewed', 'partial'].includes(inv.status);
  const editable = !['paid', 'void'].includes(inv.status);
  const inst = inv.installment?.enabled ? inv.installment : null;
  const paidPct = inv.payableTotal > 0 ? Math.min(100, Math.round((inv.amountPaid / inv.payableTotal) * 100)) : 0;
  const successRefs = (inv.references || []).filter((r) => r.status === 'success');

  async function run(key, fn, okMsg) {
    setBusy(key);
    try {
      const res = await fn();
      if (okMsg) toast(typeof okMsg === 'function' ? okMsg(res) : okMsg);
      reload();
      onChanged?.();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy('');
      setConfirm(null);
    }
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(inv.shareUrl);
      toast('Invoice link copied');
    } catch {
      window.prompt('Copy this link', inv.shareUrl);
    }
  };

  return (
    <div className="brand-card @container rounded-[32px] p-5 sm:p-7">
      {/* Header */}
      <div className="grid gap-5 sm:grid-cols-[1fr_auto] sm:items-start">
        <div className="min-w-0">
          <p className="text-sm text-white/75">Invoice details</p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h2 className="break-all text-2xl font-extrabold tracking-tight sm:text-3xl"># {inv.id}</h2>
            <Badge tone={st.tone} dark>{st.label}</Badge>
          </div>
          <p className="mt-1 text-sm text-white/75">
            Due {fmtDate(inv.dueDate)}
            {inv.timestamps?.sentAt && ` · sent ${fmtDate(inv.timestamps.sentAt)}`}
          </p>
        </div>
        <div className="flex min-w-0 items-center gap-3 sm:justify-end">
          <Avatar email={inv.customer.email} size="size-12" className="ring-2 ring-white/30" />
          <div className="min-w-0 sm:text-right">
            <p className="text-sm text-white/75">Customer</p>
            <p className="truncate font-bold">{inv.customer.name || inv.customer.email}</p>
            <p className="truncate text-sm text-white/75">{[inv.customer.role, inv.customer.company].filter(Boolean).join(', ') || inv.customer.email}</p>
          </div>
        </div>
      </div>

      {/* Items */}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {inv.items.map((it, i) => (
          <div key={i} className="tile-on-brand rounded-3xl p-4">
            <p className="text-xl font-extrabold tracking-tight">{naira(it.amount)}</p>
            <p className="mt-1 truncate text-sm font-semibold text-white/90">{it.description}{it.quantity > 1 ? ` × ${it.quantity}` : ''}</p>
            {it.details && <p className="mt-1 line-clamp-2 text-xs text-white/70">{it.details}</p>}
          </div>
        ))}
        {editable && (
          <button type="button" onClick={onEdit} className="flex min-h-24 items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-white/40 text-sm font-semibold text-white/90 hover:bg-white/10">
            <Icon name="plus" className="size-4" /> Add item
          </button>
        )}
      </div>

      {inv.notes && <p className="mt-4 rounded-2xl bg-[#0f4d27] px-4 py-3 text-sm text-white/90">{inv.notes}</p>}

      {inv.paymentOverride && (
        <p className="mt-4 rounded-2xl bg-[#0f4d27] px-4 py-3 text-sm text-white/90">
          Custom payment: <span className="font-bold capitalize">{inv.paymentOverride.provider}</span> · {feeText(inv.paymentOverride.fees)}
        </p>
      )}

      {/* Installments */}
      {inst && (
        <div className="mt-5 rounded-3xl bg-[#0f4d27] p-4">
          <p className="mb-2 text-sm font-bold">
            Installments · {inst.schedule.length} payments · {inst.ippPercent}% IPP
          </p>
          <ul className="divide-y divide-white/15 text-sm">
            {inst.schedule.map((s) => (
              <li key={s.n} className="flex items-center justify-between gap-3 py-2">
                <span>#{s.n} · {fmtDate(s.dueDate)}</span>
                <span className="flex items-center gap-2.5">
                  <Badge tone={s.status === 'paid' ? 'success' : 'neutral'} dark>{s.status === 'paid' ? 'Paid' : 'Pending'}</Badge>
                  <span className="w-28 text-right font-bold">{naira(s.amount)}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Totals */}
      <div className="mt-6 border-t border-white/20 pt-6">
        <div className="rounded-3xl bg-[#0f4d27] p-4 @md:p-5">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-4 @md:grid-cols-3 @md:gap-0 @md:divide-x @md:divide-white/15">
            <Stat label="Balance due" value={naira(inv.balanceDue)} big className="col-span-2 @md:order-3 @md:col-span-1 @md:pl-6" />
            <Stat label="Total" value={naira(inv.payableTotal)} className="@md:order-1 @md:pr-6" />
            <Stat label="Paid" value={naira(inv.amountPaid)} tone="text-brand-400" className="@md:order-2 @md:px-6" />
          </dl>
          <div className="mt-4 flex items-center gap-3">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/15" role="progressbar" aria-valuenow={paidPct} aria-valuemin={0} aria-valuemax={100} aria-label="Amount paid">
              <div className="h-full rounded-full bg-brand-400 transition-all" style={{ width: `${paidPct}%` }} />
            </div>
            <span className="text-xs font-semibold tabular-nums text-white/75">{paidPct}% paid</span>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          {editable && (
            <Button variant="white" icon="mail" className="flex-1 @md:flex-none" loading={busy === 'send'} onClick={() => run('send', () => api.post(`/admin/invoices/${inv.id}/send`, { email: true }), (r) => (r.emailed ? 'Invoice emailed' : `Marked as sent, but the email failed: ${r.emailError}`))}>
              {inv.status === 'draft' ? 'Send' : 'Resend'}
            </Button>
          )}
          {(inv.status === 'draft' || open) && inv.balanceDue > 0 && (
            <Button variant="accent" icon="check" className="flex-1 @md:flex-none" onClick={() => setConfirm('paid')}>Mark as paid</Button>
          )}
          <div className="flex w-full items-center gap-2.5 @md:ml-auto @md:w-auto">
            <Button variant="outlineBrand" icon="link" className="flex-1 @md:flex-none" onClick={copy}>Copy link</Button>
            {editable && <Button variant="outlineBrand" icon="edit" className="flex-1 @md:flex-none" onClick={onEdit}>Edit</Button>}
          </div>
        </div>
      </div>

      {confirm === 'paid' && (
        <Confirm
          text={`Record ${naira(inv.balanceDue)} as paid outside the system? This cannot be undone, and a receipt is emailed to ${inv.customer.email}.`}
          busy={busy === 'paid'}
          onNo={() => setConfirm(null)}
          onYes={() => run('paid', () => api.post(`/admin/invoices/${inv.id}/mark-paid`, {}), 'Invoice marked as paid')}
          yes="Mark as paid"
        />
      )}
      {confirm === 'void' && (
        <Confirm
          text="Void this invoice? The payment link stops working. This cannot be undone."
          busy={busy === 'void'}
          onNo={() => setConfirm(null)}
          onYes={() => run('void', () => api.post(`/admin/invoices/${inv.id}/void`, {}), 'Invoice voided')}
          yes="Void invoice"
        />
      )}

      {editable && inv.amountPaid === 0 && !confirm && (
        <button type="button" onClick={() => setConfirm('void')} className="mt-4 text-xs font-semibold text-white/70 underline underline-offset-2 hover:text-white">
          Void this invoice
        </button>
      )}

      {/* Payment attempts */}
      {(inv.references || []).length > 0 && (
        <details className="mt-6 rounded-3xl bg-[#0f4d27] p-4" open={!compact}>
          <summary className="cursor-pointer text-sm font-bold">Payment attempts ({inv.references.length})</summary>
          <ul className="mt-3 divide-y divide-white/15 text-sm">
            {inv.references.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{r.id}</p>
                  <p className="text-xs text-white/70">
                    {r.manual ? 'Manual' : r.provider} · {fmtDateTime(r.timestamps?.paidAt || r.timestamps?.createdAt)}
                    {r.needsReview && ' · needs review'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={r.status === 'success' ? 'success' : ['failed', 'init_failed', 'mismatch'].includes(r.status) ? 'danger' : 'neutral'} dark>
                    {r.status.replace('_', ' ')}
                  </Badge>
                  <span className="font-bold">{naira(r.amount)}</span>
                  {r.status === 'initiated' && (
                    <button type="button" className="rounded-full border border-white/30 px-3 py-1 text-xs font-semibold hover:bg-white/15 disabled:opacity-50" disabled={busy === r.id} onClick={() => run(r.id, () => api.post(`/admin/references/${r.id}/recheck`), 'Rechecked with the gateway')}>
                      Recheck
                    </button>
                  )}
                  {r.status === 'success' && (
                    <>
                      <a className="rounded-full border border-white/30 px-3 py-1 text-xs font-semibold hover:bg-white/15 disabled:opacity-50" href={receiptUrl(r.id)} target="_blank" rel="noreferrer">Receipt</a>
                      <button type="button" className="rounded-full border border-white/30 px-3 py-1 text-xs font-semibold hover:bg-white/15 disabled:opacity-50" disabled={busy === r.id} onClick={() => run(r.id, () => api.post(`/admin/references/${r.id}/resend-receipt`), 'Receipt resent')}>
                        Resend
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </details>
      )}

      {/* Timeline */}
      <details className="mt-3 rounded-3xl bg-[#0f4d27] p-4" open={!compact}>
        <summary className="cursor-pointer text-sm font-bold">Activity ({inv.events.length})</summary>
        <ol className="mt-3 space-y-3 border-l border-white/25 pl-4 text-sm">
          {[...inv.events].reverse().map((e) => (
            <li key={e.id} className="relative">
              <span className="absolute -left-[21px] top-1.5 size-2.5 rounded-full bg-white" />
              <p className="font-semibold">{eventText(e)}</p>
              <p className="text-xs text-white/70">
                {fmtDateTime(e.at)}
                {e.by?.email && ` · ${e.by.email}`}
                {e.by?.system && ` · ${e.by.system === true ? 'system' : e.by.system}`}
                {e.by?.customer && ' · customer'}
              </p>
            </li>
          ))}
        </ol>
      </details>

      {successRefs.length === 0 && null}
    </div>
  );
}

function Stat({ label, value, big, tone = 'text-white', className }) {
  return (
    <div className={cn('min-w-0', className)}>
      <dt className="text-xs font-medium uppercase tracking-wide text-white/70">{label}</dt>
      <dd className={cn('mt-1 whitespace-nowrap font-extrabold tabular-nums tracking-tight', big ? 'text-2xl @md:text-3xl' : 'text-xl @md:text-2xl', tone)}>{value}</dd>
    </div>
  );
}

function Confirm({ text, onYes, onNo, busy, yes }) {
  return (
    <div className="mt-4 rounded-3xl bg-white p-4 text-ink">
      <p className="text-sm">{text}</p>
      <div className="mt-3 flex gap-2">
        <Button size="sm" variant="dark" loading={busy} onClick={onYes}>{yes}</Button>
        <Button size="sm" variant="light" onClick={onNo}>Cancel</Button>
      </div>
    </div>
  );
}
