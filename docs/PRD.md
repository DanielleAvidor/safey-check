# Safey — Product Requirements (v0.1 draft)

Status: prototype. Owner: Danielle Avidor. Last updated: 2026-12-20.

## Summary (one page)

Safey gives a small business owner who built their site with an AI tool a security score out of 100 and an ordered list of what to fix first, in plain Hebrew, in about three minutes. It is a questionnaire, not a scanner: 13 questions, scored by fixed rules, so the same answers always give the same score and every lost point leads to one explained fix. On the public site it can also read the business's domain from public DNS and say whether someone can send email in the business's name.

The evidence behind it is a questionnaire answered by 10 small businesses on 15 and 16 December 2026: none had a written incident plan, 7 had no two-step login or were not sure, 5 would not know what to do in an incident, and 4 asked on their own for a simple list of what to fix first.

What it never does: say a business is "secure", touch the business's site, or send the answers anywhere.

## 1. Problem

Building a site with AI removed the developer, and with the developer went the person who knew where the data sits, who can reach it and what to do when something breaks. The owners know they are exposed (all 8 who answered the open question fear a customer data leak) but do not know what they do not know, and the first questionnaire showed it: answers of "not sure" on platform, backups, two-step login and admin access.

## 2. Users

### Primary user: the owner who built with AI
A one-person business, often a student, that built the site with Claude, Lovable, Bolt or Cursor and collects customer details (at least email; 7 of 10 also keep phone numbers). Wants to know what to fix first, without jargon, in one evening.

### Secondary user: someone who helps small businesses
A mentor, adviser or accelerator who wants a quick way to see where a business stands.

### Design implications
Every question explains itself in one line. "Not sure" is a first-class answer. Fixes are written as "what it is, why it matters, how to do it". The page works on a phone and needs no account.

## 3. Product principles

1. **Explainable and consistent.** Fixed rules, not a language model. Same answers, same score, every lost point explained.
2. **"Not sure" is a finding.** It earns nothing, and its first fix is to find out.
3. **Most valuable first.** Fixes sorted by the points they return, with time estimates.
4. **Café language.** No acronym without an explanation.
5. **Passive only.** No scanning, no sign-in, no probing. The domain check reads public DNS records only.
6. **Private by default.** Answers stay in the user's browser. The comparison uses aggregated counts only.
7. **Honest about limits.** The page says what it does not check, and points to an expert where a checklist is not enough.

## 4. Jobs to be done

"When I realize I have customer data on a site I built with AI, I want to know the few things that matter most and how to do them, so I can stop worrying without becoming a security expert."

### User stories and acceptance criteria (v1)

| Story | Acceptance criteria |
|---|---|
| As an owner, I answer questions that fit how I built my site | Questions ask how the site was built, where data sits and what the AI tool can reach; options include AI tools by name |
| As an owner, I see my score change as I answer | The score updates on every answer; an unanswered question earns 0 and the page says how many are left |
| As an owner, I know what to do first | Fixes sorted by points returned; each has time, what, why and steps; the first is open |
| As an owner, I can track progress | "I did this" marks a fix; the "after the next three fixes" figure counts it |
| As an owner, I am warned when a checklist is not enough | Storing users' passwords raises an expert-review warning; data about minors raises its own |
| As an owner, I see how I compare | Six topics, my answer next to the count among the 10 survey businesses |
| As an owner, I can check my domain | On the public site: SPF, DMARC, DKIM, MX, DNSSEC, CAA with plain explanations and the raw record |
| As a visitor, I see it work at once | The page opens on a marked example business with a score of 45 |

### Edge cases handled
Questions that do not apply (the database question shows only when data is in a cloud database or its place is unknown); accounts the business does not have ("don't have one" is left out of the two-step score); a business with no customer data yet (backups and retention are not penalized); contradictory answers (single choice wherever answers exclude each other); invalid domain input (a hint, no lookup).

## 5. Scope

### Version 1 (in)
13 questions, score, ordered fixes, warnings, comparison with the survey, example business, answers kept in the browser, live domain check on the public site.

