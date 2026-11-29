// Pure rules for browser error reports sent to /api/errors: who may send, what is kept.

export const ERROR_APPS = ['fina', 'logi', 'hodi', 'legi', 'navi', 'noda', 'cogi', 'mora', 'hub', 'cskills'] as const;
export const KEEP_DAYS = 14;

export type ErrorReport = { app: string; message: string; stack: string; path: string };

/** Pages of the owner's apps only: kyphan38.com and its subdomains, over https. */
export function allowedOrigin(origin: string | null): boolean {
  return !!origin && /^https:\/\/([a-z0-9-]+\.)?kyphan38\.com$/.test(origin);
}

const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.slice(0, n) : '');

/** A report with a known app and a message, cut to safe sizes; null when it is not one. */
export function parseReport(raw: string): ErrorReport | null {
  if (raw.length > 8_000) return null;
  let d: Record<string, unknown>;
  try {
    d = JSON.parse(raw);
  } catch {
    return null;
  }
  const app = clip(d.app, 20);
  const message = clip(d.message, 500).trim();
  if (!(ERROR_APPS as readonly string[]).includes(app) || !message) return null;
  // Keep the path only: query strings may hold ids.
  const path = clip(d.path, 300).split('?')[0].split('#')[0];
  return { app, message, stack: clip(d.stack, 2_000), path };
}

/** Same app, message and day share one document: repeats only raise a count. */
export function reportId(r: ErrorReport, now: number): string {
  const day = new Date(now + 7 * 3_600_000).toISOString().slice(0, 10);
  let h = 0;
  for (const c of `${r.app}|${r.message}|${day}`) h = (Math.imul(31, h) + c.charCodeAt(0)) | 0;
  return `${day}-${r.app}-${(h >>> 0).toString(36)}`;
}
