import { Buffer } from 'node:buffer';
import { ApiError, parseProfile, validHandle } from './profile.js';

const origin = 'https://www.codechef.com';
const maxBytes = 6 * 1024 * 1024;
const missing = () => new ApiError(404, 'user_not_found', 'CodeChef profile not found.');
const upstreamError = () => new ApiError(502, 'upstream_error', 'CodeChef could not serve the profile.');

async function readHtml(response) {
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.byteLength;
    if (size > maxBytes) throw upstreamError();
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

export async function fetchProfile(handle, fetchImpl = fetch) {
  let url = new URL('/users/' + handle, origin);
  const signal = AbortSignal.timeout(15000);
  try {
    for (let hop = 0; hop <= 3; hop++) {
      const response = await fetchImpl(url, {
        signal,
        redirect: 'manual',
        headers: { accept: 'text/html', 'user-agent': 'CodeChefProfileService/1.0' },
      });
      if (response.status === 200) {
        if (!response.headers.get('content-type')?.includes('text/html')) {
          await response.body?.cancel();
          throw upstreamError();
        }
        return parseProfile(await readHtml(response), url.pathname.slice('/users/'.length));
      }
      await response.body?.cancel();
      if (response.status === 404 || response.status === 410) throw missing();
      if ([301, 302, 303, 307, 308].includes(response.status)) {
        const location = response.headers.get('location');
        if (!location) throw upstreamError();
        const next = new URL(location, url);
        if (!['https:', 'http:'].includes(next.protocol) ||
            !['codechef.com', 'www.codechef.com'].includes(next.hostname) ||
            next.port || next.username || next.password) throw upstreamError();
        if (next.pathname === '/' && !next.search) throw missing();
        const path = /^\/users\/([^/]+)\/?$/.exec(next.pathname);
        if (!path || !validHandle(path[1])) throw upstreamError();
        url = new URL('/users/' + path[1], origin);
        continue;
      }
      if (response.status === 429 || response.status === 503) {
        throw new ApiError(503, 'upstream_busy', 'CodeChef is busy. Try again later.');
      }
      throw upstreamError();
    }
    throw upstreamError();
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (signal.aborted || error.name === 'TimeoutError') {
      throw new ApiError(504, 'upstream_timeout', 'CodeChef took too long to respond.');
    }
    throw upstreamError();
  }
}

export function createLookup(fetchOne = fetchProfile, now = Date.now) {
  const cache = new Map();
  const pending = new Map();
  return async function lookup(handle) {
    const key = handle.toLowerCase();
    const hit = cache.get(key);
    if (hit && now() < hit.expires) return hit.value;
    if (pending.has(key)) return pending.get(key);
    if (pending.size >= 8) throw new ApiError(503, 'service_busy', 'Try again in a moment.');

    const task = Promise.resolve().then(() => fetchOne(handle)).then(value => {
      cache.delete(key);
      if (cache.size >= 128) cache.delete(cache.keys().next().value);
      cache.set(key, { value, expires: now() + 300_000 });
      return value;
    }).finally(() => pending.delete(key));
    pending.set(key, task);
    return task;
  };
}
