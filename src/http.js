import { createServer } from 'node:http';
import { createLookup } from './codechef.js';
import { route } from './routes.js';

export function createApi(lookup = createLookup()) {
  return createServer(async (request, response) => {
    const result = await route(request.method, request.url, request.headers.accept, lookup);
    response.writeHead(result.status, Object.fromEntries(result.headers));
    response.end(await result.text());
  });
}
