'use client';

import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/Shell';
import Sheet from '@/components/Sheet';
import DeviceCard from '@/components/DeviceCard';
import { useAuth } from '@/components/Auth';
import { useToast } from '@/components/Toast';
import { Badge, Button, Field, Input, Skeleton, Toggle, cn } from '@/components/ui';
import { useFetch } from '@/lib/hooks';
import { api } from '@/lib/api';
import { naira, toKobo, fromKobo } from '@/lib/format';

const PROVIDERS = [
  { id: 'paystack', name: 'Paystack', blurb: 'Cards, bank transfer and USSD through Paystack.' },
  { id: 'pocketfi', name: 'PocketFi', blurb: 'Hosted checkout through PocketFi.' },
];

export default function SettingsPage() {
  const { admin } = useAuth();
  const { data, loading, error, reload } = useFetch('/admin/settings');
  const [sheet, setSheet] = useState(null); // 'payments' | 'business'
  const isOwner = admin.role === 'owner';

  const s = data?.settings;
  const keys = useFetch(isOwner ? '/admin/secrets' : null);
  const reloadAll = () => {
    reload();
    keys.reload();
  };

  return (
    <>
      <PageHeader title="Settings" subtitle="Payment provider, fees and business details. Read fresh before every transaction." />

      {!isOwner && (
        <p className="mb-4 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800">Only an owner can change settings. You can view them here.</p>
      )}
      {error && <p className="mb-4 rounded-2xl bg-red-50 p-4 text-sm text-bad">{error.message}</p>}

      <div className="mb-3 grid"><DeviceCard /></div>

      {loading && !data ? (
        <div className="grid gap-3 lg:grid-cols-2"><Skeleton className="h-60" /><Skeleton className="h-60" /></div>
      ) : s ? (
        <div className="grid gap-3 lg:grid-cols-2">
          <section className="rounded-[28px] border border-line bg-white p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold tracking-tight">Payments</h2>
                <p className="text-sm text-muted">Provider and the fee passed on to the customer.</p>
              </div>
              <Button size="sm" variant="light" disabled={!isOwner} onClick={() => setSheet('payments')}>Edit</Button>
            </div>
            <dl className="mt-5 space-y-3 text-sm">
              <Row label="Provider">
                <Badge tone="info" className="capitalize">{s.provider}</Badge>
              </Row>
              <Row label="Fees">{s.fees.enabled ? <Badge tone="warn">On</Badge> : <Badge>Off</Badge>}</Row>
              {s.fees.enabled && (
                <>
                  <Row label="Percentage">{s.fees.percent}%</Row>
                  <Row label="Flat fee">{naira(s.fees.flat)}</Row>
                  <Row label="Cap">{s.fees.cap ? naira(s.fees.cap) : 'No cap'}</Row>
                </>
              )}
              <Row label="Calendar reminders (.ics) on receipts">{s.attachIcs ? 'Attached for installments' : 'Not attached'}</Row>
            </dl>
          </section>

          <section className="rounded-[28px] border border-line bg-white p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold tracking-tight">Business details</h2>
                <p className="text-sm text-muted">Shown on invoice emails and PDF receipts.</p>
              </div>
              <Button size="sm" variant="light" disabled={!isOwner} onClick={() => setSheet('business')}>Edit</Button>
            </div>
            <dl className="mt-5 space-y-3 text-sm">
              <Row label="Name">{s.business.name}</Row>
              <Row label="Support email">{s.business.supportEmail || 'Not set'}</Row>
              <Row label="Phone">{s.business.phone || 'Not set'}</Row>
              <Row label="Address">{s.business.address || 'Not set'}</Row>
            </dl>
          </section>

          {isOwner && (
            <section className="rounded-[28px] border border-line bg-white p-5 sm:p-6 lg:col-span-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold tracking-tight">API keys</h2>
                  <p className="text-sm text-muted">Stored encrypted. Values are never shown again after saving.</p>
                </div>
                <Button size="sm" variant="light" onClick={() => setSheet('keys')} disabled={!keys.data}>Manage keys</Button>
              </div>

              {keys.error && <p className="mt-4 rounded-2xl bg-red-50 p-3 text-sm text-bad">{keys.error.message}</p>}
              {keys.data && !keys.data.encryptionReady && (
                <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
                  Add SECRETS_ENCRYPTION_KEY to the backend environment (run npm run gen-key there) before saving keys here.
                </p>
              )}
              <dl className="mt-5 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
                {(keys.data?.fields || []).map((f) => (
                  <Row key={f.name} label={f.label}>
                    {f.unreadable ? (
                      <Badge tone="danger">Cannot decrypt</Badge>
                    ) : f.value ? (
                      <span className="break-all font-mono text-xs">{f.value}</span>
                    ) : f.set ? (
                      <span className="inline-flex items-center gap-2">
                        {f.last4 && <span className="font-mono text-xs text-muted">ends {f.last4}</span>}
                        <Badge tone="success">{f.source === 'env' ? 'From environment' : 'Saved'}</Badge>
                      </span>
                    ) : (
                      <Badge>Not set</Badge>
                    )}
                  </Row>
                ))}
              </dl>
            </section>
          )}
        </div>
      ) : null}

      <PaymentsSheet open={sheet === 'payments'} onClose={() => setSheet(null)} settings={s} providers={data?.providers} onSaved={reload} />
      <SecretsSheet open={sheet === 'keys'} onClose={() => setSheet(null)} status={keys.data} onSaved={reloadAll} />
      <BusinessSheet open={sheet === 'business'} onClose={() => setSheet(null)} settings={s} onSaved={reload} />
    </>
  );
}

