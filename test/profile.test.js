import assert from 'node:assert/strict';
import test from 'node:test';
import { parseProfile } from '../src/profile.js';

const details = `<div class="user-details-container">
  <header><h1>Ada &amp; Co</h1></header>
  <section class="user-details"><span class="rating">3&#9733;</span>
    <span class="m-username--link">ada.dev</span><span class="user-country-name">India</span>
  </section>
  <div class="contest-participated-count"><b>12</b></div>
  <section class="problems-solved"><h3>Practice Paths (1)</h3><div class="content">Course</div>
    <h3>Contests (1)</h3><div class="content"><h5>Local Finals</h5>
      <p><span><span>Relay</span>, <span>Sum &amp; Sort</span></span></p></div>
    <h3>Total Problems Solved: 1,045</h3>
    <h3>Contributions</h3><div class="content">Authored</div>
  </section></div>`;

test('selects the competition rating and maps ranks by label', () => {
  const html = details + `<div id="rating-block-dsa-monday"><div class="rating-header">
    <div class="rating-number">2100</div></div></div>
    <div id="rating-block-all"><div class="rating-header"><div class="rating-number">1630</div>
      (Div 2) <small>(Highest Rating 1700)</small></div>
      <div class="rating-ranks"><ul><li><strong>Inactive</strong> Country Rank</li>
        <li><strong>1,230</strong> Global Rank</li></ul></div></div>
    <script>var all_rating = [{"code":"C12","name":"Finals","rating":"1630","rank":"10"}];</script>`;
  const data = parseProfile(html, 'Ada.dev');
  assert.deepEqual(data.profile, {
    username: 'ada.dev', profile_url: 'https://www.codechef.com/users/ada.dev',
    name: 'Ada & Co', country: 'India', rating: 1630, highest_rating: 1700,
    stars: 3, division: 2, country_rank: null, global_rank: 1230,
    contests_participated: 12, total_problems_solved: 1045,
  });
  assert.deepEqual(data.contests, [{ code: 'C12', name: 'Finals', rank: 10,
    rating: 1630, end_date: null }]);
  assert.deepEqual(data.problems, [{ contest: 'Local Finals', problems: ['Relay', 'Sum & Sort'] }]);
});

test('distinguishes absent fields, zero totals and a published empty history', () => {
  const html = `<div class="user-details-container"><span class="m-username--link">learner</span>
    <section class="problems-solved"><h3>Total Problems Solved: 0</h3></section></div>`;
  const data = parseProfile(html, 'learner');
  assert.equal(data.profile.rating, null);
  assert.equal(data.profile.total_problems_solved, 0);
  assert.equal(data.contests, null);
  assert.equal(data.problems, null);
  assert.deepEqual(parseProfile(html + '<script>var all_rating = [];</script>', 'learner').contests, []);
});

test('rejects unrelated pages and corrupt contest JSON', () => {
  for (const page of ['<h1>Access denied</h1>', details.replace('ada.dev', 'other'),
    details + '<script>var all_rating = [bad];</script>']) {
    assert.throws(() => parseProfile(page, 'ada.dev'), { code: 'profile_format_changed' });
  }
});

test('normalizes daily submission dates without dropping leap days or zero counts', () => {
  const data = parseProfile(details + `<script>var userDailySubmissionsStats = [
    {"date":"2024-2-29","value":3},{"date":"2024-03-01","value":"9"},
    {"date":"2024-3-1","value":1},{"date":"2024-3-2","value":0}
  ];</script>`, 'ada.dev');
  assert.deepEqual(data.submissions, { '2024-02-29': 3, '2024-03-01': 10, '2024-03-02': 0 });
});

test('keeps missing and invalid heatmap data distinct from an empty history', () => {
  const read = rows => parseProfile(details + '<script>let userDailySubmissionsStats = ' + rows + ';</script>', 'ada.dev');
  assert.deepEqual(read('[]').submissions, {});
  assert.equal(parseProfile(details, 'ada.dev').submissions, null);
  assert.equal(read('[{"date":"2025-2-29","value":1}]').submissions, null);
  assert.equal(read('[bad]').submissions, null);
});
