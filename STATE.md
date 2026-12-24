# STATE (2026-12-24, after cycle 48)
**Business:** DuePls: free statutory late-payment tools for freelancers and small businesses (UK + 9 EU jurisdictions), plus "Does your client pay on time?" pages for 6,300+ large UK companies.
**Live:** https://switchinrole-create.github.io/duepls/ (~6,345 URLs; CI deploys on push, refreshes the UK register weekly, pings IndexNow on push).
**Revenue:** $0. Ways to take money: the $6 Late Payment Kit (https://switcheroo23.gumroad.com/l/dcbqar) and the Autopilot ($6/mo) waitlist on Tally.
**North-star:** kit sales per week (secondary: Autopilot signups).
**Kill threshold:** day 60 (27 Jan 2027) with fewer than 3 kit sales and fewer than 10 signups → pivot.

## Assets
Calculator · 3-tone letters · .ics schedule · 10 country pages + 10 letter pages · /rates/ table, rates.json, llms.txt · embed widget · /payers/ search plus one page per company (UK payment-practices register, OGL v3.0) · kit generator. Implausible register values (outside 1–180 days) are flagged. Tests: 55.

## Guides
/guides/: 5 answer pages for top late-payment questions (live figures, FAQ markup).

## Prevent step
/payment-terms/: legal maximum terms plus 4 protection steps (pre-contract audience = best kit buyers).

## Collect step
/next-steps/ chooser: EU Small Claims, European Payment Order, national procedures (UK MCOL, DE Mahnverfahren, FR injonction de payer and others), Brexit and Denmark exceptions. Linked from the calculator and letter pages.

## Localisation
Letter pages in German (DE, AT), French, Spanish, Italian and Dutch, with hreflang to English. ~6,380 URLs.

## Growth loops (stage 2, live)
Letter loop: firm and final letters carry a "check this calculation" link that opens the exact figures for the client (every letter sent = a new business visitor).
"Pays on time" badge (1,090 UK companies, auto-updated, auto-removed) · /payers/report/ monthly payment times report (median, distribution, improvers and slowdowns), refreshed weekly. Open data: payers.csv (OGL-derived) and rates.json (CC BY 4.0), both with schema.org Dataset markup for Google Dataset Search. A–Z directory and similar-payer links: 0 orphan pages. Sitemap lastmod reflects real change dates; breadcrumb markup on company pages.

## 2027 rates (cycle 48)
H1 2027 rows added early for all 10 jurisdictions, plus /guides/late-payment-interest-rates-2027/ (old vs new, linked from every calculator page). UK and Belgium carry a visible note until formally published. The half-year rebuild now runs on day 1, not day 2.
Google has indexed at least the homepage (site: search, 24 Dec). Gumroad shows 0 ratings; sales unknown.

## Next 3 actions (operating prompt in CLAUDE.md now governs every session)
1. Research and score new opportunities; build only at ≥75/100. DuePls re-scored 70: maintenance only.
2. 4 Jan 2027: the scheduled task re-checks UK (Bank Rate on 31 Dec), Belgium (Moniteur belge) and Spain (BOE), then removes the two notes in REFERENCE_RATES, and checks for law changes (trig_01WaiQSBkkSzd25weWHDUVYt).
3. 27 Jan 2027: the scheduled decision task (trig_018bW5r7CbPEHfMghAyNRotQ). Build Autopilot only if demand is shown.

## Environment
Session moved to the personal environment "duepls" (allows check-payment-practices.service.gov.uk and switchinrole-create.github.io), approved by the owner.

## Trust
/about/ (methodology, independent, AI-assisted, open source) · trust line on calculators · kit: contents, free sample, refund terms · Autopilot clearly marked as not available. Real-number hooks in headlines; share cards (og.png) on every page. Owner to-do: upload the FINAL evergreen kit PDF once (no rates or dates inside, so no further re-uploads unless a law changes).

## Legal and safety
/legal/ page (privacy, terms, sources, corrections via GitHub issues) · strict CSP on all pages · figures framed as "as reported" · implausible values flagged. Owner to-do: Korean income tax on Gumroad income once sales start.

## Limits of autonomy
Can't post in communities, read Tally or Gumroad stats, or change repo settings.
