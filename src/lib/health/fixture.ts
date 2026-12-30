// Sample data for the dev-only /health/preview page.

import type { ErrorRow } from './sources';
import { summarize, type AppInput, type Row } from './summary';

export function previewData(): { rows: Row[]; errors: ErrorRow[]; fetchedAt: number } {
  const now = Date.now();
  const min = (m: number) => new Date(now - m * 60_000).toISOString();

  const inputs: AppInput[] = [
    {
      app: 'fina',
      url: 'https://fina.kyphan38.com',
      ci: { status: 'completed', conclusion: 'success', sha: 'a1b2c3d', title: 'fix: budget roll', at: min(18) },
      deploy: { state: 'success', sha: 'a1b2c3d', at: min(15) },
      probes: [
        { url: 'https://fina.kyphan38.com/', got: 307, want: [307] },
        { url: 'https://fina.kyphan38.com/__/auth/handler?apiKey=check', got: 200, want: [200], body: 'firebase' },
      ],
    },
    {
      app: 'logi',
      url: 'https://logi.kyphan38.com',
      ci: { status: 'completed', conclusion: 'failure', sha: 'b2c3d4e', title: 'test: timer edge', at: min(42) },
      deploy: { state: 'success', sha: 'b1c2d3e', at: min(300) },
      probes: [
        { url: 'https://logi.kyphan38.com/', got: 307, want: [307] },
        { url: 'https://logi.kyphan38.com/__/auth/handler?apiKey=check', got: 200, want: [200], body: 'firebase' },
      ],
    },
    {
      app: 'cogi',
      url: 'https://cogi.kyphan38.com',
      ci: { status: 'completed', conclusion: 'success', sha: 'c3d4e5f', title: 'feat: prompt tune', at: min(4) },
      deploy: { state: 'in_progress', sha: 'c3d4e5f', at: min(3) },
      probes: [
        { url: 'https://cogi.kyphan38.com/', got: 307, want: [307] },
        { url: 'https://cogi.kyphan38.com/__/auth/handler?apiKey=check', got: 200, want: [200], body: 'firebase' },
      ],
    },
    {
      app: 'hub',
      url: 'https://hub.kyphan38.com',
      ci: { status: 'completed', conclusion: 'success', sha: 'd4e5f6a', title: 'chore: clean', at: min(120) },
      deploy: { state: 'success', sha: 'd4e5f6a', at: min(115) },
      probes: [
        { url: 'https://hub.kyphan38.com/', got: 500, want: [200] },
        { url: 'https://hub.kyphan38.com/__/auth/handler?apiKey=check', got: 200, want: [200], body: 'other' },
        { url: 'https://hub.kyphan38.com/api/costs', got: 401, want: [401] },
      ],
    },
    {
      app: 'navi',
      url: 'https://navi.kyphan38.com',
      ci: 'error',
      deploy: { state: 'success', sha: 'e5f6a7b', at: min(480) },
      probes: [{ url: 'https://navi.kyphan38.com/', got: 200, want: [200] }],
    },
    {
      app: '_shared',
      url: null,
      ci: { status: 'completed', conclusion: 'success', sha: 'f6a7b8c', title: 'fix: auth hook', at: min(2880) },
      deploy: null,
      probes: [],
    },
  ];

  const errors: ErrorRow[] = [
    {
      app: 'hub',
      message: "TypeError: Cannot read properties of undefined (reading 'status') in HealthView refresh handler",
      path: '/health',
      count: 4,
      last: now - 14 * 60_000,
    },
    {
      app: 'fina',
      message: 'FirebaseError: Missing or insufficient permissions on /users/uid/months/2026-11',
      path: '/months/2026-11',
      count: 1,
      last: now - 180 * 60_000,
    },
    {
      app: 'cogi',
      message: 'AbortError: The user aborted a request while streaming the explanation response',
      path: '/practice/daily',
      count: 2,
      last: now - 2880 * 60_000,
    },
  ];

  return { rows: summarize(inputs), errors, fetchedAt: now - 2 * 60_000 };
}