### Version 1 (out, deliberately)
Scanning, sign-in or any check that touches the business's site; the site's security headers (a browser cannot read another site's headers; it would need a server); legal advice; accounts, saved results or email; an emergency mode for "what do I do now".

## 6. Decision logic (v1, as implemented)

11 topics, weights summing to 100. "Not sure" and unanswered earn 0.

| Topic | Weight | Rule |
|---|---|---|
| Two-step login | 20 | Weighted share of the accounts the business has: email 6, code 4, hosting and database 4, payments 3, AI tool 2, newsletter and social 1 |
| Customer data backup | 12 | Separate place and a restore tested 12; untested 7; no data yet 12 |
| Incident plan | 12 | Written 12; known roughly 5 |
| Admin access | 10 | One person, or a user per person 10; shared password 0 |
| Keeping and deleting | 10 | A rule that is followed 10; a policy page only 4; no data yet 10 |
| Customer database | 8 | Data in a cloud database: checked it cannot be read without signing in 8. Data on the platform or in a sheet 8. Place unknown 0 |
| Noticing an incident | 6 | Alerts 6; checking now and then 3 |
| What is collected | 6 | Minus 3 for ID numbers, minus 3 for users' passwords |
| Payment | 6 | Provider page, wallet or none 6; manual 4; card typed into the site's form 0 |
| AI tool access | 6 | Code only or no AI 6; also the database 2; not sure 1; also email and accounts 0 |
| Code backup | 4 | Automatic or GitHub 4; manual 2 |

Each topic that loses points produces one fix; fixes are sorted by points lost. Verdict bands: 90+ excellent, 70+ good, 40+ room to strengthen, below 40 needs attention. The example business scores 45.

Domain check rules: SPF passes on a single record ending `-all` or `~all`, fails on `?all`, `+all`, a bare `all`, no `all`, two records or none. DMARC passes on `p=reject` or `p=quarantine`. DKIM is looked up under six common selector names and a miss is shown as information, not failure. MX, DNSSEC (the AD flag) and CAA are information or a pass.

## 7. Success metrics

| Metric | Target | How |
|---|---|---|
| Finish the questionnaire | 70% of starts | Not measured in v1 (no analytics on purpose) |
| Time to a score | Under 4 minutes | Moderated sessions |
| At least one fix marked done within a week | 30% | Moderated follow-up |
| "Not sure" answers versus the first questionnaire | Half as many | Send the new questions to the same businesses |
| Users who say they understood what to fix | 4 of 5 | One question after the score |

## 8. Validation plan

1. Send the new questions to the 10 businesses and a few more, and compare "not sure" rates.
2. Five moderated sessions on a phone: time to score, which fix they open, whether they would do it tonight.
3. Ask a security professional to review the weights and the fix texts.

## 9. Risks and open questions

- **False comfort.** A high score can read as "I'm safe". Mitigated by the "what it does not check" section and by never using the word.
- **Wrong answers.** The score is only as good as the answers; the one-line explanations under questions are meant to reduce this.
- **Small sample.** 10 answers, mostly students who built with AI.
- **Identifying respondents.** With 10 answers one detail can point to a business; only counts are published.
- **Vendor drift.** Fix steps name Supabase and Firebase settings that may change.
- **Open:** what Israeli law requires of a small business with a customer database and after a leak; whether to collect anonymous usage data to measure the metrics, and how to tell users.

## 10. Roadmap (beyond v1)

1. The new questionnaire to more businesses, including ones that did not build with AI.
2. An emergency mode: the first hour after an Instagram takeover, a leak or a suspicious charge.
3. A one-page incident plan template to download.
4. A monthly reminder to re-check.

## 11. Data sources

The questionnaire responses (n=10, aggregated in `docs/research/survey/results-summary.md`); public DNS through Cloudflare's and Google's DNS-over-HTTPS services.

## 12. Build status (prototype)

Works: the page, scoring, fixes, warnings, comparison, example, saving in the browser, the live domain check. 76 automated tests plus 26 browser checks before every deploy. Not done: a session with a real user, an expert review of the weights, the validation plan.

## 13. Threat model (of the page itself)

| Concern | Handling |
|---|---|
| The answers reveal a business's weak spots | Kept in the browser's local storage only; nothing is sent |
| The domain typed is sent to a DNS service | Stated next to the input; only the domain name is sent, and only when the user presses the button |
| DNS answers carry attacker-controlled text | Every value is escaped before it is shown; tested with random input |
| Third-party code | None: fonts are served from the site, no analytics, no libraries |

## 14. How this was built and what was cut

Claude (an AI assistant) wrote the code, tests and CI under my direction, from the survey analysis. Cut: an AI model computing the score (inconsistent and unexplainable); active scanning (touches someone else's system without consent); server-side storage (a business's weak spots should stay in its browser); simulated domain results where the live check cannot run.
