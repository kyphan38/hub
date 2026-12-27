'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';

import { auth } from '@/lib/firebase';
import { clearKept } from '@/shared/data/kept';
import { useKept } from '@/shared/data/useKept';

/**
 * Data only the owner may see, loaded on every visit from `/api/{name}`. The last
 * answer shows until the new one is in. `user` is undefined until auth has answered.
 */
export function useOwnerData<T>(name: 'costs' | 'health' | 'today') {
  const [user, setUser] = useState<User | null | undefined>(() => auth.currentUser ?? undefined);
  const [data, setData] = useKept<T | null>(user ? `${user.uid}|${name}` : null, null);
  const [error, setError] = useState<string | null>(null);
  const lastRun = useRef(0);

  const load = useCallback(async (fresh = false) => {
    const who = auth.currentUser;
    if (!who) return;
    const run = ++lastRun.current;
    // A newer load started, or the user changed: drop this answer.
    const old = () => run !== lastRun.current || auth.currentUser?.uid !== who.uid;
    setError(null);
    try {
      const token = await who.getIdToken();
      const res = await fetch(`/api/${name}${fresh ? '?fresh=1' : ''}`, { headers: { authorization: `Bearer ${token}` } });
      if (old()) return;
      if (res.status === 401) {
        setData(null);
        setError(`This account cannot see ${name}.`);
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      const next = (await res.json()) as T;
      if (!old()) setData(next);
    } catch {
      if (!old()) setError(`Could not load ${name}. Try again.`);
    }
  }, [name, setData]);

  useEffect(() => onAuthStateChanged(auth, (next) => {
    if (!next) {
      clearKept();
      setError(null);
    }
    setUser(next);
  }), []);

  useEffect(() => {
    // Inside an async callback, not the effect body (eslint set-state-in-effect).
    if (user) void (async () => load())();
  }, [user, load]);

  return { user, data, error, setError, load };
}
