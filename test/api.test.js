import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { createLookup, fetchProfile } from '../src/codechef.js';
import { createApi } from '../src/http.js';
import { ApiError } from '../src/profile.js';

test('follows renamed profiles over HTTPS and returns the canonical handle', async () => {
  const calls = [];
  const data = await fetchProfile('oldname', async (url, options) => {
    assert.equal(options.redirect, 'manual');
    calls.push(url.href);
    if (calls.length === 1) return Response.redirect('http://www.codechef.com/users/new.name', 301);
    return new Response('<div class="user-details-container"><span class="m-username--link">new.name</span></div>',
      { headers: { 'Content-Type': 'text/html' } });
  });
  assert.deepEqual(calls, ['https://www.codechef.com/users/oldname', 'https://www.codechef.com/users/new.name']);
  assert.equal(data.profile.username, 'new.name');
});

test('distinguishes unknown users, upstream errors, busy servers and timeouts', async () => {
  const cases = [
    [() => Response.redirect('https://www.codechef.com/', 302), 404],
    [() => new Response(null, { status: 404 }), 404],
    [() => Response.redirect('https://example.org/users/demo', 302), 502],
    [() => Response.redirect('https://www.codechef.com/user/login', 302), 502],
    [() => new Response(null, { status: 429 }), 503],
    [() => { throw new DOMException('Timed out', 'TimeoutError'); }, 504],
  ];
  for (const [reply, status] of cases) {
    await assert.rejects(fetchProfile('demo', reply), { status });
  }
});

test('shares concurrent requests, refreshes expired results and retries failures', async () => {
  let calls = 0;
  let time = 0;
  const lookup = createLookup(async () => {
    calls++;
    if (calls === 2) throw new Error('temporary');
    return calls;
  }, () => time);
  assert.deepEqual(await Promise.all([lookup('Ada'), lookup('ada')]), [1, 1]);
  time = 299999;
  assert.equal(await lookup('ada'), 1);
  time++;
  await assert.rejects(lookup('Ada'), /temporary/);
  assert.equal(await lookup('ada'), 3);
});

test('serves profile, contests, problems, health and JSON errors over HTTP', async t => {
  let calls = 0;
  const server = createApi(async handle => {
    calls++;
    if (handle === 'unknown') throw new ApiError(404, 'user_not_found', 'Unknown user.');
    return { profile: { username: handle, rating: 1800, total_problems_solved: 0 },
      contests: [], problems: [] };
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port;
  for (const path of ['/api/codechef/%2F', '/api/codechef/%zz', '/api/codechef/' + 'a'.repeat(65)]) {
    const response = await fetch(base + path);
    assert.equal(response.status, 400);
    assert.equal((await response.json()).error.code, 'invalid_username');
  }
  assert.equal((await fetch(base + '/api/codechef/ada', { method: 'POST' })).status, 405);
  assert.equal((await fetch(base + '/health').then(r => r.json())).status, 'ok');
  assert.equal(calls, 0);
  const profile = await fetch(base + '/api/codechef/ada');
  assert.equal(profile.headers.get('Access-Control-Allow-Origin'), '*');
  assert.equal((await profile.json()).rating, 1800);
  assert.deepEqual(await fetch(base + '/api/codechef/ada/contests').then(r => r.json()), {
    username: 'ada', contests: [],
  });
  assert.deepEqual(await fetch(base + '/api/codechef/ada/problems').then(r => r.json()), {
    username: 'ada', total_problems_solved: 0, by_contest: [],
  });
  assert.equal((await fetch(base + '/api/codechef/unknown')).status, 404);
  assert.equal((await fetch(base + '/foo')).status, 404);
});
