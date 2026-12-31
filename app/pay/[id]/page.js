'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import { naira, fmtDate, newKey } from '@/lib/format';
import Sheet from '@/components/Sheet';
import { Badge, Button, Field, Input, Logo, Skeleton, cn } from '@/components/ui';

export default function PayPage() {
  return (
    <Suspense fallback={<div className="p-6"><Skeleton className="mx-auto h-96 max-w-3xl" /></div>}>
      <Pay />
    </Suspense>
  );
}

const keyStore = (id, n) => `drx-idem:${id}:${n ?? 'full'}`;

function Pay() {
  const { id } = useParams();
  const token = useSearchParams().get('t') || '';
  const [inv, setInv] = useState(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [editAll, setEditAll] = useState(false);
  const [busy, setBusy] = useState(false);
  const [payError, setPayError] = useState('');
  const submitting = useRef(false);

  // Coming back from checkout with the browser's Back button must not leave the button spinning.
  useEffect(() => {
    const reset = () => {
      submitting.current = false;
      setBusy(false);
    };
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);

  useEffect(() => {
    let alive = true;
    api
      .get(`/public/invoices/${encodeURIComponent(id)}?t=${encodeURIComponent(token)}`)
      .then((d) => alive && setInv(d))
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [id, token]);

  if (error) {
    return (
      <Frame>
        <div className="rounded-[32px] bg-white p-8 text-center">
          <h1 className="text-2xl font-extrabold">Invoice not available</h1>
          <p className="mt-2 text-muted">{error}</p>
        </div>
      </Frame>
    );
  }
  if (!inv) {
    return (
      <Frame>
        <Skeleton className="h-96 rounded-[32px]" />
      </Frame>
    );
  }

  const paid = inv.status === 'paid';
  const voided = inv.status === 'void';
  const inst = inv.installment.enabled ? inv.installment : null;
  const payLabel = inst ? `Pay installment ${inv.next.installment}` : 'Pay now';
  const onFile = inv.onFile || {};
  const complete = onFile.email && onFile.name && onFile.phone;

  /** Creates the payment and leaves for checkout. `details` holds only what was typed. */
  async function startPayment(details = {}) {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setPayError('');
    const storeKey = keyStore(id, inv.next.installment);
    const getKey = (fresh = false) => {
      try {
        if (!fresh) {
          const k = sessionStorage.getItem(storeKey);
          if (k) return k;
        }
        const k = newKey();
        sessionStorage.setItem(storeKey, k);
        return k;
      } catch {
        return newKey();
      }
    };
    const body = { token, ...details };
    const path = `/public/invoices/${encodeURIComponent(id)}/pay`;
    try {
      let res;
      try {
        res = await api.post(path, body, { 'Idempotency-Key': getKey() });
      } catch (err) {
        // The earlier attempt ended (failed or abandoned), so start a clean one.
        if (err.code === 'attempt_closed') res = await api.post(path, body, { 'Idempotency-Key': getKey(true) });
        else throw err;
      }
      window.location.href = res.alreadyPaid ? `/pay/r/${res.reference}` : res.authorizationUrl;
    } catch (err) {
      setPayError(err.message);
      setBusy(false);
      submitting.current = false;
    }
  }

  const openForm = (all) => {
    setEditAll(all);
    setPayError('');
    setOpen(true);
  };

  return (
    <Frame business={inv.business}>
      <div className="grid gap-3 lg:grid-cols-[1fr_380px]">
        <section className="brand-card rounded-[32px] p-5 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm text-white/75">Invoice from {inv.business.name}</p>
              <h1 className="mt-1 break-all text-2xl font-extrabold tracking-tight sm:text-3xl"># {inv.id}</h1>
              <p className="mt-1 text-sm text-white/75">
                {inv.customer.name ? `For ${inv.customer.name}. ` : ''}Due {fmtDate(inv.dueDate)}
              </p>
            </div>
            <Badge tone={paid ? 'success' : inv.displayStatus === 'overdue' ? 'danger' : voided ? 'neutral' : 'info'} dark>
              {paid ? 'Paid' : voided ? 'Void' : inv.displayStatus === 'overdue' ? 'Overdue' : inst && inv.amountPaid > 0 ? 'Part paid' : 'Awaiting payment'}
            </Badge>
          </div>

          <ul className="mt-6 space-y-3">
            {inv.items.map((it, i) => (
              <li key={i} className="tile-on-brand flex items-start justify-between gap-4 rounded-3xl p-4">
                <div className="min-w-0">
                  <p className="font-bold">{it.description}{it.quantity > 1 ? ` × ${it.quantity}` : ''}</p>
                  {it.details && <p className="mt-1 text-sm text-white/75">{it.details}</p>}
                </div>
                <span className="shrink-0 font-extrabold">{naira(it.amount)}</span>
              </li>
            ))}
          </ul>

          {inv.notes && <p className="mt-4 rounded-2xl bg-[#0f4d27] px-4 py-3 text-sm text-white/90">{inv.notes}</p>}

          {inst && (
            <div className="mt-5 rounded-3xl bg-[#0f4d27] p-4">
              <p className="mb-2 text-sm font-bold">Installment plan · {inst.ippPercent}% interest per payment</p>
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
        </section>

        <aside className="h-fit rounded-[32px] border border-line bg-white p-5 sm:p-6 lg:sticky lg:top-6">
          <h2 className="text-lg font-extrabold tracking-tight">{paid ? 'All paid' : voided ? 'Invoice voided' : inst ? 'Next payment' : 'Amount due'}</h2>
          {paid ? (
            <p className="mt-2 text-sm text-muted">This invoice has been paid in full. Thank you!</p>
          ) : voided ? (
            <p className="mt-2 text-sm text-muted">This invoice is no longer payable.</p>
          ) : (
            <>
              <p className="mt-3 text-4xl font-extrabold tracking-tight">{naira(inv.next.amount)}</p>
              <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
                {inv.next.fee > 0 && (
                  <>
                    <Line label="Processing fee" value={naira(inv.next.fee)} />
                    <Line label="You will be charged" value={naira(inv.next.chargeAmount)} bold />
                  </>
                )}
                {inv.amountPaid > 0 && <Line label="Already paid" value={naira(inv.amountPaid)} />}
                <Line label="Balance after this" value={naira(Math.max(0, inv.balanceDue - inv.next.amount))} />
              </dl>
              <Button
                size="lg"
                className="mt-5 w-full"
                loading={busy && !open}
                disabled={!inv.payable}
                onClick={() => (complete ? startPayment() : openForm(false))}
              >
                {payLabel}
              </Button>
              {complete && (
                <p className="mt-3 text-center text-xs text-muted">
                  Receipt goes to {onFile.maskedEmail}.{' '}
                  <button type="button" className="font-semibold text-brand-600" onClick={() => openForm(true)}>Use different details</button>
                </p>
              )}
              {payError && !open && <p role="alert" className="mt-3 rounded-2xl bg-red-50 px-4 py-3 text-sm text-bad">{payError}</p>}
              <p className="mt-3 text-center text-xs text-muted">You will be taken to a secure checkout page.</p>
            </>
          )}
        </aside>
      </div>

      <PaySheet
        open={open}
        onClose={() => setOpen(false)}
        inv={inv}
        onFile={editAll ? {} : onFile}
        onSubmit={startPayment}
        busy={busy}
        error={payError}
      />
    </Frame>
  );
}

function Line({ label, value, bold }) {
  return (
    <div className={cn('flex items-center justify-between gap-3', bold && 'font-bold')}>
      <dt className={bold ? '' : 'text-muted'}>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function Frame({ children, business }) {
  return (
    <div className="min-h-dvh p-0 sm:p-3 lg:p-5">
      <div className="mx-auto min-h-dvh w-full max-w-[1200px] bg-[#f7fcf9] p-4 sm:min-h-[calc(100dvh-1.5rem)] sm:rounded-[36px] sm:p-8">
        <header className="mb-6 flex items-center justify-between">
          <Logo />
          {business?.supportEmail && <a href={`mailto:${business.supportEmail}`} className="text-sm font-semibold text-brand-600">Need help?</a>}
        </header>
        {children}
      </div>
    </div>
  );
}

/**
 * Asks only for the details we do not already hold.
 * The Idempotency-Key lives in sessionStorage, so double clicks, refreshes and retries all map
 * to the same payment attempt instead of creating duplicates.
 */
function PaySheet({ open, onClose, inv, onFile, onSubmit, busy, error }) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState(inv.customer.name || '');
  const [phone, setPhone] = useState('');

  function submit(e) {
    e.preventDefault();
    const typed = { email, name, phone };
    onSubmit(Object.fromEntries(Object.entries(typed).filter(([k, v]) => !onFile[k] && v.trim()).map(([k, v]) => [k, v.trim()])));
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Your details"
      subtitle={`Paying ${naira(inv.next.chargeAmount)}`}
      footer={
        <Button type="submit" form="pay-form" size="lg" loading={busy} className="w-full">
          Continue to payment
        </Button>
      }
    >
      <form id="pay-form" onSubmit={submit} className="space-y-4 pt-2">
        {!onFile.email && (
          <Field label="Email" hint="Your receipt is sent here.">
            <Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
          </Field>
        )}
        {!onFile.name && (
          <Field label="Full name">
            <Input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} />
          </Field>
        )}
        {!onFile.phone && (
          <Field label="Phone number">
            <Input type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+234..." required minLength={7} />
          </Field>
        )}
        {error && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-bad">{error}</p>}
      </form>
    </Sheet>
  );
}
