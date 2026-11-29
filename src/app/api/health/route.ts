import { NextResponse } from 'next/server';

import { verifyOwner } from '@/lib/costs/sources';
import { readErrors, readHealth } from '@/lib/health/sources';
import { summarize } from '@/lib/health/summary';

export const dynamic = 'force-dynamic';

// GitHub allows about 60 calls an hour without a token; one read costs ~30.
const TTL_MS = 30 * 60_000;
let cache: { at: number; body: unknown } | null = null;

export async function GET(req: Request) {
  if (!(await verifyOwner(req.headers.get('authorization')))) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const now = Date.now();
  const fresh = new URL(req.url).searchParams.has('fresh');
  if (!fresh && cache && now - cache.at < TTL_MS) return NextResponse.json(cache.body);
  const [inputs, errors] = await Promise.all([readHealth(), readErrors(now)]);
  const body = { rows: summarize(inputs), errors, fetchedAt: now };
  cache = { at: now, body };
  return NextResponse.json(body);
}
