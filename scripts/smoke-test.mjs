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

await check('GET /healthz returns 200 ok', async () => {
  const res = await fetch(`${baseUrl}/healthz`);
  assert.equal(res.status, 200);
  const text = (await res.text()).trim();
  assert.equal(text, 'ok');
  return '200 OK (ok)';
});

await check('GET /version.json returns no-store commit metadata', async () => {
  const res = await fetch(`${baseUrl}/version.json`);
  assert.equal(res.status, 200);
  const cacheControl = res.headers.get('cache-control') ?? '';
  assert.ok(cacheControl.includes('no-store'), `Expected no-store Cache-Control, got "${cacheControl}"`);
  const body = await res.json();
  assert.ok(typeof body.commitSha === 'string' && body.commitSha.length > 0, 'Missing commitSha');
  return `commitSha=${body.commitSha}`;
});

await check('SPA / serves index.html with security and no-cache headers', async () => {
  const res = await fetch(`${baseUrl}/`);
  assert.equal(res.status, 200);
  const csp = res.headers.get('content-security-policy') ?? '';
  assert.ok(csp.includes("default-src 'self'"), `Missing default-src 'self' in CSP: "${csp}"`);
  assert.ok(csp.includes("frame-ancestors 'none'"), `Missing frame-ancestors 'none' in CSP: "${csp}"`);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(res.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
  assert.equal(res.headers.get('x-frame-options'), 'DENY');
  const cacheControl = res.headers.get('cache-control') ?? '';
  assert.ok(cacheControl.includes('no-cache'), `Expected no-cache Cache-Control on /, got "${cacheControl}"`);
  const html = await res.text();
  assert.ok(html.includes('id="app"'), 'Missing #app root element');
  return '200 OK + CSP/security/no-cache';
});

await check('SPA history fallback (/groups) serves index.html with no-cache', async () => {
  const res = await fetch(`${baseUrl}/groups`);
  assert.equal(res.status, 200);
  const cacheControl = res.headers.get('cache-control') ?? '';
  assert.ok(cacheControl.includes('no-cache'), `Expected no-cache Cache-Control on /groups, got "${cacheControl}"`);
  const html = await res.text();
  assert.ok(html.includes('id="app"'), 'Missing #app root element on SPA fallback route');
  return '200 OK + no-cache';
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
