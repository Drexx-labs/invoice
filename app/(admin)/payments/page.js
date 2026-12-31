'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/Shell';
import PaymentsList from '@/components/PaymentsList';
import { Field, Input, Segmented } from '@/components/ui';
import { localToday } from '@/lib/format';

export default function PaymentsPage() {
  const today = localToday();
  const [period, setPeriod] = useState('month');
  const [vals, setVals] = useState({ day: today, month: today.slice(0, 7), year: today.slice(0, 4) });

  const set = (v) => setVals((s) => ({ ...s, [period]: v }));
  const valid = period === 'day' ? /^\d{4}-\d{2}-\d{2}$/ : period === 'month' ? /^\d{4}-\d{2}$/ : /^\d{4}$/;
  const key = valid.test(vals[period]) ? vals[period] : null;

  return (
    <>
      <PageHeader title="Payments" subtitle="Successful transactions, filtered by day, month or year." />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end">
        <Segmented
          value={period}
          onChange={setPeriod}
          options={[
            { value: 'day', label: 'Day' },
            { value: 'month', label: 'Month' },
            { value: 'year', label: 'Year' },
          ]}
        />
        <Field label={period === 'day' ? 'Pick a day' : period === 'month' ? 'Pick a month' : 'Pick a year'} className="w-full sm:w-64">
          {period === 'day' && <Input type="date" value={vals.day} onChange={(e) => set(e.target.value)} />}
          {period === 'month' && <Input type="month" value={vals.month} onChange={(e) => set(e.target.value)} />}
          {period === 'year' && (
            <Input type="number" min="2000" max="2100" value={vals.year} onChange={(e) => set(e.target.value)} />
          )}
        </Field>
      </div>

      {key ? <PaymentsList period={period} keyValue={key} /> : <p className="text-sm text-muted">Choose a valid {period}.</p>}
    </>
  );
}
