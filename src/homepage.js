import { styles } from './styles.js';
import { chartScript } from './chart.js';
import { heatmapScript, problemScript } from './activity.js';

const icons = {
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  external: '<path d="M6 18 18 6M7 6h11v11"/>',
  code: '<path d="M9 3H7a2 2 0 0 0-2 2v5l-2 2 2 2v5a2 2 0 0 0 2 2h2m6-18h2a2 2 0 0 1 2 2v5l2 2-2 2v5a2 2 0 0 1-2 2h-2"/>',
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
  trend: '<path d="m2 18 7-7 4 4 9-10m-7 0h7v7"/>',
  trophy: '<path d="M6 3h12v5c0 9-12 9-12 0ZM6 5H2q0 7 6 7m10-7h4q0 7-6 7m-4 3v5m-5 1h10"/>',
  solved: '<path d="M21 11v1a9 9 0 1 1-5-8m-8 7 4 4 10-11"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4m8-4v4m-8 7h1m5 0h1m-7 3h1"/>',
  globe: '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.3" ry="9.5"/><path d="M3 12h18"/>',
  medal: '<circle cx="12" cy="15" r="6"/><path d="m8 10-5-8h6l4 7m3 1 5-8h-6l-3 5m0 6v4"/>',
  flag: '<path d="M5 22V4c6-5 9 4 15-1v11c-6 5-9-4-15 1"/>',
};

function icon(name) {
  return `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
}

const escapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
function escape(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => escapes[char]);
}

function searchForm(input = '') {
  return `<form method="get" action="/" role="search">
    ${icon('search')}<input name="username" aria-label="CodeChef username" placeholder="Enter CodeChef username"
      value="${escape(input)}" maxlength="64" required autocapitalize="none" autocomplete="off" spellcheck="false">
    <button type="submit" aria-label="Look up profile"><span>Look up</span>${icon('arrow')}</button>
  </form>`;
}

function layout(title, content, isLookup = false) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#101114">
  <title>${escape(title)} · ChefStats</title>
  <style>${styles}</style>
</head>
<body class="${isLookup ? 'landing' : 'stats'}">
  <header><div class="wrap topbar">
    <a href="/" class="brand"><span class="logo" aria-hidden="true"><i></i><i></i><i></i></span>ChefStats</a>
    ${isLookup ? '' : searchForm()}
    <a class="docs" href="https://github.com/ravisha-exe/codechef-api#endpoints">API docs ${icon('external')}</a>
  </div></header>
  <main class="wrap">${content}</main>
  <script>
    document.querySelector('form').addEventListener('submit', event => {
      const button = event.currentTarget.querySelector('button');
      button.disabled = true;
      button.querySelector('span').textContent = 'Loading';
    });
    window.addEventListener('pageshow', () => {
      const button = document.querySelector('form button');
      button.disabled = false;
      button.querySelector('span').textContent = 'Look up';
    });
  </script>
</body></html>`;
}

export function lookupPage(input = '', error = '') {
  return layout('CodeChef profile lookup', `
    <div class="lookup">
      <h1>CodeChef <em>stats</em></h1>
      <p>Look up a player’s rating history, rankings and solved problems.</p>
      ${searchForm(input)}
      ${error ? `<p class="error" role="alert">${escape(error)}</p>` : ''}
      <p class="example">Try an example <a href="/api/codechef/tourist">@tourist ${icon('external')}</a></p>
    </div>`, true);
}

const numbers = new Intl.NumberFormat('en-US');
const dates = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

function number(value, prefix = '') {
  return Number.isFinite(value) ? prefix + numbers.format(value) : '—';
}

function metric(label, value, glyph, color, extra = '', link = '') {
  const contents = `<div class="label">${icon(glyph)}${label}${link ? icon('arrow') : ''}</div>
    <div class="value">${number(value)}${extra}</div>
  `;
  return link ? `<a class="metric panel ${color}" href="${link}">${contents}</a>`
    : `<div class="metric panel ${color}">${contents}</div>`;
}

function changeBadge(change) {
  if (!Number.isFinite(change)) return '';
  const style = change > 0 ? 'up' : change < 0 ? 'down' : '';
  return `<span class="change ${style}">${change > 0 ? '+' : ''}${change}</span>`;
}

function rankRow(label, value, glyph, prefix = '#') {
  return `<div class="rank"><span>${icon(glyph)}</span><div>${label}<strong>${number(value, prefix)}</strong></div></div>`;
}