function Row({ label, children }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-line pb-3 last:border-0 last:pb-0">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-semibold">{children}</dd>
    </div>
  );
}

function PaymentsSheet({ open, onClose, settings, providers, onSaved }) {
  const toast = useToast();
  const [provider, setProvider] = useState('paystack');
  const [feesOn, setFeesOn] = useState(false);
  const [percent, setPercent] = useState('0');
  const [flat, setFlat] = useState('');
  const [cap, setCap] = useState('');
  const [ics, setIcs] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open && settings) {
      setProvider(settings.provider);
      setFeesOn(settings.fees.enabled);
      setPercent(String(settings.fees.percent));
      setFlat(fromKobo(settings.fees.flat));
      setCap(fromKobo(settings.fees.cap));
      setIcs(settings.attachIcs);
      setError('');
    }
  }, [open, settings]);

  async function save() {
    setBusy(true);
    setError('');
    try {
      await api.put('/admin/settings', {
        provider,
        fees: { enabled: feesOn, percent: Number(percent) || 0, flat: toKobo(flat), cap: toKobo(cap) },
        attachIcs: ics,
      });
      toast('Settings saved');
      onSaved();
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
      title="Payment settings"
      subtitle="Applies to the very next transaction."
      footer={<Button size="lg" loading={busy} onClick={save} className="w-full">Save settings</Button>}
    >
      <div className="space-y-6 pt-2">
        <section className="space-y-3">
          <h3 className="font-bold">Payment provider</h3>
          {PROVIDERS.map((p) => {
            const ready = providers?.[p.id];
            const on = provider === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setProvider(p.id)}
                className={cn('flex w-full items-center gap-4 rounded-3xl border-2 p-4 text-left transition', on ? 'border-brand bg-brand-50' : 'border-line hover:border-brand/40')}
              >
                <span className={cn('flex size-6 shrink-0 items-center justify-center rounded-full border-2', on ? 'border-brand bg-brand' : 'border-black/20')}>
                  {on && <span className="size-2 rounded-full bg-white" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">{p.name}</span>
                  <span className="block text-sm text-muted">{p.blurb}</span>
                </span>
                <Badge tone={ready ? 'success' : 'danger'}>{ready ? 'Keys set' : 'Keys missing'}</Badge>
              </button>
            );
          })}
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between gap-4 rounded-3xl border border-line p-4">
            <div>
              <h3 className="font-bold">Charge a fee</h3>
              <p className="text-sm text-muted">Added on top of the invoice amount at checkout.</p>
            </div>
            <Toggle checked={feesOn} onChange={setFeesOn} label="Charge a fee" />
          </div>
          {feesOn && (
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Percentage (%)">
                <Input type="number" min="0" max="50" step="0.01" inputMode="decimal" value={percent} onChange={(e) => setPercent(e.target.value)} />
              </Field>
              <Field label="Flat (NGN)">
                <Input type="number" min="0" step="0.01" inputMode="decimal" value={flat} onChange={(e) => setFlat(e.target.value)} placeholder="0" />
              </Field>
              <Field label="Cap (NGN)" hint="Empty for no cap">
                <Input type="number" min="0" step="0.01" inputMode="decimal" value={cap} onChange={(e) => setCap(e.target.value)} placeholder="0" />
              </Field>
            </div>
          )}
        </section>

        <div className="flex items-center justify-between gap-4 rounded-3xl border border-line p-4">
          <div>
            <h3 className="font-bold">Attach calendar reminders</h3>
            <p className="text-sm text-muted">Adds an .ics file to installment receipts.</p>
          </div>
          <Toggle checked={ics} onChange={setIcs} label="Attach calendar reminders" />
        </div>

        {error && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-bad">{error}</p>}
      </div>
    </Sheet>
  );
}

const KEY_GROUPS = [
  { title: 'Paystack', names: ['paystackSecretKey'] },
  { title: 'PocketFi', names: ['pocketfiBaseUrl', 'pocketfiBusinessId', 'pocketfiPublicKey', 'pocketfiSecretKey'] },
];
const KEY_HINTS = {
  pocketfiBaseUrl: 'Test moves no real money. Live charges customers.',
  pocketfiPublicKey: 'Used to call the PocketFi API',
  pocketfiSecretKey: 'Used to check webhook signatures',
};
const POCKETFI_URLS = [
  { label: 'Test', url: 'https://api.pocketfi.ng/api/test' },
  { label: 'Live', url: 'https://api.pocketfi.ng/api/v1' },
];

