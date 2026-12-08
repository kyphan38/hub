'use client';

import { useSyncExternalStore } from 'react';

import { THEMES, themeStore, type Theme } from '@/lib/theme';
import s from './shell.module.css';

export default function ThemeSwitch() {
  const theme = useSyncExternalStore(themeStore.subscribe, themeStore.get, themeStore.getServer);

  function pick(t: Theme) {
    themeStore.set(t);
  }

  return (
    <span className={s.theme} role="group" aria-label="Theme">
      {THEMES.map((t, i) => (
        <span key={t}>
          {i > 0 && <span aria-hidden="true"> · </span>}
          <button type="button" onClick={() => pick(t)} aria-pressed={theme === t} className={theme === t ? s.on : ''}>
            {t}
          </button>
        </span>
      ))}
    </span>
  );
}
