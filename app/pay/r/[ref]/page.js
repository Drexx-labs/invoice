'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { api, receiptUrl } from '@/lib/api';
import { naira } from '@/lib/format';
import { Button, Icon, Logo, Spinner } from '@/components/ui';

/**
 * Where the gateway sends the customer back to. The URL is never trusted: the backend asks the
 * gateway directly, and we poll a few times in case the webhook is a moment behind.
 */
export default function PaymentResult() {
  const { ref } = useParams();
  const [state, setState] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    let tries = 0;
    let timer;

    async function check() {
      try {
        const r = await api.get(`/public/references/${encodeURIComponent(ref)}`);
        if (!alive) return;
        setState(r);
        if (r.status === 'pending' && ++tries < 12) timer = setTimeout(check, 3000);
      } catch (err) {
        if (alive) setError(err.message);
      }
    }
    check();
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [ref]);

  const status = state?.status;

  return (
    <div className="flex min-h-dvh items-center justify-center p-4">
      <div className="w-full max-w-md rounded-[36px] bg-[#f7fcf9] p-6 text-center sm:p-10">
        <Logo className="mb-8" />

        {error ? (
          <>
            <h1 className="text-2xl font-extrabold">Payment not found</h1>
            <p className="mt-2 text-muted">{error}</p>
          </>
        ) : !state || status === 'pending' ? (
          <>
            <Spinner className="mx-auto size-10 text-brand-600" />
            <h1 className="mt-5 text-2xl font-extrabold">Confirming your payment</h1>
            <p className="mt-2 text-sm text-muted">This usually takes a few seconds. Please keep this page open.</p>
            {state && <p className="mt-4 text-xs text-muted">Reference {state.reference}</p>}
          </>
        ) : status === 'success' ? (
          <>
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-green-100 text-ok">
              <Icon name="check" className="size-8" strokeWidth={2.5} />
            </div>
            <h1 className="mt-5 text-2xl font-extrabold">Payment received</h1>
            <p className="mt-2 text-muted">
              Thank you. {naira(state.amount)} has been applied to invoice {state.invoiceId}. A receipt is on its way to {state.email}.
            </p>
            <p className="mt-3 text-xs text-muted">Reference {state.reference}</p>
            <div className="mt-6 flex flex-col gap-2">
              <a href={receiptUrl(state.reference)} target="_blank" rel="noreferrer">
                <Button icon="download" className="w-full">Download receipt (PDF)</Button>
              </a>
              <Link href={state.invoiceLink}>
                <Button variant="light" className="w-full">View invoice</Button>
              </Link>
            </div>
          </>
        ) : status === 'review' ? (
          <>
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-amber-100 text-warn">
              <Icon name="alert" className="size-8" />
            </div>
            <h1 className="mt-5 text-2xl font-extrabold">We are checking your payment</h1>
            <p className="mt-2 text-muted">The amount received did not match the invoice, so we are reviewing it. You will hear from us shortly. Reference {state.reference}.</p>
          </>
        ) : (
          <>
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-red-100 text-bad">
              <Icon name="x" className="size-8" strokeWidth={2.5} />
            </div>
            <h1 className="mt-5 text-2xl font-extrabold">Payment did not go through</h1>
            <p className="mt-2 text-muted">You have not been charged. You can try again from the invoice.</p>
            <Link href={state.invoiceLink} className="mt-6 block">
              <Button className="w-full">Back to invoice</Button>
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
