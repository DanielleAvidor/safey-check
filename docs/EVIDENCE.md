# Evidence, outcomes and how to run it

The README says what the project is and what it does not prove; this page has the checks behind it.

## What the page gives back

| Part | What it shows | Works where |
|---|---|---|
| Score out of 100 | 11 topics with fixed weights; an unanswered question or "not sure" earns 0 | Everywhere |
| What to fix first | One fix per topic that lost points, sorted by the points it returns, with the time it takes, what it means, why it matters and the steps; "I did this" marks it | Everywhere |
| Warnings | Storing users' passwords (go to an expert first) and data about minors; these never change the score | Everywhere |
| Comparison | Six topics, the user's answer next to how many of the 10 survey businesses already do it | Everywhere |
| Live domain check | SPF, DMARC, DKIM, MX, DNSSEC, CAA from public DNS-over-HTTPS (Cloudflare, then Google) | On the public site. A page inside claude.ai cannot reach outside services, so the section stays hidden there instead of showing invented results |

## What is proven, and how you can check it

| Claim | How it is checked | Where |
|---|---|---|
| Weights add up to 100; best answers give 100, no answers give 0 | Unit tests | `tests/score.test.js` |
| Each rule scores as the PRD says, including "not applicable" accounts and partial answers | 39 tests, one or more per rule | `tests/score.test.js` |
| The score can never leave 0 to 100, the score plus all fixes is always 100, and improving any one answer never lowers the score | 5,000 random questionnaires, including invalid values | `tests/fuzz.test.js` |
| SPF and DMARC are read correctly: `-all`, `~all`, `?all`, `+all`, a bare `all`, two SPF records, `sp=` not read as `p=`, case | 31 tests on DNS answers, plus 3,000 random strings that must never break the parser | `tests/domain.test.js`, `tests/fuzz.test.js` |
| Text typed as a domain never reaches the page as markup | 3,000 random inputs; only letters, digits, dots and hyphens pass | `tests/fuzz.test.js` |
| The built page works end to end on a phone-sized screen: example, every question, score, fixes, "I did this", warnings, comparison, saving in the browser, the domain check, no sideways scrolling at 360 to 1280 px, no console errors | 26 checks in a real Chromium, run before every deploy against the real public DNS, and again on the live address after it | `tools/site_smoke.mjs`, workflow *Demo site* |

## What I cut, and why

An AI model computing the score (the same answers would give different scores, and a point could not be explained); scanning the site or probing the database (it touches someone else's system without consent); saving answers on a server (a business's weak spots should not leave its own browser); showing simulated domain results where the live check cannot run.

## Survey

Questions: [`docs/research/survey/questions.md`](research/survey/questions.md). Aggregated answers, n=10: [`docs/research/survey/results-summary.md`](research/survey/results-summary.md). Nothing that identifies a respondent is published.
