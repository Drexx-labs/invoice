'use client';

import { useState } from 'react';
import Link from 'next/link';
import { PageHeader } from '@/components/Shell';
import CustomerForm from '@/components/CustomerForm';
import { Avatar, Button, Empty, Icon, Input, Skeleton } from '@/components/ui';
import { useFetch } from '@/lib/hooks';

export default function CustomersPage() {
  const [q, setQ] = useState('');
  const { data, loading, error, reload } = useFetch('/admin/customers');
  const [form, setForm] = useState({ open: false, customer: null });

  const needle = q.trim().toLowerCase();
  const rows = (data?.customers || []).filter(
    (c) => !needle || `${c.name} ${c.email} ${c.company} ${c.phone}`.toLowerCase().includes(needle),
  );

  return (
    <>
      <PageHeader
        title="Customers"
        subtitle="The people and companies you invoice."
        actions={
          <Button icon="plus" onClick={() => setForm({ open: true, customer: null })}>
            New customer
          </Button>
        }
      />

      <div className="relative mb-4 max-w-md">
        <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
        <Input className="pl-12" placeholder="Search name, email, company" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {error && <p className="mb-4 rounded-2xl bg-red-50 p-4 text-sm text-bad">{error.message}</p>}

      {loading && !data ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-28" />)}</div>
      ) : rows.length === 0 ? (
        <Empty title={needle ? 'No matches' : 'No customers yet'} hint={needle ? 'Try a different search.' : 'Add your first customer to start invoicing.'} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((c) => (
            <div key={c.id} className="flex flex-col gap-4 rounded-[28px] border border-line bg-white p-5">
              <div className="flex items-start gap-3">
                <Avatar email={c.email} size="size-12" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-bold">{c.name}</p>
                  <p className="truncate text-sm text-muted">{[c.role, c.company].filter(Boolean).join(' at ') || 'No company'}</p>
                </div>
              </div>
              <div className="space-y-1 text-sm">
                <p className="truncate">{c.email}</p>
                <p className="truncate text-muted">{c.phone || 'No phone'}</p>
              </div>
              <div className="mt-auto flex gap-2">
                <Button variant="light" size="sm" onClick={() => setForm({ open: true, customer: c })}>
                  Edit
                </Button>
                <Link href={`/invoices?new=1&customer=${c.id}`}>
                  <Button variant="dark" size="sm">New invoice</Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      <CustomerForm open={form.open} customer={form.customer} onClose={() => setForm((f) => ({ ...f, open: false }))} onSaved={reload} />
    </>
  );
}
