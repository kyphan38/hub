'use client';

import { useEffect, useState, type ComponentType } from 'react';
import { signOut } from 'firebase/auth';

import Nav from '@/components/Nav';
import shell from '@/components/shell.module.css';
import { auth, finishRedirect, signIn } from '@/lib/firebase';
import { useOwnerData } from '@/lib/useOwnerData';

type ViewProps<T> = { data: T; onRefresh: () => void; onSignOut: () => void };

/** A page only the owner may see: sign-in, loading, error, then the view. */
export default function OwnerPage<T>({ place, styles: s, View }: {
  place: 'costs' | 'health';
  styles: Record<string, string>;
  View: ComponentType<ViewProps<T>>;
}) {
  const { user, data, error, setError, load } = useOwnerData<T>(place);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    finishRedirect();
  }, []);

  // Auth has not answered: keep the nav on screen and say nothing yet.
  if (user === undefined) {
    return (
      <div className={shell.wrap}>
        <Nav current={place} />
      </div>
    );
  }

  if (!user) {
    return (
      <main className={s.login}>
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element -- static SVG */}
          <img src="/branding/hub-icon.svg" alt="" width={40} height={40} />
          <h1 className={s.title} style={{ marginTop: 14 }}>{place}</h1>
        </div>
        <button
          type="button"
          className={s.loginBtn}
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            setError(null);
            try {
              await signIn();
            } catch {
              setError('Sign-in failed. Try again.');
            } finally {
              setBusy(false);
            }
          }}
        >
          {busy ? 'Signing in…' : 'Continue with Google'}
        </button>
        {error && <p role="alert" className={s.note}>{error}</p>}
      </main>
    );
  }

  if (!data) {
    return (
      <div className={shell.wrap}>
        <Nav current={place} right={error ? <button type="button" onClick={() => void signOut(auth)}>sign out</button> : undefined} />
        <p className={s.empty}>{error ?? 'Loading…'}</p>
      </div>
    );
  }

  return (
    <>
      {error && <p role="alert" className={s.note} style={{ textAlign: 'center' }}>{error}</p>}
      <View data={data} onRefresh={() => void load(true)} onSignOut={() => void signOut(auth)} />
    </>
  );
}