function scriptData(value) {
  return JSON.stringify(value).replaceAll('<', '\\u003c');
}

function chart(contests, title = 'Normal contest ratings') {
  const rated = contests.filter(c => Number.isFinite(c.rating));
  if (!rated.length) return `<section class="panel history"><h2>${title}</h2>
    <p class="empty">No rated contests to plot yet.</p></section>`;
  const options = [5, 10].filter(n => rated.length > n).map(n =>
    `<button type="button" data-count="${n}" aria-pressed="false">Last ${n}</button>`).join('');
  return `<section class="panel history">
    <div class="section-title">
      <h2>${title}</h2>
      ${options ? `<div class="ranges" role="group" aria-label="Contests to plot">${options}
        <button type="button" data-count="0" aria-pressed="true">All</button></div>` : ''}
    </div>
    <div class="plot">
      <canvas tabindex="0" role="img" aria-label="Contest ratings in chronological order. Use the left and right arrow keys to explore each contest."></canvas>
      <div class="tip" role="status" hidden></div>
    </div>
    <script type="application/json" class="series">${scriptData(rated)}</script>
    <script>${chartScript}</script>
  </section>`;
}

function heatmap(days) {
  if (!days) return `<section class="panel activity"><h2>Submission heatmap</h2>
    <p class="subtext">Daily submission counts are unavailable for this profile.</p></section>`;
  return `<section class="panel activity" id="submissions">
    <div class="section-title">
      <h2>Submission heatmap</h2>
      <select id="period" aria-label="Submission period"><option value="rolling">Last 365 days</option></select>
    </div>
    <div class="calendar" aria-label="Daily submissions" role="group"></div>
    <div class="day-tip" role="status" hidden></div>
    <div class="activity-footer">
      <p class="subtext" id="activity-summary" aria-live="polite"></p>
      <div class="legend">Less <i></i><i data-level="1"></i><i data-level="2"></i><i data-level="3"></i><i data-level="4"></i> More</div>
    </div>
    <script type="application/json" id="daily-counts">${scriptData(days)}</script>
    <script>${heatmapScript}</script>
  </section>`;
}

function problemList(groups, total, username) {
  const items = [];
  for (const group of (groups ?? []).slice().reverse()) {
    const contest = group.contest.replace(/\s*\(Rated[^)]*\)$/i, '');
    for (const title of group.problems) {
      items.push(`<li>${icon('solved')}<div><strong>${escape(title)}</strong><span>${escape(contest)}</span></div></li>`);
    }
  }
  const heading = '<h2>Solved problems</h2>';
  if (!items.length) {
    const message = total === 0 ? 'No problems solved yet.' : 'CodeChef has not listed any problem names on this profile.';
    return `<section class="panel problems" id="problems">${heading}<p class="subtext">${message}</p></section>`;
  }
  const count = total == null ? '' : ' · ' + number(total) + ' total solved';
  return `<section class="panel problems" id="problems" data-endpoint="/api/codechef/${encodeURIComponent(username)}/problem-details">
    <div class="section-title">
      <div>${heading}<p class="subtext" id="problem-summary">${number(items.length)} listed by CodeChef${count}</p></div>
      <label class="filter">${icon('search')}
        <input type="search" id="problem-search" aria-label="Search problems or contests"
          placeholder="Search problems or contests" autocomplete="off" spellcheck="false">
      </label>
    </div>
    <ul class="problem-list">${items.join('')}</ul>
    <p class="subtext" id="link-status" role="status">Checking submission history and loading problem links…</p>
    <button type="button" id="retry-links" hidden>Retry problem links</button>
    <div class="page-controls">
      <span role="status" id="result-count"></span>
      <div><button type="button" id="prev-page">Previous</button>
        <button type="button" id="next-page">Next</button></div>
    </div>
    <script>${problemScript}</script>
  </section>`;
}

