import { fetchProfile } from './codechef.js';
import { route } from './routes.js';
import { resolveSolved } from './solved.js';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    async function lookup(handle) {
      const key = new URL('/_profile-cache/v3/' + handle.toLowerCase(), url.origin).href;
      const cached = await caches.default.match(key);
      if (cached) return cached.json();
      const data = await fetchProfile(handle);
      const entry = Response.json(data, { headers: { 'Cache-Control': 'public, max-age=300' } });
      ctx.waitUntil(caches.default.put(key, entry));
      return data;
    }
    async function solved(data) {
      const key = new URL('/_solved/v1/' + data.profile.username, url.origin).href;
      const cached = await caches.default.match(key);
      if (cached) return cached.json();
      const details = await resolveSolved(data);
      const ttl = details.unresolved.length ? 30 : 1800;
      ctx.waitUntil(caches.default.put(key, Response.json(details, {
        headers: { 'Cache-Control': 'public, max-age=' + ttl },
      })));
      return details;
    }
    return route(request.method, url.pathname + url.search, request.headers.get('Accept'), lookup, solved);
  },
};
