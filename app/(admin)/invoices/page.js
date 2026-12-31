'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { PageHeader } from '@/components/Shell';
import InvoiceForm from '@/components/InvoiceForm';
import InvoiceDetail from '@/components/InvoiceDetail';
import Sheet from '@/components/Sheet';
import { Avatar, Badge, Button, Empty, Icon, IconButton, Input, Segmented, Select, Skeleton, cn } from '@/components/ui';
import { useFetch, useMediaQuery } from '@/lib/hooks';
import { naira, dueText, STATUS } from '@/lib/format';

export default function InvoicesPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96" />}>
      <Invoices />
    </Suspense>
  );
}

function Invoices() {
  const router = useRouter();
  const params = useSearchParams();
  const wide = useMediaQuery('(min-width: 1024px)');

  const [tab, setTab] = useState(params.get('tab') || 'unpaid');
  const [q, setQ] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selected, setSelected] = useState(params.get('open') || null);
  const [form, setForm] = useState({ open: params.get('new') === '1', invoice: null, customer: params.get('customer') || '' });

  const qs = new URLSearchParams();
  if (tab !== 'all') qs.set('status', tab);
  if (customerId) qs.set('customerId', customerId);
  if (from) qs.set('from', from);
  if (to) qs.set('to', to);
  const { data, loading, error, reload } = useFetch(`/admin/invoices?${qs}`);
  const all = useFetch('/admin/invoices?status=all');
  const customers = useFetch('/admin/customers');

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (data?.invoices || []).filter(
      (i) => !needle || `${i.id} ${i.customer.name} ${i.customer.email} ${i.customer.company}`.toLowerCase().includes(needle),
    );
  }, [data, q]);

  const counts = useMemo(() => {
    const list = all.data?.invoices || [];
    return {
      all: list.length,
      draft: list.filter((i) => i.status === 'draft').length,
      unpaid: list.filter((i) => ['sent', 'viewed', 'partial'].includes(i.status)).length,
      overdue: list.filter((i) => i.displayStatus === 'overdue').length,
      paid: list.filter((i) => i.status === 'paid').length,
    };
  }, [all.data]);

  // On large screens keep the first invoice selected, like the inspiration.
  useEffect(() => {
    if (wide && !selected && rows.length) setSelected(rows[0].id);
  }, [wide, rows, selected]);

  // Clean the one-shot query params so a refresh does not reopen things.
  useEffect(() => {
    if (params.get('new') || params.get('open') || params.get('customer')) {
      router.replace('/invoices', { scroll: false });
    }
  }, [params, router]);

  const refresh = () => {
    reload();
    all.reload();
  };
  const activeFilters = [customerId, from, to].filter(Boolean).length;

  return (
    <>
      <PageHeader
        title="Invoices"
        subtitle="Manage and track all your invoices in one place."
        actions={
          <>
            <IconButton icon="filter" label="Filters" onClick={() => setShowFilters((s) => !s)} />
            <Button icon="plus" onClick={() => setForm({ open: true, invoice: null, customer: '' })}>
              Create an invoice
            </Button>
          </>
        }
      />

      {/* Filters row, uses the full width */}
      <div className={cn('mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[auto_1fr_1fr_1fr_1fr_1.2fr] lg:items-center', !showFilters && activeFilters === 0 && 'max-lg:hidden')}>
        <div className="hidden items-center gap-2 lg:flex">
          <span className="text-sm font-bold">Active filters</span>
          <span className="inline-flex size-7 items-center justify-center rounded-full bg-night text-xs font-bold text-white">{activeFilters}</span>
        </div>
        <div className="relative">
          <Select value={customerId} onChange={(e) => setCustomerId(e.target.value)} aria-label="Customer">
            <option value="">All customers</option>
            {(customers.data?.customers || []).map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>
          <Icon name="down" className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
        </div>
        <div className="relative">
          <Select value={tab} onChange={(e) => setTab(e.target.value)} aria-label="Status">
            <option value="all">All statuses</option>
            <option value="draft">Draft</option>
            <option value="unpaid">Unpaid</option>
            <option value="overdue">Overdue</option>
            <option value="partial">Partially paid</option>
            <option value="paid">Paid</option>
            <option value="void">Void</option>
          </Select>
          <Icon name="down" className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
        </div>
        <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="Created from" />
        <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} aria-label="Created to" />
        <div className="relative">
          <Input className="pr-11" placeholder="Search invoice # or customer" value={q} onChange={(e) => setQ(e.target.value)} />
          <Icon name="search" className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
        </div>
      </div>

      {/* Dark panel: floating tabs, list on the left, green detail on the right */}
      <section className="relative rounded-[32px] bg-night p-3 pt-16 sm:p-5 sm:pt-20">
        <div className="absolute inset-x-0 top-0 flex justify-center">
          <div className="max-w-[calc(100%-1rem)] rounded-b-[28px] bg-[#f7fcf9] px-3 pb-3 pt-0 sm:px-5">
            <Segmented
              value={tab}
              onChange={setTab}
              className="mt-2"
              options={[
                { value: 'all', label: 'All', count: counts.all },
                { value: 'draft', label: 'Draft', count: counts.draft },
                { value: 'unpaid', label: 'Unpaid', count: counts.unpaid },
                { value: 'overdue', label: 'Overdue', count: counts.overdue },
                { value: 'paid', label: 'Paid', count: counts.paid },
              ]}
            />
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(300px,380px)_1fr]">
          <div>
            <h2 className="mb-3 px-2 text-lg font-bold text-white capitalize">{tab === 'all' ? 'All invoices' : `${tab} invoices`}</h2>

            {error && <p className="rounded-2xl bg-red-950 p-4 text-sm text-red-200">{error.message}</p>}

            {loading && !data ? (
              <div className="space-y-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-[72px] bg-night-2" />)}</div>
            ) : rows.length === 0 ? (
              <div className="rounded-3xl bg-night-2 text-white">
                <Empty title="No invoices here" hint="Try a different tab or create a new invoice." />
              </div>
            ) : (
              <ul className="max-h-[70vh] space-y-2 overflow-y-auto pr-1 no-scrollbar">
                {rows.map((inv) => {
                  const st = STATUS[inv.displayStatus] || STATUS.draft;
                  const active = selected === inv.id;
                  return (
                    <li key={inv.id}>
                      <button
                        type="button"
                        onClick={() => setSelected(inv.id)}
                        className={cn(
                          'flex w-full items-center gap-3 rounded-[22px] p-3 text-left transition',
                          active ? 'bg-brand-600 text-white' : 'bg-night-2 text-white hover:bg-night-3',
                        )}
                      >
                        <Avatar email={inv.customer.email} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold"># {inv.id}</p>
                          <p className={cn('truncate text-xs', inv.displayStatus === 'overdue' ? 'text-red-300' : 'text-white/65')}>{dueText(inv)}</p>
                        </div>
                        <div className="flex flex-col items-end gap-1.5">
                          <span className="text-sm font-bold">{naira(inv.balanceDue || inv.total)}</span>
                          <Badge tone={st.tone} dark className={active ? 'bg-white text-brand-600' : ''}>{st.label}</Badge>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {wide && (
            <div className="min-w-0">
              {selected ? (
                <InvoiceDetail
                  key={selected}
                  id={selected}
                  onChanged={refresh}
                  onEdit={async () => {
                    const r = await import('@/lib/api').then((m) => m.api.get(`/admin/invoices/${encodeURIComponent(selected)}`));
                    setForm({ open: true, invoice: r.invoice, customer: '' });
                  }}
                />
              ) : (
                <div className="flex h-full min-h-64 items-center justify-center rounded-[32px] bg-night-2 text-white/70">Select an invoice</div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Phones and tablets: detail slides up as a sheet */}
      {!wide && (
        <Sheet open={Boolean(selected)} onClose={() => setSelected(null)} title="Invoice" size="lg">
          {selected && (
            <InvoiceDetail
              key={selected}
              id={selected}
              compact
              onChanged={refresh}
              onEdit={async () => {
                const r = await import('@/lib/api').then((m) => m.api.get(`/admin/invoices/${encodeURIComponent(selected)}`));
                setSelected(null);
                setForm({ open: true, invoice: r.invoice, customer: '' });
              }}
            />
          )}
        </Sheet>
      )}

      <InvoiceForm
        open={form.open}
        invoice={form.invoice}
        presetCustomerId={form.customer}
        onClose={() => setForm((f) => ({ ...f, open: false }))}
        onSaved={(inv) => {
          refresh();
          setTab('all');
          setSelected(inv.id);
        }}
      />
    </>
  );
}
