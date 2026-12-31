'use client';

import { useEffect, useState } from 'react';
import { Button } from './ui';
import { useToast } from './Toast';
import { useInstall } from '@/lib/install';
import { disablePush, enablePush, pushConfigured, pushEnabled } from '@/lib/push';

/** Install the app and turn payment alerts on for this device. */
export default function DeviceCard() {
  const toast = useToast();
  const install = useInstall();
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => setOn(pushEnabled()), []);

  async function toggle() {
    setBusy(true);
    setError('');
    try {
      await (on ? disablePush() : enablePush());
      setOn(!on);
      toast(on ? 'Payment alerts off' : 'Payment alerts on');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-[28px] border border-line bg-white p-5 sm:p-6 lg:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight">This device</h2>
          <p className="text-sm text-muted">Get a notification when a payment arrives, while you are signed in.</p>
        </div>
        <div className="flex gap-2">
          {install && <Button size="sm" variant="light" onClick={install}>Install app</Button>}
          <Button size="sm" loading={busy} disabled={!pushConfigured} onClick={toggle}>
            {on ? 'Turn alerts off' : 'Turn alerts on'}
          </Button>
        </div>
      </div>
      {!pushConfigured && <p className="mt-3 text-sm text-amber-800">Add the NEXT_PUBLIC_FIREBASE_* values to the frontend environment to enable alerts.</p>}
      {error && <p role="alert" className="mt-3 rounded-2xl bg-red-50 px-4 py-3 text-sm text-bad">{error}</p>}
    </section>
  );
}
