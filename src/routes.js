import { ApiError, validHandle } from './profile.js';
import { lookupPage, dashboard } from './homepage.js';
import { resolveSolved } from './solved.js';

const headers = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store', Vary: 'Accept' };
const endpoints = ['/health', '/api/codechef/{username}', '/api/codechef/{username}/contests',
  '/api/codechef/{username}/problems'];

function json(value, status = 200, extraHeaders = {}) {
  return Response.json(value, { status, headers: { ...headers, ...extraHeaders } });
}

function html(page, status = 200) {
  return new Response(page, {
    status,
    headers: { ...headers, 'Content-Type': 'text/html; charset=utf-8', 'X-Content-Type-Options': 'nosniff' },
  });
}

function checkUsername(value) {
  if (!validHandle(value)) throw new ApiError(400, 'invalid_username', 'Invalid CodeChef handle.');
  return value;
}

export async function route(method, target, accept, lookup, solved = resolveSolved) {
  const [path, query] = target.split('?', 2);
  const params = new URLSearchParams(query);
  const browser = params.get('format') !== 'json' &&
    accept?.split(',').some(type => type.trim().split(';')[0].toLowerCase() === 'text/html' &&
      !/;\s*q=0(?:\.0*)?\s*(?:;|$)/i.test(type));
  let showPage = browser && path === '/';
  let input = '';
  try {
    if (method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: { ...headers, 'Access-Control-Allow-Methods': 'GET, OPTIONS' } });
    }
    if (method !== 'GET') {
      return json({ error: { code: 'method_not_allowed', message: 'Use GET to read this resource.' } },
        405, { Allow: 'GET, OPTIONS' });
    }
    if (path === '/') {
      if (params.has('username')) {
        input = params.get('username').trim();
        const format = params.get('format') === 'json' ? '?format=json' : '';
        const location = '/api/codechef/' + checkUsername(input) + format;
        return new Response(null, { status: 303, headers: { ...headers, Location: location } });
      }
      return browser ? html(lookupPage()) : json({ endpoints });
    }
    if (path === '/health') return json({ status: 'ok' });
    const match = /^\/api\/codechef\/([^/]+)(?:\/(contests|problems|problem-details))?\/?$/.exec(path);
    if (!match) throw new ApiError(404, 'route_not_found', 'Unknown endpoint.');
    showPage = browser && !match[2];
    try {
      input = decodeURIComponent(match[1]);
    } catch {
      input = '';
    }
    const data = await lookup(checkUsername(input));
    if (showPage) return html(dashboard(data));
    const { username, total_problems_solved } = data.profile;
    if (match[2] === 'problem-details') return json({username, total_problems_solved, ...await solved(data)});
    if (match[2] === 'contests') return json({ username, contests: data.contests });
    if (match[2] === 'problems') return json({ username, total_problems_solved, by_contest: data.problems });
    return json(data.profile);
  } catch (error) {
    if (!(error instanceof ApiError)) console.error(error);
    const failure = error instanceof ApiError ? error
      : new ApiError(500, 'internal_error', 'Could not complete the request.');
    if (showPage) return html(lookupPage(input.slice(0, 64), failure.message), failure.status);
    return json({ error: { code: failure.code, message: failure.message } }, failure.status);
  }
}