/** Write-only: fields start empty, blank means keep what is stored. Needs the password again. */
function SecretsSheet({ open, onClose, status, onSaved }) {
  const toast = useToast();
  const [values, setValues] = useState({});
  const [clear, setClear] = useState([]);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setValues({});
      setClear([]);
      setPassword('');
      setError('');
    }
  }, [open]);

  const byName = Object.fromEntries((status?.fields || []).map((f) => [f.name, f]));
  const toggleClear = (n) => setClear((c) => (c.includes(n) ? c.filter((x) => x !== n) : [...c, n]));
  const changes = Object.values(values).filter((v) => v && v.trim()).length + clear.length;

  async function save() {
    setBusy(true);
    setError('');
    try {
      const sent = Object.fromEntries(Object.entries(values).filter(([n, v]) => v && v.trim() && !clear.includes(n)));
      await api.put('/admin/secrets', { password, values: sent, clear });
      toast('Keys saved. Owners were notified by email.');
      onSaved();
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
      title="API keys"
      subtitle="Leave a field blank to keep what is stored."
      footer={
        <Button size="lg" loading={busy} disabled={!changes || !password || status?.encryptionReady === false} onClick={save} className="w-full">
          Save {changes ? `${changes} change${changes === 1 ? '' : 's'}` : 'keys'}
        </Button>
      }
    >
      <div className="space-y-6 pt-2">
        {status?.encryptionReady === false && (
          <p className="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
            SECRETS_ENCRYPTION_KEY is missing on the backend, so keys cannot be saved yet.
          </p>
        )}

        {KEY_GROUPS.map((g) => (
          <section key={g.title} className="space-y-3">
            <h3 className="font-bold">{g.title}</h3>
            {g.names.map((n) => {
              const f = byName[n];
              if (!f) return null;
              const removing = clear.includes(n);
              return (
                <Field key={n} label={f.label} hint={KEY_HINTS[n]}>
                  <div className="flex items-center gap-2">
                    <Input
                      type={f.value !== undefined ? 'text' : 'password'}
                      autoComplete="off"
                      spellCheck={false}
                      disabled={removing}
                      value={values[n] || ''}
                      onChange={(e) => setValues((v) => ({ ...v, [n]: e.target.value }))}
                      placeholder={removing ? 'Will be removed' : f.value ? `Current: ${f.value}` : f.set ? `Saved${f.last4 ? `, ends ${f.last4}` : ''}. Paste to replace` : n === 'pocketfiBaseUrl' ? 'https://api.pocketfi.ng/api/test' : n === 'pocketfiBusinessId' ? 'Business ID' : 'Paste key'}
                    />
                    {f.set && f.source === 'firestore' && (
                      <button type="button" onClick={() => toggleClear(n)} className={cn('h-12 shrink-0 rounded-2xl px-3 text-sm font-semibold', removing ? 'bg-red-50 text-bad' : 'text-muted hover:bg-black/5')}>
                        {removing ? 'Undo' : 'Remove'}
                      </button>
                    )}
                  </div>
                  {n === 'pocketfiBaseUrl' && !removing && (
                    <div className="mt-2 flex gap-2">
                      {POCKETFI_URLS.map((o) => (
                        <button
                          key={o.label}
                          type="button"
                          onClick={() => setValues((v) => ({ ...v, [n]: o.url }))}
                          className={cn('rounded-full border px-4 py-1.5 text-xs font-semibold', (values[n] || f.value) === o.url ? 'border-brand bg-brand-50' : 'border-line text-muted')}
                        >
                          {o.label}
                        </button>
                      ))}
                    </div>
                  )}
                </Field>
              );
            })}
          </section>
        ))}

        <section className="space-y-3 rounded-3xl bg-[#eef9f2] p-4">
          <p className="text-sm text-muted">Changing keys can redirect payments, so confirm it is you. Every owner gets an email when keys change.</p>
          <Field label="Your password">
            <Input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
        </section>

        {error && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-bad">{error}</p>}
      </div>
    </Sheet>
  );
}

function BusinessSheet({ open, onClose, settings, onSaved }) {
  const toast = useToast();
  const [f, setF] = useState({ name: '', email: '', supportEmail: '', phone: '', address: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open && settings) {
      setF({ name: '', email: '', supportEmail: '', phone: '', address: '', ...settings.business });
      setError('');
    }
  }, [open, settings]);

  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));

  async function save() {
    setBusy(true);
    setError('');
    try {
      await api.put('/admin/settings', { business: f });
      toast('Business details saved');
      onSaved();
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
      title="Business details"
      subtitle="Used on emails and receipts."
      footer={<Button size="lg" loading={busy} onClick={save} className="w-full">Save details</Button>}
    >
      <div className="space-y-4 pt-2">
        <Field label="Business name"><Input value={f.name} onChange={set('name')} /></Field>
        <Field label="Support email"><Input type="email" value={f.supportEmail} onChange={set('supportEmail')} /></Field>
        <Field label="Phone"><Input type="tel" value={f.phone} onChange={set('phone')} /></Field>
        <Field label="Address"><Input value={f.address} onChange={set('address')} /></Field>
        {error && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-bad">{error}</p>}
      </div>
    </Sheet>
  );
}
