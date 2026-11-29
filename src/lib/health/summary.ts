// Pure health logic for the /health page: one row per app from CI, deploy and live checks.

export type Level = 'ok' | 'warn' | 'fail' | 'unknown';

export type CiRun = { status: string; conclusion: string | null; sha: string; title: string; at: string } | null;
export type Deploy = { state: string | null; sha: string; at: string } | null;
export type Probe = { url: string; got: number; want: number[]; body?: 'firebase' | 'other' };

export type AppInput = { app: string; url: string | null; ci: CiRun | 'error'; deploy: Deploy | 'error'; probes: Probe[] };

export type Row = {
  app: string;
  url: string | null;
  level: Level;
  ci: { level: Level; word: string; at?: string; title?: string };
  deploy: { level: Level; word: string; at?: string };
  live: { level: Level; word: string; failed: string[] };
};

const WORST: Level[] = ['fail', 'warn', 'unknown', 'ok'];

export function worst(levels: Level[]): Level {
  return WORST.find((l) => levels.includes(l)) ?? 'ok';
}

export function ciCell(ci: CiRun | 'error'): Row['ci'] {
  if (ci === 'error') return { level: 'unknown', word: '?' };
  if (!ci) return { level: 'unknown', word: 'no CI' };
  if (ci.status !== 'completed') return { level: 'warn', word: 'running', at: ci.at, title: ci.title };
  if (ci.conclusion === 'success') return { level: 'ok', word: 'green', at: ci.at, title: ci.title };
  return { level: 'fail', word: ci.conclusion ?? 'failed', at: ci.at, title: ci.title };
}

export function deployCell(d: Deploy | 'error'): Row['deploy'] {
  if (d === 'error') return { level: 'unknown', word: '?' };
  if (!d) return { level: 'unknown', word: 'no deploys' };
  if (d.state === 'success') return { level: 'ok', word: 'live', at: d.at };
  if (d.state === 'pending' || d.state === 'in_progress' || d.state === 'queued') return { level: 'warn', word: 'building', at: d.at };
  return { level: 'fail', word: d.state ?? 'unknown', at: d.at };
}

export function liveCell(probes: Probe[]): Row['live'] {
  if (probes.length === 0) return { level: 'unknown', word: 'not checked', failed: [] };
  const failed = probes
    .filter((p) => !p.want.includes(p.got) || (p.url.includes('/__/auth/') && p.got === 200 && p.body !== 'firebase'))
    .map((p) => `${new URL(p.url).pathname} ${p.got}`);
  return failed.length ? { level: 'fail', word: `${failed.length} failing`, failed } : { level: 'ok', word: 'up', failed };
}

export function summarize(inputs: AppInput[]): Row[] {
  return inputs.map((a) => {
    const ci = ciCell(a.ci);
    const deploy = deployCell(a.deploy);
    const live = liveCell(a.probes);
    return { app: a.app, url: a.url, level: worst([ci.level, deploy.level, live.level]), ci, deploy, live };
  });
}

/** "5 min ago", "3 h ago", "2 d ago". */
export function ago(iso: string | undefined, now: number): string {
  if (!iso) return '';
  const min = Math.max(0, Math.round((now - Date.parse(iso)) / 60000));
  if (min < 60) return `${min} min ago`;
  if (min < 48 * 60) return `${Math.round(min / 60)} h ago`;
  return `${Math.round(min / 1440)} d ago`;
}
