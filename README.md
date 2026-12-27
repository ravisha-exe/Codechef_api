# CodeChef Profile API

A read-only Node.js service for public CodeChef profiles. One handle lookup supplies the profile summary, contest rating history and problems grouped by contest.

## Public API

The dashboard shows normal and Monday DSA contests in separate rating graphs and history tables. Total contests adds their published participation counts. Normal ratings also include older CodeChef contest formats when present in a profile.

Enter a handle on the [profile lookup page](https://codechef-api.devhubx.workers.dev/) to open a shareable dashboard. Explore each point in the rating history by hovering, tapping or using the arrow keys. The chart spaces contests in order of participation. The table lists dates, ranks, ratings and changes. No API key is required.

The submission heatmap shows the last 365 days by default. Select a calendar year or hover, tap or focus a day to see its submission count. Each square counts all submissions that CodeChef reports for that day. More intense greens start at 1, 4, 8 and 12 submissions.

Select **Problems solved** to jump to the searchable list. Search by title or contest name and use Previous and Next to browse the results. The dashboard shows both the number of titles listed on the public profile and the overall solved count reported by CodeChef.

Problem links load from public contest catalogues and accepted submission history. Accepted problems missing from the profile are merged by problem code. Click a title to open its CodeChef page. A reported solved total can exceed the unique problems identifiable in these public sources. The dashboard displays that difference and provides a retry when links are temporarily unavailable.

The `/api/codechef/{username}/problem-details` endpoint returns `items` with code, name, contest and URL, plus unresolved profile titles and a completeness flag. Lookups scan up to 16 recent-history pages with a bounded request budget and a 25-second deadline. Results cache at the edge for up to 30 minutes, with shorter caching for unresolved links.

- [Profile dashboard](https://codechef-api.devhubx.workers.dev/api/codechef/tourist)
- [Profile JSON](https://codechef-api.devhubx.workers.dev/api/codechef/tourist?format=json)
- [Contest history](https://codechef-api.devhubx.workers.dev/api/codechef/tourist/contests)
- [Solved problems](https://codechef-api.devhubx.workers.dev/api/codechef/tourist/problems)

## Run locally

Install Node.js 24.13 or later, open a terminal in the directory containing `package.json`, and run

```sh
npm ci
npm start
```

Open [the sample profile](http://127.0.0.1:3000/api/codechef/tourist). The process listens on `127.0.0.1:3000` by default. Set `HOST` and `PORT` to choose a different bind address or port. Press Ctrl+C to stop a foreground server.

## Endpoints

The profile route serves the dashboard to browsers requesting `text/html`. API callers can use the default `fetch` or `curl` headers, send `Accept: application/json`, or append `?format=json` to access the same stats as JSON in any browser. The contest and problem routes always return JSON.

| GET route | Response |
| --- | --- |
| `/api/codechef/{username}` | Canonical username and profile URL, display name, country, current and highest contest rating, stars, division, global and country ranks, participation count and total problems solved |
| `/api/codechef/{username}/contests` | Contest code, name, end date, rating and rank for each entry in the published rating history |
| `/api/codechef/{username}/problems` | Published solved total and problem names grouped by contest where listed |
| `/health` | Local service status |

For example, read the current rating in JavaScript with

```js
const response = await fetch('http://127.0.0.1:3000/api/codechef/tourist');
const data = await response.json();
if (!response.ok) throw new Error(data.error.message);
console.log(data.username, data.rating);
```

Numeric fields use JSON numbers. Missing values and inactive ranks appear as `null`. A published empty list appears as `[]`, and an unavailable list appears as `null`. Contest dates retain the date and time text displayed by CodeChef. The solved total comes directly from the public profile and can include activity outside the listed contests.

The service follows profile renames and caches successful lookups per requested handle for five minutes. All three data routes share the cache. This unofficial API reads public profile HTML and requires internet access to CodeChef. Changes to that page can require a parser update.

## Errors

Failures return JSON such as `{"error":{"code":"user_not_found","message":"CodeChef profile not found."}}`.

| HTTP status | Meaning |
| --- | --- |
| 400 | Invalid handle |
| 404 | Missing user or unknown route |
| 405 | Unsupported method |
| 502 | Upstream error or unreadable profile page |
| 503 | This service or CodeChef is busy |
| 504 | CodeChef request timed out |

## Tests

Run `npm test` for offline parser, upstream handling, cache and HTTP route tests.

## Deploy to Cloudflare Workers

Run `npm ci` and `npm run build` to build the Worker. With your Cloudflare CLI account signed in, run `npm run deploy` to publish. The Worker uses the same request handler and parser as the local server and caches successful profile lookups for five minutes per edge location.
