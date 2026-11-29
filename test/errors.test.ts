import { test } from 'node:test';
import assert from 'node:assert/strict';

import { allowedOrigin, parseReport, reportId } from '../src/lib/errors/report.ts';

test('only the owner apps may send', () => {
  assert.equal(allowedOrigin('https://fina.kyphan38.com'), true);
  assert.equal(allowedOrigin('https://kyphan38.com'), true);
  assert.equal(allowedOrigin('http://fina.kyphan38.com'), false);
  assert.equal(allowedOrigin('https://kyphan38.com.evil.io'), false);
  assert.equal(allowedOrigin(null), false);
});

test('reports are checked and cut', () => {
  assert.equal(parseReport('not json'), null);
  assert.equal(parseReport(JSON.stringify({ app: 'nope', message: 'x' })), null);
  assert.equal(parseReport(JSON.stringify({ app: 'fina', message: '  ' })), null);
  const r = parseReport(JSON.stringify({ app: 'fina', message: 'm'.repeat(900), stack: 's', path: '/log?id=secret#x' }));
  assert.equal(r?.message.length, 500);
  assert.equal(r?.path, '/log');
  assert.equal(parseReport('x'.repeat(9_000)), null);
});

test('same error on the same day shares an id', () => {
  const r = { app: 'fina', message: 'boom', stack: '', path: '/' };
  const day = Date.parse('2026-11-29T03:00:00Z');
  assert.equal(reportId(r, day), reportId({ ...r, path: '/other' }, day + 3_600_000));
  assert.notEqual(reportId(r, day), reportId(r, day + 86_400_000));
  assert.match(reportId(r, day), /^2026-11-29-fina-/);
});
