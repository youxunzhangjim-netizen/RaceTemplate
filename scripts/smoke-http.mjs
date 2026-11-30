import assert from 'node:assert/strict';

const base = new URL(process.argv[2] ?? 'http://localhost:5173');
if (!['localhost', '127.0.0.1', '[::1]'].includes(base.hostname)) {
  throw new Error('This smoke check creates a test guest and is restricted to localhost.');
}
const origin = base.origin;
async function request(path, options = {}) {
  return fetch(new URL(path, base), { ...options, signal: AbortSignal.timeout(15000) });
}
const health = await request('/api/health', { headers: { 'Sec-Fetch-Mode': 'navigate' } });
assert.equal(health.status, 200);
assert.match(health.headers.get('content-type') ?? '', /application\/json/);
assert.equal((await health.json()).mode, 'hackathon_demo');
console.log('PASS: API navigation returns JSON in demo mode.');

const payload = { payload: 'hello world edge engine', precision: 2 };
const anonymousAttempt = await request('/api/v1/engine/run', {
  method: 'POST', headers: { 'content-type': 'application/json', Origin: origin }, body: JSON.stringify(payload),
});
assert.equal(anonymousAttempt.status, 401);
console.log('PASS: Engine rejects requests without a guest session.');

const signin = await request('/api/auth/sign-in/anonymous', {
  method: 'POST', headers: { 'content-type': 'application/json', Origin: origin }, body: '{}',
});
assert.equal(signin.status, 200, `Guest sign-in failed (${signin.status}); check migration and auth origin.`);
const guest = await signin.json();
assert.equal(guest.user?.isAnonymous, true);
const cookie = signin.headers.getSetCookie().map((value) => value.split(';', 1)[0]).join('; ');
assert.ok(cookie, 'Sign-in did not establish a cookie.');
const session = await request('/api/auth/get-session', { headers: { Cookie: cookie } });
assert.equal(session.status, 200);
const sessionData = await session.json();
assert.equal(sessionData.user?.id, guest.user.id);
assert.equal(sessionData.user?.isAnonymous, true);
console.log('PASS: Real D1-backed guest session survives a separate HTTP request.');

const headers = { 'content-type': 'application/json', Origin: origin, Cookie: cookie };
const execution = await request('/api/v1/engine/run', { method: 'POST', headers, body: JSON.stringify(payload) });
assert.equal(execution.status, 200);
const output = await execution.json();
assert.equal(output.result.wordCount, 4);
assert.equal(output.result.normalizedLength, 23);
assert.equal(output.result.complexityScore, 21.45);
console.log('PASS: Authenticated engine result matches the reference calculation.');

const invalid = await request('/api/v1/engine/run', { method: 'POST', headers, body: JSON.stringify({ payload: '   ' }) });
assert.equal(invalid.status, 400);
const oversized = await request('/api/v1/engine/run', { method: 'POST', headers, body: JSON.stringify({ payload: 'x'.repeat(70000) }) });
assert.equal(oversized.status, 413);
console.log('PASS: Empty and oversized inputs are rejected.');

for (const path of ['/api/billing/checkout', '/api/webhooks/paddle']) {
  const result = await request(path, { method: 'POST', headers, body: '{}' });
  assert.equal(result.status, 503);
  assert.equal((await result.json()).code, 'COMMERCIAL_NOT_IMPLEMENTED');
}
console.log('PASS: Unfinished payment routes are unavailable.');

const signout = await request('/api/auth/sign-out', { method: 'POST', headers, body: '{}' });
assert.equal(signout.status, 200);
const revoked = await request('/api/v1/engine/run', { method: 'POST', headers, body: JSON.stringify(payload) });
assert.equal(revoked.status, 401);
console.log('PASS: Signed-out session no longer grants engine access.');
console.log('PASS: Local HTTP smoke checks completed; no external sponsor or payment call was made.');
