export const heatmapScript = `
(() => {
  const counts = JSON.parse(document.getElementById('daily-counts').textContent);
  const period = document.getElementById('period');
  const grid = document.querySelector('.calendar');
  const tooltip = document.querySelector('.day-tip');
  const summary = document.getElementById('activity-summary');
  const day = 86_400_000;
  // Read today in CodeChef's timezone, then use UTC arithmetic for calendar days.
  const today = Date.parse(new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Kolkata' }));
  const currentYear = new Date(today).getUTCFullYear();
  const years = new Set([currentYear, ...Object.keys(counts).map(key => Number(key.slice(0, 4)))]);
  for (const year of [...years].sort((a, b) => b - a)) {
    period.add(new Option(String(year), String(year)));
  }

  const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });
  const monthFormat = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' });
  const thresholds = [1, 4, 8, 12];
  let cells = [];
  let tabStop;
  let bands = 0;

  function label(value, word) {
    return value.toLocaleString('en-US') + ' ' + word + (value === 1 ? '' : 's');
  }

  function render() {
    tooltip.hidden = true;
    const rolling = period.value === 'rolling';
    const year = Number(period.value);
    const start = rolling ? today - 364 * day : Date.UTC(year, 0, 1);
    const end = rolling ? today : Date.UTC(year, 11, 31);
    const sunday = start - new Date(start).getUTCDay() * day;
    const weeks = Math.ceil((end - sunday + day) / (7 * day));
    const columns = Math.ceil(weeks / bands);
    let submissions = 0;
    let activeDays = 0;
    cells = [];
    grid.replaceChildren();
    for (let offset = 0; offset < weeks; offset += columns) {
      const block = document.createElement('div');
      block.className = 'calendar-block';
      block.style.setProperty('--weeks', columns);
      for (const [row, name] of [[3, 'Mon'], [5, 'Wed'], [7, 'Fri']]) {
        const mark = document.createElement('span');
        mark.style.gridArea = row + ' / 1';
        mark.textContent = name;
        block.append(mark);
      }
      let lastMonth = -4;
      for (let col = 0; col < columns && offset + col < weeks; col++) {
        for (let row = 0; row < 7; row++) {
          const time = sunday + ((offset + col) * 7 + row) * day;
          if (time < start || time > end || time > today) continue;
          const date = new Date(time);
          if ((date.getUTCDate() === 1 || (col === 0 && row === 0 && date.getUTCDate() < 16))
              && col - lastMonth >= 3 && columns - col >= 2) {
            const month = document.createElement('span');
            month.style.gridArea = '1 / ' + (col + 2);
            month.textContent = monthFormat.format(date);
            block.append(month);
            lastMonth = col;
          }
          const key = date.toISOString().slice(0, 10);
          const count = counts[key] || 0;
          submissions += count;
          if (count) activeDays++;
          const cell = document.createElement('button');
          cell.type = 'button';
          cell.tabIndex = -1;
          cell.dataset.date = key;
          cell.dataset.level = thresholds.filter(n => n <= count).length;
          cell.setAttribute('aria-label', label(count, 'submission') + ' on ' + dateFormat.format(date));
          cell.style.gridArea = (row + 2) + ' / ' + (col + 2);
          cells.push(cell);
          block.append(cell);
        }
      }
      if (block.querySelector('button')) grid.append(block);
    }
    tabStop = cells.at(-1);
    if (tabStop) tabStop.tabIndex = 0;
    summary.textContent = label(submissions, 'submission') + ' · ' + label(activeDays, 'active day');
  }

  function inspect(event) {
    const cell = event.target.closest('button');
    if (!cell) return;
    tooltip.textContent = cell.getAttribute('aria-label');
    tooltip.hidden = false;
    const parent = tooltip.offsetParent.getBoundingClientRect();
    const rect = cell.getBoundingClientRect();
    const x = rect.left - parent.left + (rect.width - tooltip.offsetWidth) / 2;
    tooltip.style.left = Math.max(3, Math.min(x, parent.width - tooltip.offsetWidth - 5)) + 'px';
    tooltip.style.top = rect.top - parent.top - tooltip.offsetHeight - 8 + 'px';
  }

  grid.addEventListener('pointerover', inspect);
  grid.addEventListener('click', inspect);
  grid.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'touch') tooltip.hidden = true;
  });
  grid.addEventListener('focusout', () => { tooltip.hidden = true; });
  grid.addEventListener('focusin', event => {
    tabStop.tabIndex = -1;
    tabStop = event.target;
    tabStop.tabIndex = 0;
    inspect(event);
  });
  grid.addEventListener('keydown', event => {
    if (event.key === 'Escape') tooltip.hidden = true;
    const step = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    cells[cells.indexOf(event.target) + step]?.focus();
  });
  document.addEventListener('pointerdown', event => {
    if (!grid.contains(event.target)) tooltip.hidden = true;
  });
  period.addEventListener('change', render);
  new ResizeObserver(() => {
    const next = grid.clientWidth < 330 ? 3 : grid.clientWidth < 705 ? 2 : 1;
    if (next !== bands) {
      bands = next;
      render();
    }
  }).observe(grid);
})();
`;

