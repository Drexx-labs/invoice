'use client';

import { useEffect, useState } from 'react';
import Sheet from './Sheet';
import { Button, Field, Input } from './ui';
import { api } from '@/lib/api';
import { useToast } from './Toast';

const EMPTY = { name: '', email: '', phone: '', company: '', role: '' };

/** Create or edit a customer inside a bottom sheet (phones) or drawer (larger screens). */
export default function CustomerForm({ open, onClose, customer, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setForm(customer ? { ...EMPTY, ...customer } : EMPTY);
      setError('');
    }
  }, [open, customer]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = { name: form.name, email: form.email, phone: form.phone, company: form.company, role: form.role };
      const res = customer ? await api.put(`/admin/customers/${customer.id}`, body) : await api.post('/admin/customers', body);
      toast(customer ? 'Customer updated' : 'Customer created');
      onSaved?.(res.customer);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={customer ? 'Edit customer' : 'New customer'}
      subtitle="Saved customers can be picked when creating invoices."
      footer={
        <Button type="submit" form="customer-form" size="lg" loading={busy} className="w-full">
          {customer ? 'Save changes' : 'Create customer'}
        </Button>
      }
    >
      <form id="customer-form" onSubmit={submit} className="space-y-4 pt-2">
        <Field label="Full name">
          <Input value={form.name} onChange={set('name')} required autoFocus />
        </Field>
        <Field label="Email">
          <Input type="email" value={form.email} onChange={set('email')} required />
        </Field>
        <Field label="Phone">
          <Input type="tel" value={form.phone} onChange={set('phone')} placeholder="+234..." />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Company">
            <Input value={form.company} onChange={set('company')} />
          </Field>
          <Field label="Role">
            <Input value={form.role} onChange={set('role')} placeholder="Marketing Director" />
          </Field>
        </div>
        {error && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-bad">{error}</p>}
      </form>
    </Sheet>
  );
}
