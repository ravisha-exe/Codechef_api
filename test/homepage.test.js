import assert from 'node:assert/strict';
import test from 'node:test';
import { route } from '../src/routes.js';

test('browser form opens the public JSON endpoint and preserves API discovery', async () => {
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
