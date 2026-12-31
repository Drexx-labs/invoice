'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Button, Field, Input, Logo } from '@/components/ui';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/auth/me').then(() => router.replace('/dashboard')).catch(() => {});
  }, [router]);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api.post('/auth/login', { email, password });
      router.replace('/dashboard');
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center p-4">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[36px] bg-[#f7fcf9] lg:grid-cols-2">
        <div className="brand-card hidden flex-col justify-between p-10 lg:flex">
          <Logo className="[&_span]:text-white [&_span>span:last-child]:text-white/70" />
          <div>
            <h2 className="text-4xl font-extrabold leading-tight tracking-tight">Invoices that get paid, without the chasing.</h2>
            <p className="mt-3 max-w-sm text-white/75">Send, track and reconcile every payment in one place.</p>
          </div>
          <p className="text-xs text-white/60">Drexx Technologies</p>
        </div>

        <form onSubmit={submit} className="flex flex-col justify-center gap-5 p-6 sm:p-12">
          <div className="lg:hidden">
            <Logo />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Welcome back</h1>
            <p className="mt-1 text-sm text-muted">Sign in to manage your invoices.</p>
          </div>
          <Field label="Email">
            <Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
          </Field>
          <Field label="Password">
            <Input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Field>
          {error && (
            <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-bad">
              {error}
            </p>
          )}
          <Button size="lg" loading={busy} type="submit">
            Sign in
          </Button>
        </form>
      </div>
    </div>
  );
}
