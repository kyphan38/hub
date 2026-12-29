import 'server-only';

import { getFirestore } from 'firebase-admin/firestore';

import { adminApp } from '@/lib/costs/sources';
import type { AppInput, CiRun, Deploy, Probe } from '@/lib/health/summary';

// Apps on the health page. live: URLs checked from the server and the codes that are fine.
const APPS: { app: string; url: string | null; repo: string | null; live: { path: string; want: number[] }[] }[] = [
  ...['fina', 'logi', 'cogi'].map((a) => ({
    app: a, url: `https://${a}.kyphan38.com`, repo: a,
    live: [{ path: '/', want: [307] }, { path: '/__/auth/handler?apiKey=check', want: [200] }],
  })),
  ...['hodi', 'legi', 'navi', 'noda', 'mora'].map((a) => ({
    app: a, url: `https://${a}.kyphan38.com`, repo: a,
    live: [{ path: '/', want: [200] }, { path: '/__/auth/handler?apiKey=check', want: [200] }],
  })),
  { app: 'hub', url: 'https://hub.kyphan38.com', repo: 'hub', live: [{ path: '/', want: [200] }, { path: '/__/auth/handler?apiKey=check', want: [200] }, { path: '/api/costs', want: [401] }] },
  { app: 'cskills', url: 'https://cskills.kyphan38.com', repo: 'cskills', live: [{ path: '/', want: [200] }] },
  { app: 'arca', url: 'https://arca.kyphan38.com', repo: null, live: [{ path: '/', want: [200] }] },
  { app: '_shared', url: null, repo: '_shared', live: [] },
];

const GH = 'https://api.github.com/repos/kyphan38';

async function gh<T>(path: string): Promise<T> {
  const headers: Record<string, string> = { accept: 'application/vnd.github+json', 'user-agent': 'hub-health' };
  // Optional read-only token: without it GitHub allows about 60 calls an hour.
  if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(`${GH}/${path}`, { headers, signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`github ${res.status}`);
  return res.json() as Promise<T>;
}

async function ci(repo: string | null): Promise<CiRun | 'error'> {
  if (!repo) return null;
  try {
    const d = await gh<{ workflow_runs: { status: string; conclusion: string | null; head_sha: string; display_title: string; created_at: string }[] }>(
      `${repo}/actions/runs?branch=main&event=push&per_page=1`,
    );
    const r = d.workflow_runs[0];
    return r ? { status: r.status, conclusion: r.conclusion, sha: r.head_sha.slice(0, 7), title: r.display_title, at: r.created_at } : null;
  } catch {
    return 'error';
  }
}

async function deploy(repo: string | null, hasUrl: boolean): Promise<Deploy | 'error'> {
  if (!repo || !hasUrl) return null;
  try {
    const [d] = await gh<{ sha: string; created_at: string; statuses_url: string }[]>(`${repo}/deployments?environment=Production&per_page=1`);
    if (!d) return null;
    const [s] = await gh<{ state: string }[]>(d.statuses_url.replace(`${GH}/`, '') + '?per_page=1');
    return { state: s?.state ?? null, sha: d.sha.slice(0, 7), at: d.created_at };
  } catch {
    return 'error';
  }
}

async function probe(url: string, want: number[]): Promise<Probe> {
  try {
    const res = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(10_000), cache: 'no-store' });
    const p: Probe = { url, got: res.status, want };
    if (url.includes('/__/auth/') && res.status === 200) p.body = /firebase|gapi/i.test(await res.text()) ? 'firebase' : 'other';
    return p;
  } catch {
    return { url, got: 0, want };
  }
}

export async function readHealth(): Promise<AppInput[]> {
  return Promise.all(
    APPS.map(async (a) => ({
      app: a.app,
      url: a.url,
      ci: await ci(a.repo),
      deploy: await deploy(a.repo, a.url !== null),
      probes: a.url ? await Promise.all(a.live.map((l) => probe(a.url + l.path, l.want))) : [],
    })),
  );
}

export type ErrorRow = { app: string; message: string; path: string; count: number; last: number };

/** Browser errors of the last 7 days, newest first (at most 30). */
export async function readErrors(now: number): Promise<ErrorRow[] | null> {
  try {
    const db = getFirestore(adminApp('hub', process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!));
    const snap = await db.collection('errors').where('last', '>=', now - 7 * 86_400_000).orderBy('last', 'desc').limit(30).get();
    return snap.docs.map((d) => {
      const x = d.data();
      return { app: String(x.app), message: String(x.message), path: String(x.path ?? ''), count: Number(x.count) || 1, last: Number(x.last) };
    });
  } catch {
    return null;
  }
}
