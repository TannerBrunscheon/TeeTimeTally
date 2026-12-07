#!/usr/bin/env node
/**
 * Automated live environment smoke test for TeeTimeTally (local Docker Compose or Railway test/prod).
 * Usage:
 *   node scripts/smoke-test.mjs [baseUrl]
 *
 * Examples:
 *   node scripts/smoke-test.mjs https://teetimetallytest.up.railway.app
 *   node scripts/smoke-test.mjs http://127.0.0.1:8080
 */
import assert from 'node:assert/strict';

const args = process.argv.slice(2);
const baseUrl = (args.find((a) => !a.startsWith('--')) ?? 'https://teetimetallytest.up.railway.app').replace(/\/+$/, '');

let passed = 0;
let failed = 0;

async function check(name, fn) {
  try {
    const detail = await fn();
    passed += 1;
    console.log(`PASS  ${name}${detail ? ` — ${detail}` : ''}`);
  } catch (err) {
    failed += 1;
    console.error(`FAIL  ${name} — ${err instanceof Error ? err.message : String(err)}`);
  }
}

console.log(`Running TeeTimeTally smoke suite against: ${baseUrl}\n`);

await check('SPA / serves index.html', async () => {
  const res = await fetch(`${baseUrl}/`);
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.ok(html.includes('id="app"'), 'Missing #app root element');
  return '200 OK';
});

await check('SPA history fallback (/groups) serves index.html', async () => {
  const res = await fetch(`${baseUrl}/groups`);
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.ok(html.includes('id="app"'), 'Missing #app root element on SPA fallback route');
  return '200 OK';
});

await check('GET /api/health reports connected Postgres', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, 'healthy');
  assert.equal(body.service, 'TeeTimeTally.API');
  assert.equal(body.database, 'connected');
  return `status=${body.status}, db=${body.database}${body.commitSha ? `, sha=${body.commitSha.slice(0, 7)}` : ''}`;
});

for (const route of ['/api/golfers/me', '/api/groups', '/api/courses', '/api/rounds/open', '/api/admin/golfers']) {
  await check(`Unauthenticated GET ${route} returns 401`, async () => {
    const res = await fetch(`${baseUrl}${route}`, { redirect: 'manual' });
    assert.equal(res.status, 401, `Expected 401 on ${route}, got ${res.status}`);
    return '401 Unauthorized';
  });
}

await check('Unauthenticated POST /api/courses returns 401', async () => {
  const res = await fetch(`${baseUrl}/api/courses`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Smoke Course', cthHoleNumber: 7 }),
    redirect: 'manual',
  });
  assert.equal(res.status, 401, `Expected 401 on POST /api/courses, got ${res.status}`);
  return '401 Unauthorized';
});

console.log(`\nSummary: ${passed} passed, ${failed} failed.`);
if (failed > 0) {
  process.exit(1);
}
