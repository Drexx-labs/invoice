'use client';

import { useEffect, useMemo, useState } from 'react';
import Sheet from './Sheet';
import { Button, Field, Input, Select, Textarea, Toggle, Icon, cn } from './ui';
import { api } from '@/lib/api';
import { useFetch } from '@/lib/hooks';
import { useToast } from './Toast';
import { naira, toKobo, fromKobo, localToday, addDaysStr, fmtDate } from '@/lib/format';
import { previewSchedule } from '@/lib/installments';

const blankItem = () => ({ description: '', details: '', quantity: '1', unit: '' });

/**
 * Create or edit an invoice. Edit mode keeps already paid installments untouched, and locks
 * the items once any money has been received.
 */
export default function InvoiceForm({ open, onClose, invoice, presetCustomerId, onSaved }) {
  const toast = useToast();
  const customers = useFetch(open ? '/admin/customers' : null);

  const [mode, setMode] = useState('existing'); // existing | email
  const [customerId, setCustomerId] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [items, setItems] = useState([blankItem()]);
  const [notes, setNotes] = useState('');
  const [dueDate, setDueDate] = useState(addDaysStr(localToday(), 14));
  const [instOn, setInstOn] = useState(false);
  const [months, setMonths] = useState('3');
  const [ipp, setIpp] = useState('0');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  const editing = Boolean(invoice);
  const locked = editing && invoice.amountPaid > 0;

  useEffect(() => {
    if (!open) return;
    setError('');
    if (invoice) {
      setMode(invoice.customerId ? 'existing' : 'email');
      setCustomerId(invoice.customerId || '');
      setEmail(invoice.customer.email);
      setName(invoice.customer.name);
      setItems(invoice.items.map((i) => ({ description: i.description, details: i.details || '', quantity: String(i.quantity), unit: fromKobo(i.unitAmount) })));
      setNotes(invoice.notes || '');
      setDueDate(invoice.dueDate);
      setInstOn(Boolean(invoice.installment?.enabled));
      setMonths(String(invoice.installment?.months || 3));
      setIpp(String(invoice.installment?.ippPercent ?? 0));
    } else {
      setMode(presetCustomerId ? 'existing' : 'existing');
      setCustomerId(presetCustomerId || '');
      setEmail('');
      setName('');
      setItems([blankItem()]);
      setNotes('');
      setDueDate(addDaysStr(localToday(), 14));
      setInstOn(false);
      setMonths('3');
      setIpp('0');
    }
  }, [open, invoice, presetCustomerId]);

  const total = useMemo(
    () => items.reduce((a, i) => a + (Number(i.quantity) || 0) * toKobo(i.unit), 0),
    [items],
  );

  const schedule = useMemo(
    () =>
      instOn
        ? previewSchedule({
            total,
            months: Number(months) || 0,
            ipp: Number(ipp) || 0,
            firstDueDate: dueDate,
            existing: invoice?.installment?.schedule || [],
          })
        : [],
    [instOn, total, months, ipp, dueDate, invoice],
  );
  const grand = schedule.reduce((a, r) => a + r.amount, 0);

  const setItem = (i, k, v) => setItems((s) => s.map((it, idx) => (idx === i ? { ...it, [k]: v } : it)));

  async function save(sendAfter) {
    setError('');
    const cleanItems = items
      .filter((i) => i.description.trim())
      .map((i) => ({
        description: i.description.trim(),
        details: i.details.trim(),
        quantity: Math.max(1, Math.round(Number(i.quantity) || 1)),
        unitAmount: toKobo(i.unit),
      }));
    if (!cleanItems.length) return setError('Add at least one item');
    if (cleanItems.some((i) => i.unitAmount < 1)) return setError('Every item needs an amount');
    if (mode === 'existing' && !customerId) return setError('Choose a customer, or switch to entering an email');
    if (mode === 'email' && !/^\S+@\S+\.\S+$/.test(email)) return setError('Enter a valid customer email');
    if (instOn && schedule.length === 0) return setError('Those installment settings do not work for this amount');

    const body = {
      ...(mode === 'existing' ? { customerId } : { customerEmail: email.trim(), customerName: name.trim() }),
      items: cleanItems,
      notes: notes.trim(),
      dueDate,
      installment: instOn ? { enabled: true, months: Number(months), ippPercent: Number(ipp) || 0 } : { enabled: false },
    };
    if (locked) delete body.items;

    setBusy(sendAfter ? 'send' : 'save');
    try {
      let inv;
      if (editing) {
        inv = (await api.put(`/admin/invoices/${invoice.id}`, body)).invoice;
        if (sendAfter) await api.post(`/admin/invoices/${invoice.id}/send`, { email: true });
      } else {
        inv = (await api.post('/admin/invoices', { ...body, send: sendAfter })).invoice;
      }
      toast(sendAfter ? 'Invoice saved and emailed' : editing ? 'Invoice updated' : 'Draft created');
      onSaved?.(inv);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy('');
    }
  }

  const canSendNow = !editing || ['draft', 'sent', 'viewed', 'partial'].includes(invoice.status);

  return (
    <Sheet
      open={open}
      onClose={onClose}
      size="lg"
      title={editing ? `Edit ${invoice.id}` : 'Create an invoice'}
      subtitle={editing ? 'Changes apply to the shared link straight away.' : 'Add the customer, items and terms.'}
      footer={
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button variant="light" loading={busy === 'save'} disabled={Boolean(busy)} onClick={() => save(false)}>
            {editing ? 'Save changes' : 'Save as draft'}
          </Button>
          {canSendNow && (
            <Button loading={busy === 'send'} disabled={Boolean(busy)} icon="mail" onClick={() => save(true)}>
              {editing && invoice.status !== 'draft' ? 'Save and resend email' : 'Save and send email'}
            </Button>
          )}
        </div>
      }
    >
      <div className="space-y-6 pt-2">
        {/* Customer */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold">Customer</h3>
            <button type="button" className="text-sm font-semibold text-brand-600" onClick={() => setMode(mode === 'existing' ? 'email' : 'existing')}>
              {mode === 'existing' ? 'Enter an email instead' : 'Pick a saved customer'}
            </button>
          </div>
          {mode === 'existing' ? (
            <Field hint="Add customers from the Customers page.">
              <div className="relative">
                <Select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                  <option value="">{customers.loading ? 'Loading...' : 'Select a customer'}</option>
                  {(customers.data?.customers || []).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}{c.company ? ` (${c.company})` : ''} - {c.email}
                    </option>
                  ))}
                </Select>
                <Icon name="down" className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
              </div>
            </Field>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Customer email">
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.com" />
              </Field>
              <Field label="Name (optional)">
                <Input value={name} onChange={(e) => setName(e.target.value)} />
              </Field>
            </div>
          )}
        </section>

        {/* Items */}
        <section className="space-y-3">
          <h3 className="font-bold">Items</h3>
          {locked && (
            <p className="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
              A payment has already been received, so items are locked. You can still change notes, due date and the remaining installments.
            </p>
          )}
          {items.map((it, i) => (
            <div key={i} className="space-y-3 rounded-3xl border border-line bg-[#f7fcf9] p-4">
              <div className="flex gap-3">
                <Field label="Item" className="flex-1">
                  <Input value={it.description} onChange={(e) => setItem(i, 'description', e.target.value)} placeholder="UI/UX Design" disabled={locked} />
                </Field>
                {items.length > 1 && !locked && (
                  <button type="button" aria-label="Remove item" onClick={() => setItems((s) => s.filter((_, x) => x !== i))} className="mt-7 inline-flex size-10 shrink-0 items-center justify-center rounded-full text-bad hover:bg-red-50">
                    <Icon name="x" className="size-4" />
                  </button>
                )}
              </div>
              <Field label="Description">
                <Textarea className="min-h-16" value={it.details} onChange={(e) => setItem(i, 'details', e.target.value)} placeholder="What this covers" disabled={locked} />
              </Field>
              <div className="grid grid-cols-3 gap-3">
                <Field label="Qty">
                  <Input type="number" min="1" step="1" inputMode="numeric" value={it.quantity} onChange={(e) => setItem(i, 'quantity', e.target.value)} disabled={locked} />
                </Field>
                <Field label="Unit price (NGN)" className="col-span-2">
                  <Input type="number" min="0" step="0.01" inputMode="decimal" value={it.unit} onChange={(e) => setItem(i, 'unit', e.target.value)} placeholder="0.00" disabled={locked} />
                </Field>
              </div>
            </div>
          ))}
          {!locked && (
            <button
              type="button"
              onClick={() => setItems((s) => [...s, blankItem()])}
              className="flex h-14 w-full items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-line text-sm font-semibold text-muted hover:border-brand hover:text-brand-600"
            >
              <Icon name="plus" className="size-4" /> Add item
            </button>
          )}
          <div className="flex items-center justify-between rounded-2xl bg-brand-50 px-4 py-3">
            <span className="text-sm font-semibold">Total</span>
            <span className="text-lg font-extrabold">{naira(total)}</span>
          </div>
        </section>

        {/* Terms */}
        <section className="space-y-3">
          <h3 className="font-bold">Terms</h3>
          <Field label="Due date">
            <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} min={editing ? undefined : localToday()} />
          </Field>
          <Field label="Notes" hint="Shown on the invoice page and in the email.">
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Payment terms, thank you note, bank details..." />
          </Field>
        </section>

        {/* Installments */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-4 rounded-3xl border border-line p-4">
            <div>
              <h3 className="font-bold">Allow installment payments</h3>
              <p className="text-sm text-muted">Customers pay one installment at a time.</p>
            </div>
            <Toggle checked={instOn} onChange={setInstOn} label="Allow installment payments" disabled={locked && !invoice?.installment?.enabled} />
          </div>

          {instOn && (
            <div className="space-y-3 rounded-3xl bg-[#eef9f2] p-4">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Duration (months)" hint={invoice?.installment?.schedule?.some((s) => s.status === 'paid') ? 'Includes installments already paid' : undefined}>
                  <Input type="number" min="2" max="60" step="1" inputMode="numeric" value={months} onChange={(e) => setMonths(e.target.value)} />
                </Field>
                <Field label="IPP (% per payment)" hint="Interest added to each installment">
                  <Input type="number" min="0" max="100" step="0.01" inputMode="decimal" value={ipp} onChange={(e) => setIpp(e.target.value)} />
                </Field>
              </div>

              {schedule.length > 0 ? (
                <div>
                  <ul className="divide-y divide-line overflow-hidden rounded-2xl bg-white text-sm">
                    {schedule.map((r) => (
                      <li key={r.n} className="flex items-center justify-between gap-3 px-4 py-2.5">
                        <span className={cn('font-medium', r.status === 'paid' && 'text-ok')}>
                          #{r.n} · {fmtDate(r.dueDate)}
                        </span>
                        <span className="flex items-center gap-2">
                          {r.status === 'paid' && <span className="text-xs font-semibold text-ok">Paid</span>}
                          <span className="font-bold">{naira(r.amount)}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-xs text-muted">
                    Customer pays {naira(grand)} in total, {naira(grand - total)} of it interest.
                  </p>
                </div>
              ) : (
                <p className="text-sm text-muted">Enter an amount and duration to preview the schedule.</p>
              )}
            </div>
          )}
        </section>

        {error && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-bad">{error}</p>}
      </div>
    </Sheet>
  );
}
