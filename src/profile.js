import { load } from 'cheerio/slim';

export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

// Older and renamed accounts can have dots or longer handles.
export function validHandle(value) {
  return value.length <= 64 && /^[a-z\d_]/i.test(value) && !/[^a-z\d._-]/i.test(value);
}

function clean(value) {
  return value.replace(/\s+/g, ' ').trim();
}

function integer(value) {
  const number = String(value ?? '').trim();
  return /^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(number)
    ? Number(number.replaceAll(',', ''))
    : null;
}

function layoutError() {
  return new ApiError(502, 'profile_format_changed', 'The CodeChef profile format could not be read.');
}

function contestHistory($) {
  for (const script of $('script').toArray()) {
    const match = /\b(?:var|let|const)\s+all_rating\s*=\s*(\[[\s\S]*?\])\s*;/.exec($(script).text());
    if (!match) continue;
    let rows;
    try {
      rows = JSON.parse(match[1]);
    } catch {
      throw layoutError();
    }
    if (!Array.isArray(rows) || rows.some(row => !row || typeof row.code !== 'string')) {
      throw layoutError();
    }
    return rows.map(row => ({
      code: row.code,
      name: row.name ?? null,
      end_date: row.end_date ?? null,
      rating: integer(row.rating),
      rank: integer(row.rank),
    }));
  }
  return null;
}

function dsaHistory($) {
  for (const script of $('script').toArray()) {
    const match = /jQuery\.extend\(Drupal\.settings,\s*(\{[^\n]*\})\s*\);/.exec($(script).text());
    if (!match) continue;
    try {
      const rows = JSON.parse(match[1]).date_versus_rating?.dsa_monday;
      if (!Array.isArray(rows)) return null;
      return rows.map(row => ({
        code: row.code, name: row.name ?? null, end_date: row.end_date ?? null,
        rating: integer(row.rating), rank: integer(row.rank),
      }));
    } catch { return null; }
  }
  return null;
}

function contestProblems($, headings) {
  const heading = headings.filter((_, el) => /^Contests\s*\(/i.test(clean($(el).text()))).first();
  if (!heading.length) return null;
  return heading.nextUntil('h3', '.content').toArray().map(el => ({
    contest: clean($(el).find('h5').text()),
    problems: $(el).find('p span').filter((_, span) => !$(span).find('span').length)
      .toArray().map(span => clean($(span).text())).filter(Boolean),
  }));
}

function submissionDays($) {
  for (const script of $('script').toArray()) {
    const match = /\buserDailySubmissionsStats\s*=\s*(\[[\s\S]*?\])\s*;/.exec($(script).text());
    if (!match) continue;
    let rows;
    try {
      rows = JSON.parse(match[1]);
    } catch {
      return null;
    }
    const days = {};
    for (const row of rows) {
      const parts = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(row?.date);
      const count = integer(row?.value);
      if (!parts || !Number.isSafeInteger(count)) return null;
      const key = parts[1] + '-' + parts[2].padStart(2, '0') + '-' + parts[3].padStart(2, '0');
      const date = new Date(key);
      if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== key) return null;
      days[key] = (days[key] ?? 0) + count;
    }
    return days;
  }
  return null;
}

export function parseProfile(html, expectedHandle) {
  const $ = load(html);
  const details = $('.user-details-container').first();
  const username = clean(details.find('.m-username--link').first().text());
  if (username.toLowerCase() !== expectedHandle.toLowerCase()) throw layoutError();

  // Only use the general competition rating, even when the DSA tab comes first.
  const block = $('#rating-block-all');
  const header = block.length ? block.find('.rating-header').first()
    : $('.rating-header').filter((_, el) => /CodeChef Rating/i.test($(el).text())).first();
  const ranks = (block.length ? block.find('.rating-ranks') : header.siblings('.rating-ranks')).find('li');
  function rank(label) {
    const row = ranks.filter((_, el) => clean($(el).text()).endsWith(label)).first();
    return integer(row.find('strong').text());
  }

  const headings = details.find('.problems-solved h3');
  const solvedHeading = headings.toArray().map(el => clean($(el).text()))
    .find(title => /^Total Problems Solved\b/i.test(title));
  const total = integer(solvedHeading?.match(/:\s*([\d,]+)/)?.[1]);
  const contestCount = integer(details.find('.contest-participated-count b').first().text());
  const dsaContests = dsaHistory($);
  const dsaCount = integer($('#rating-graph-section-dsa-monday .contest-participated-count b').text()) ?? dsaContests?.length ?? null;
  const dsaBlock = $('#rating-block-dsa-monday');
  const ratingText = header.find('.rating-number').first().clone();
  ratingText.find('.rating-tooltip').remove();

  return {
    profile: {
      username,
      profile_url: 'https://www.codechef.com/users/' + encodeURIComponent(username),
      name: clean(details.find('header h1').first().text()) || null,
      country: clean(details.find('.user-country-name').first().text()) || null,
      rating: integer(ratingText.text()),
      highest_rating: integer(clean(header.text()).match(/Highest Rating\s*:?\s*([\d,]+)/i)?.[1]),
      stars: integer(clean(details.find('.user-details .rating').first().text()).match(/^(\d+)\s*★/)?.[1]),
      division: integer(clean(header.text()).match(/\bDiv(?:ision)?\.?\s+(\d+)\b/i)?.[1]),
      global_rank: rank('Global Rank'),
      country_rank: rank('Country Rank'),
      contests_participated: contestCount,
      total_problems_solved: total,
    },
    contests: contestHistory($),
    dsa: {
      contests: dsaContests,
      count: dsaCount,
      rating: integer(dsaBlock.find('.rating-number').text()),
      highest_rating: integer(clean(dsaBlock.find('.rating-header').text()).match(/Highest Rating\s*:?\s*([\d,]+)/i)?.[1]),
    },
    problems: contestProblems($, headings),
    submissions: submissionDays($),
  };
}
