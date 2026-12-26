import { fetchProfile } from './codechef.js';
import { route } from './routes.js';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    async function lookup(handle) {
      const key = new URL('/_profile-cache/v2/' + handle.toLowerCase(), url.origin).href;
      const cached = await caches.default.match(key);
      if (cached) return cached.json();
      const data = await fetchProfile(handle);
      const entry = Response.json(data, { headers: { 'Cache-Control': 'public, max-age=300' } });
      ctx.waitUntil(caches.default.put(key, entry));
      return data;
    }
    return route(request.method, url.pathname + url.search, request.headers.get('Accept'), lookup);
  },
};
