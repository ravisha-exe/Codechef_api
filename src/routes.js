import { ApiError, validHandle } from './profile.js';
import { homepage } from './homepage.js';

const headers = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' };
const endpoints = ['/health', '/api/codechef/{username}', '/api/codechef/{username}/contests',
  '/api/codechef/{username}/problems'];

function json(value, status = 200, extraHeaders = {}) {
  return Response.json(value, { status, headers: { ...headers, ...extraHeaders } });
}

function checkUsername(value) {
  if (!validHandle(value)) throw new ApiError(400, 'invalid_username', 'Invalid CodeChef handle.');
  return value;
}

export async function route(method, target, accept, lookup) {
  try {
    if (method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: { ...headers, 'Access-Control-Allow-Methods': 'GET, OPTIONS' } });
    }
    if (method !== 'GET') {
      return json({ error: { code: 'method_not_allowed', message: 'Use GET to read this resource.' } },
        405, { Allow: 'GET, OPTIONS' });
    }
    const [path, query] = target.split('?', 2);
    if (path === '/') {
      const input = new URLSearchParams(query).get('username');
      if (input !== null) {
        const username = checkUsername(input.trim());
        return new Response(null, { status: 303, headers: { ...headers, Location: '/api/codechef/' + username } });
      }
      if (accept?.includes('text/html')) {
        return new Response(homepage, { headers: { ...headers, 'Content-Type': 'text/html; charset=utf-8', Vary: 'Accept' } });
      }
      return json({ endpoints }, 200, { Vary: 'Accept' });
    }
    if (path === '/health') return json({ status: 'ok' });
    const match = /^\/api\/codechef\/([^/]+)(?:\/(contests|problems))?\/?$/.exec(path);
    if (!match) throw new ApiError(404, 'route_not_found', 'Unknown endpoint.');
    let handle;
    try {
      handle = decodeURIComponent(match[1]);
    } catch {
      handle = '';
    }
    const data = await lookup(checkUsername(handle));
    const { username, total_problems_solved } = data.profile;
    if (match[2] === 'contests') return json({ username, contests: data.contests });
    if (match[2] === 'problems') return json({ username, total_problems_solved, by_contest: data.problems });
    return json(data.profile);
  } catch (error) {
    if (!(error instanceof ApiError)) console.error(error);
    const failure = error instanceof ApiError ? error
      : new ApiError(500, 'internal_error', 'Could not complete the request.');
    return json({ error: { code: failure.code, message: failure.message } }, failure.status);
  }
}
