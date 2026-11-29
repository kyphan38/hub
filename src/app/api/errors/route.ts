import { NextResponse } from 'next/server';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';

import { adminApp } from '@/lib/costs/sources';
import { allowedOrigin, KEEP_DAYS, parseReport, reportId } from '@/lib/errors/report';

export const dynamic = 'force-dynamic';

// Per server instance: a page stuck in an error loop cannot flood Firestore.
const LIMIT_PER_MIN = 30;
let windowStart = 0;
let windowCount = 0;

/** Browser error reports from the apps (navigator.sendBeacon, text/plain, no reply needed). */
export async function POST(req: Request) {
  if (!allowedOrigin(req.headers.get('origin'))) return new NextResponse(null, { status: 403 });
  const now = Date.now();
  if (now - windowStart > 60_000) {
    windowStart = now;
    windowCount = 0;
  }
  if (++windowCount > LIMIT_PER_MIN) return new NextResponse(null, { status: 429 });

  const report = parseReport(await req.text());
  if (!report) return new NextResponse(null, { status: 400 });

  const db = getFirestore(adminApp('hub', process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!));
  await db
    .collection('errors')
    .doc(reportId(report, now))
    .set(
      {
        ...report,
        count: FieldValue.increment(1),
        last: now,
        // Firestore TTL deletes the document after this time.
        expireAt: new Date(now + KEEP_DAYS * 86_400_000),
      },
      { merge: true },
    );
  return new NextResponse(null, { status: 204 });
}
