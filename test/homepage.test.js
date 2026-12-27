import assert from 'node:assert/strict';
import test from 'node:test';
import { route } from '../src/routes.js';

test('lookup redirects to a shareable profile and preserves API discovery', async () => {
  const page = await route('GET', '/', 'text/html');
  assert.match(page.headers.get('content-type'), /text\/html/);
  assert.match(await page.text(), /name="username"/);
  const response = await route('GET', '/?username=%20ada.dev%20', 'text/html');
  assert.equal(response.status, 303);
  assert.equal(response.headers.get('location'), '/api/codechef/ada.dev');
  assert.equal((await route('GET', '/?username=%2F%2Fexample.org', 'text/html')).status, 400);
  const discovery = await route('GET', '/', 'application/json');
  assert.ok((await discovery.json()).endpoints.includes('/api/codechef/{username}'));
});

test('browser profile renders the chart safely and API clients receive JSON', async () => {
  const path = '/api/codechef/ada';
  const profile = { username: 'ada', name: 'A & B', rating: 1620, total_problems_solved: 0 };
  const contests = [
    { name: '</script><p>unsafe</p>', code: 'ONE', rating: 1560, rank: 14 },
    { name: 'Finals', code: 'TWO', rating: 1620, rank: 7 },
  ];
  const lookup = async () => ({ profile, contests });
  const page = await route('GET', path, 'text/html,application/xhtml+xml,*/*;q=0.8', lookup);
  assert.equal(page.headers.get('vary'), 'Accept');
  const body = await page.text();
  assert.match(body, /A &amp; B/);
  assert.match(body, /<canvas/);
  assert.match(body, /\+60/);
  assert.doesNotMatch(body, /<p>unsafe/);
  const series = JSON.parse(body.match(/class="series">(.+?)<\/script>/)[1]);
  assert.deepEqual(series.map(point => point.rating), [1560, 1620]);
  for (const accept of ['application/json', '*/*', 'text/html;q=0', undefined]) {
    const api = await route('GET', path, accept, lookup);
    assert.deepEqual(await api.json(), profile);
  }
  const raw = await route('GET', path + '?format=json', 'text/html', lookup);
  assert.deepEqual(await raw.json(), profile);
  const history = await route('GET', path + '/contests', 'text/html', lookup);
  assert.deepEqual((await history.json()).contests, contests);
});

test('no contest history and invalid input have usable HTML states', async () => {
  const page = await route('GET', '/api/codechef/learner', 'text/html', async () => ({
    profile: { username: 'learner', total_problems_solved: 0 }, contests: null,
  }));
  assert.match(await page.text(), /No rated contests/);
  const invalid = await route('GET', '/?username=%22%3E%3Cscript%3E', 'text/html');
  assert.equal(invalid.status, 400);
  assert.match(await invalid.text(), /&quot;&gt;&lt;script&gt;/);
});

test('renders only public titles, escapes problem data and keeps the published total', async () => {
  const page = await route('GET', '/api/codechef/ada', 'text/html', async () => ({
    profile: { username: 'ada', total_problems_solved: 3 },
    problems: [{ contest: 'Finals & Qualifiers', problems: ['A < B', '<script>alert(1)</script>'] }],
    submissions: { '2026-04-08': 7 },
  }));
  const body = await page.text();
  assert.match(body, /2 listed by CodeChef · 3 total solved/);
  assert.match(body, /Finals &amp; Qualifiers/);
  assert.match(body, /A &lt; B/);
  assert.doesNotMatch(body, /<script>alert/);
  assert.match(body, /id="daily-counts">\{"2026-04-08":7\}/);
});