function contestTable(contests, heading = 'Normal contest history') {
  if (!contests.length) return '';
  const rows = contests.slice().reverse().map(contest => {
    const title = String(contest.name || contest.code).replace(/\s*\(Rated[^)]*\)$/i, '');
    const date = Date.parse(contest.end_date?.slice(0, 10));
    const formatted = Number.isFinite(date) ? dates.format(date) : '—';
    const link = 'https://www.codechef.com/' + encodeURIComponent(contest.code);
    return `<tr><td><a href="${escape(link)}">${escape(title)} ${icon('external')}</a><small>${formatted}</small></td>
      <td>${formatted}</td><td>${number(contest.rank, '#')}</td>
      <td>${number(contest.rating)}</td><td>${changeBadge(contest.delta) || '—'}</td></tr>`;
  });
  return `<section class="panel table-panel">
    <h2>${heading}</h2>
    <table><thead><tr><th>Contest</th><th>Date</th><th>Rank</th><th>Rating</th><th>Change</th></tr></thead>
    <tbody>${rows.join('')}</tbody></table>
    ${rows.length > 5 ? `<button class="more" aria-expanded="false" type="button">Show all ${rows.length} contests</button>
    <script>
      (() => {
      const more = document.currentScript.previousElementSibling;
      more.addEventListener('click', () => {
        const open = more.closest('section').classList.toggle('expanded');
        more.setAttribute('aria-expanded', String(open));
        more.textContent = open ? 'Show fewer contests' : 'Show all ${rows.length} contests';
        if (!open) more.closest('section').scrollIntoView({ block: 'nearest' });
      });
      })();
    </script>` : ''}
  </section>`;
}

function withChanges(contests) {
  return (contests ?? []).map((item, i) => {
    const previous = contests[i - 1]?.rating;
    return { ...item, delta: Number.isFinite(previous) && Number.isFinite(item.rating) ? item.rating - previous : null };
  });
}

export function dashboard({ profile, contests, problems, submissions, dsa }) {
  const name = profile.name || profile.username;
  const initials = name.split(/\s+/).slice(0, 2).map(part => Array.from(part)[0]).join('').toUpperCase();
  const records = withChanges(contests);
  const dsaRecords = withChanges(dsa?.contests);
  const normalCount = profile.contests_participated;
  const totalCount = Number.isFinite(normalCount) && Number.isFinite(dsa?.count) ? normalCount + dsa.count : null;
  const ranks = records.map(item => item.rank).filter(rank => rank > 0);
  const last = records.at(-1);
  const change = last && last.rating === profile.rating ? changeBadge(last.delta) : '';
  return layout(name, `
    <section class="identity">
      <div class="avatar" aria-hidden="true">${escape(initials)}</div>
      <div class="details">
        <h1>${escape(name)} ${profile.stars ? `<span class="stars">${profile.stars} ★</span>` : ''}</h1>
        <div class="meta">
          <span>@${escape(profile.username)}</span>
          ${profile.country ? `<span>${icon('pin')}${escape(profile.country)}</span>` : ''}
          ${profile.division ? `<span>Division ${profile.division}</span>` : ''}
        </div>
      </div>
      <div class="actions">
        <a href="${escape(profile.profile_url)}">CodeChef profile ${icon('external')}</a>
      </div>
    </section>
    <div class="metrics">
      ${metric('Current rating', profile.rating, 'trend', 'orange', change)}
      ${metric('Highest rating', profile.highest_rating, 'trophy', 'gold')}
      ${metric('Problems solved', profile.total_problems_solved, 'solved', 'mint', '', '#problems')}
      ${metric('Total contests', totalCount, 'calendar', 'purple')}
    </div>
    <div class="contest-counts">
      <div class="panel contest-summary"><span>Normal contests · Wednesday</span><strong>${number(normalCount)}</strong></div>
      <div class="panel contest-summary"><span>DSA contests · Monday</span><strong>${number(dsa?.count)}</strong></div>
    </div>
    <div class="analysis">
      ${chart(records)}
      <section class="panel rankings">
        <h2>Rankings</h2>
        ${rankRow('Global rank', profile.global_rank, 'globe')}
        ${rankRow('Country rank', profile.country_rank, 'flag')}
        ${rankRow('Best contest rank', ranks.length ? Math.min(...ranks) : null, 'medal')}
      </section>
    </div>
    <div class="analysis">
      ${chart(dsaRecords, 'Monday DSA ratings')}
      <section class="panel rankings">
        <h2>Monday DSA stats</h2>
        ${rankRow('Current rating', dsa?.rating, 'trend', '')}
        ${rankRow('Highest rating', dsa?.highest_rating, 'trophy', '')}
        ${rankRow('Contests participated', dsa?.count, 'calendar', '')}
      </section>
    </div>
    ${heatmap(submissions)}
    ${problemList(problems, profile.total_problems_solved, profile.username)}
    ${contestTable(records)}
    ${contestTable(dsaRecords, 'Monday DSA contest history')}`);
}
