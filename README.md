# Safey: a security check for small businesses that built their site with AI

**The problem.** Small business owners now build a whole site with an AI tool, with no developer and nobody in charge of security. In a survey of 10 small businesses, none had a written plan for a breach, 7 had no two-step login or did not know if they had it, and 4 asked on their own for a simple list of what to fix first.

**The idea.** Safey asks 13 short questions written for people who built with AI, and returns a score out of 100 and the fixes in order of how much each one helps, in plain Hebrew: what it means, why it matters, how to do it, and about how long it takes. The score comes from fixed, explainable rules, so the same answers always give the same score. It never says a business is "secure".

**[Try the live demo](https://danielleavidor.github.io/safey-check/)** · **[Product requirements (PRD)](docs/PRD.md)** · **[Evidence and how to run it](docs/EVIDENCE.md)** · **[Survey questions](docs/research/survey/questions.md)** · **[Survey results](docs/research/survey/results-summary.md)**


## What the survey changed

I sent a questionnaire to small businesses and got 10 answers, on 15 and 16 December 2026. Claude (an AI assistant) wrote the code, tests and CI under my direction.

- **The questions were written for the wrong world.** The first questionnaire assumed Shopify or Wix. At least 6 of the 10 wrote that they built with Claude, and they answered "not sure" on the platform, backups and admin access because the options did not describe their setup. The questions here ask how the site was built, where customer data sits, and what the AI tool can reach.
- **"Not sure" is the finding.** 5 were not sure about two-step login and 4 about backups. Safey gives "not sure" zero points, and its first fix is to find out.
- **The fear is a leak; the gap is being ready.** Everyone who answered the open question was afraid of a customer data leak, and nobody had a written plan. A one-page incident plan is one of the heaviest items in the score.
- **Backup of the code is not backup of the data.** One answer gave GitHub as the backup. Safey asks about the two separately.
- **The questionnaire itself teaches.** At least one answer showed the person realized while filling it in that several people shared one admin password. So every question carries a short line that explains it.

## Where it stands

The page, the scoring rules and the live domain check work. There are 76 automated tests (`npm test`, no dependencies), and on every deploy a real Chromium goes through the built site on a phone-sized screen before it goes live. Details: [docs/EVIDENCE.md](docs/EVIDENCE.md).

## Limits

- **Self-reported.** The score is only as good as the answers. Safey does not scan the site or the database.
- **The weights are a judgment.** They follow possible damage and the gaps that came up in the survey, and no security expert has reviewed them yet.
- **Thin evidence:** 10 answers, most from students who built with AI. A direction, not a statistic.
- **The domain check reads public DNS only:** SPF, DMARC, DKIM (six common selector names), MX, DNSSEC and CAA. It does not read the site's security headers, because a browser cannot read another site's headers.
- **No legal advice.** What Israeli law requires of a small business with a customer database is an open question in the PRD.

## Run it

```
npm test                        # 76 tests, node:test, no dependencies
cd tools && npm ci && npx playwright install chromium && cd ..
node tools/site_smoke.mjs docs  # opens the page in a real browser and goes through every part
```

The page is `docs/index.html` and `docs/score.js`, with no build step. Open `docs/index.html` in a browser to use it locally.

## Repository

`brand/` the logo and the app icon · `docs/` the demo site, PRD, evidence and survey · `docs/score.js` the scoring rules and the domain-check rules, used by the page and the tests · `tests/` scoring, domain parsing and fuzz tests · `tools/` the browser test of the built site · `.github/workflows/` tests, demo deploy, one retry of a failed deploy
