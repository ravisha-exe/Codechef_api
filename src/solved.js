import { load } from 'cheerio/slim';
import { Buffer } from 'node:buffer';

export function acceptedProblems(html) {
  const $ = load(html);
  return $('table.dataTable tbody tr').toArray().flatMap(tr => {
    const row = $(tr);
    if (!row.find('[title="accepted"]').length) return [];
    const path = row.find('a[href*="/problems/"]').first().attr('href');
    const match = /^\/(?:([A-Z0-9_]+)\/)?problems\/([A-Z0-9_]+)$/i.exec(path ?? '');
    return match ? [{ code: match[2], contestCode: match[1] || 'PRACTICE' }] : [];
  });
}

export async function resolveSolved(data, fetchImpl = fetch) {
  const signal = AbortSignal.timeout(25000);
  const entries = new Map();
  const catalogs = new Map();
  let budget = 44;
  let incomplete = false;
  async function get(path) {
    if (--budget < 0 || signal.aborted) { incomplete = true; return null; }
    try {
      const response = await fetchImpl('https://www.codechef.com' + path, {
        signal: AbortSignal.any([signal, AbortSignal.timeout(12000)]),
        headers: { accept: 'application/json' },
      });
      if (!response.ok || !response.headers.get('content-type')?.includes('json')) {
        await response.body?.cancel();
        incomplete = true;
        return null;
      }
      const chunks = [];
      let size = 0;
      for await (const chunk of response.body) {
        size += chunk.byteLength;
        if (size > 3_000_000) { incomplete = true; return null; }
        chunks.push(chunk);
      }
      const text = new TextDecoder().decode(Buffer.concat(chunks));
      return JSON.parse(text);
    } catch {
      incomplete = true;
      return null;
    }
  }
  const base = '/recent/user?user_handle=' + encodeURIComponent(data.profile.username) + '&page=';
  const first = await get(base + '0');
  const recent = new Map();
  function collect(page) {
    if (!page || typeof page.content !== 'string') return;
    for (const item of acceptedProblems(page.content)) recent.set(item.code, item);
  }
  collect(first);
  const pages = Math.min(Number(first?.max_page) || 0, 15);
  if (Number(first?.max_page) > pages) incomplete = true;
  for (let page = 1; page <= pages; page += 3) {
    const batch = await Promise.all(Array.from({length:Math.min(3,pages-page+1)}, (_,i) => get(base + (page+i))));
    batch.forEach(collect);
  }
  const codes = new Set([...recent.values()].map(p => p.contestCode));
  codes.delete('PRACTICE');
  for (const row of data.contests ?? []) codes.add(row.code);
  for (const group of data.problems ?? []) {
    const dsa = /DSA Challenge (\d+)/.exec(group.contest);
    if (dsa) codes.add('DSAMONDAY' + dsa[1]);
  }
  const keys = [...codes];
  for (let i = 0; i < keys.length && budget > 0; i += 3) {
    await Promise.all(keys.slice(i,i+3).map(async code => {
      const meta = await get('/api/contests/' + encodeURIComponent(code));
      if (meta?.problems) catalogs.set(code, meta);
    }));
  }
  function add(code, name, contest) {
    if (!/^[A-Z0-9_]+$/i.test(code)) return;
    entries.set(code, {code, name: name || code, contest,
      url:'https://www.codechef.com/problems/' + encodeURIComponent(code)});
  }
  const unresolved = [];
  for (const group of data.problems ?? []) {
    for (const name of group.problems) {
      const candidates = [...catalogs.values()].filter(c => c.name === group.contest ||
        c.name?.replace(/\s*\(Rated[^)]*\)$/i,'') === group.contest.replace(/\s*\(Rated[^)]*\)$/i,''));
      const matching = candidates.length ? candidates : [...catalogs.values()];
      const matches = matching.flatMap(c => Object.values(c.problems)).filter(p => p.name?.trim() === name.trim());
      const distinct = new Map(matches.map(p=>[p.code,p]));
      if (distinct.size === 1) {
        const problem = distinct.values().next().value;
        add(problem.code, name, group.contest);
      } else unresolved.push({name, contest:group.contest});
    }
  }
  for (const item of recent.values()) {
    if (entries.has(item.code)) continue;
    const catalog = catalogs.get(item.contestCode);
    const problem = catalog?.problems?.[item.code];
    add(item.code, problem?.name, catalog?.name || item.contestCode);
  }
  const unnamed = [...entries.values()].filter(item => item.name === item.code);
  for (let i = 0; i < unnamed.length && budget > 0; i += 3) {
    await Promise.all(unnamed.slice(i,i+3).map(async item => {
      const meta = await get('/api/contests/PRACTICE/problems/' + encodeURIComponent(item.code));
      if (meta?.problem_name) item.name = meta.problem_name;
    }));
  }
  const items = [...entries.values()];
  const remaining = unresolved.filter(item => !items.some(p => p.name === item.name));
  return { items, unresolved: remaining, complete: !incomplete && remaining.length === 0 &&
    items.length === data.profile.total_problems_solved };
}