export const problemScript = `
(() => {
  const input = document.getElementById('problem-search');
  const list = document.querySelector('.problem-list');
  const results = document.getElementById('result-count');
  const previous = document.getElementById('prev-page');
  const next = document.getElementById('next-page');
  let items = Array.from(list.children);
  const pageSize = 12;
  let matches = items;
  let start = 0;

  function render() {
    list.replaceChildren(...matches.slice(start, start + pageSize));
    const end = Math.min(start + pageSize, matches.length);
    results.textContent = matches.length ? (start + 1) + '–' + end + ' of ' + matches.length : 'No matching problems';
    previous.disabled = start === 0;
    next.disabled = end >= matches.length;
    previous.parentElement.hidden = matches.length <= pageSize;
  }

  function filter() {
    const query = input.value.trim().toLowerCase();
    matches = items.filter(item => item.textContent.toLowerCase().includes(query));
    start = 0;
    render();
  }
  input.addEventListener('input', filter);
  function changePage(step) {
    start += step * pageSize;
    render();
    const top = document.getElementById('problems');
    if (top.getBoundingClientRect().top < 0) top.scrollIntoView({ block: 'start' });
  }
  previous.addEventListener('click', () => changePage(-1));
  next.addEventListener('click', () => changePage(1));
  render();

  const status = document.getElementById('link-status');
  const retry = document.getElementById('retry-links');
  async function loadLinks() {
    retry.hidden = true;
    status.textContent = 'Checking submission history and loading problem links…';
    try {
      const response = await fetch(document.getElementById('problems').dataset.endpoint, {
        headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(40000),
      });
      if (!response.ok) throw new Error('Could not load problem links.');
      const data = await response.json();
      if (!data.items.length) throw new Error('Problem links are temporarily unavailable.');
      items = [...data.items, ...data.unresolved].map(item => {
        const li = document.createElement('li');
        const text = document.createElement('div');
        const title = document.createElement(item.url ? 'a' : 'strong');
        title.textContent = item.name;
        if (item.url) {
          title.href = item.url;
          title.target = '_blank';
          title.rel = 'noopener noreferrer';
        }
        const detail = document.createElement('span');
        detail.textContent = item.contest + (item.code ? ' · ' + item.code : '');
        text.append(title, detail);
        li.append(text);
        return li;
      });
      document.getElementById('problem-summary').textContent = items.length +
        ' verified problems · ' + data.total_problems_solved + ' total reported by CodeChef';
      status.textContent = data.complete ? '' : data.unresolved.length ?
        'Some problem links are temporarily unavailable. Try again shortly.' :
        'CodeChef reports ' + data.total_problems_solved + ' solved. Public profiles and accepted submissions identify ' +
        data.items.length + ' unique problems.';
      retry.hidden = data.unresolved.length === 0;
      filter();
    } catch (error) {
      status.textContent = 'Problem links could not be loaded. Your profile list is shown above.';
      retry.hidden = false;
    }
  }
  retry.addEventListener('click', loadLinks);
  loadLinks();
})();
`;
