import { test } from 'node:test';
import assert from 'node:assert/strict';

import { ago, ciCell, deployCell, liveCell, summarize, worst } from '../src/lib/health/summary.ts';

test('worst level wins', () => {
  assert.equal(worst(['ok', 'warn', 'ok']), 'warn');
  assert.equal(worst(['ok', 'unknown', 'fail']), 'fail');
  assert.equal(worst(['ok']), 'ok');
});

test('CI and deploy cells', () => {
  assert.equal(ciCell({ status: 'completed', conclusion: 'success', sha: 'a', title: 't', at: 'x' }).word, 'green');
  assert.equal(ciCell({ status: 'completed', conclusion: 'failure', sha: 'a', title: 't', at: 'x' }).level, 'fail');
  assert.equal(ciCell({ status: 'in_progress', conclusion: null, sha: 'a', title: 't', at: 'x' }).word, 'running');
  assert.equal(ciCell('error').word, '?');
  assert.equal(deployCell({ state: 'success', sha: 'a', at: 'x' }).word, 'live');
  assert.equal(deployCell({ state: 'failure', sha: 'a', at: 'x' }).level, 'fail');
  assert.equal(deployCell(null).word, 'no deploys');
});

test('live checks: status codes and the sign-in page', () => {
  const ok = liveCell([
    { url: 'https://fina.kyphan38.com/', got: 307, want: [200, 307] },
    { url: 'https://fina.kyphan38.com/__/auth/handler?apiKey=check', got: 200, want: [200], body: 'firebase' },
  ]);
  assert.equal(ok.word, 'up');
  const bad = liveCell([{ url: 'https://fina.kyphan38.com/__/auth/handler?apiKey=check', got: 200, want: [200], body: 'other' }]);
  assert.equal(bad.level, 'fail');
  assert.deepEqual(bad.failed, ['/__/auth/handler 200']);
});

test('a row takes the worst cell', () => {
  const [row] = summarize([
    { app: 'fina', url: 'https://fina.kyphan38.com', ci: { status: 'completed', conclusion: 'success', sha: 'a', title: 't', at: 'x' }, deploy: { state: 'success', sha: 'a', at: 'x' }, probes: [{ url: 'https://fina.kyphan38.com/', got: 500, want: [200] }] },
  ]);
  assert.equal(row.level, 'fail');
});

test('time ago', () => {
  const now = Date.parse('2026-11-29T10:00:00Z');
  assert.equal(ago('2026-11-29T09:55:00Z', now), '5 min ago');
  assert.equal(ago('2026-11-29T07:00:00Z', now), '3 h ago');
  assert.equal(ago('2026-11-25T10:00:00Z', now), '4 d ago');
  assert.equal(ago(undefined, now), '');
});
