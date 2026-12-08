'use client';

// Error boundary for the app routes. One screen crash keeps the root layout alive.
// Next 16 passes `retry` (re-fetch and re-render), not `reset`.

import { useEffect } from 'react';
import { reportError } from '@/shared/errors/reportErrors';

export default function AppError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    // Only log error name, message and digest - never user data or uid.
    console.error('[hub] screen crashed:', error.name, error.message, error.digest ?? '');
    reportError('hub', error);
  }, [error]);

  return (
    <div
      style={{
        maxWidth: 448,
        margin: '48px auto',
        padding: 16,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 12,
        borderRadius: 6,
        border: '1px solid var(--line-strong)',
        background: 'var(--surface)',
      }}
    >
      <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: 'var(--ink)' }}>
        This screen stopped working
      </h2>
      <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>
        Your data is safe.
      </p>
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          type="button"
          onClick={() => retry()}
          style={{
            padding: '8px 16px',
            borderRadius: 6,
            background: 'var(--ink)',
            color: 'var(--bg)',
            fontSize: 14,
          }}
        >
          Try again
        </button>
        <button
          type="button"
          onClick={() => window.location.reload()}
          style={{
            padding: '8px 16px',
            borderRadius: 6,
            border: '1px solid var(--line)',
            color: 'var(--muted)',
            fontSize: 14,
          }}
        >
          Reload app
        </button>
      </div>
    </div>
  );
}
