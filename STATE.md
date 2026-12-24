# STATE (2026-12-24, after cycle 55)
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

## Companies that must file (cycle 49)
/payment-practices-report/: free browser calculator for the UK statutory report, linked from every company page and the footer. Paid product: Payment Practices Filing Pack ($49 Excel workbook), delivered to the owner to list on Gumroad. The workbook is not in this public repo. When the listing exists, set PACK_URL in src/config.js and the offer appears.
Evidence (register, Dec 2026): about 3,900 reports cover periods ending in December 2025, and 3,342 were filed in January 2026. Of 14,799 reports for periods ending Jul 2025 to Oct 2026, 24% have a filing date more than 30 days after the period end.
Kill threshold: no Pack sale by 28 Feb 2027 (after the January peak) → stop work on it, keep the free page.

## Free traffic pages for the filing and retention topics (cycle 50)
- /guides/payment-practices-report-deadline/: deadline by financial year end (recalculated on each build), share of reports published late.
- /payers/retentions/: large companies that report retention clauses in construction contracts, ahead of the proposed ban. Rebuilt weekly.
- /guides/unpaid-retention-letter-uk/ (cycle 51): retention claim letter for subcontractors, linked from the retentions page, with the kit offer. The kit offer was removed from the filing deadline guide (wrong audience). llms.txt now lists the newer pages.
- /guides/directors-report-payment-practices-wording/ (cycle 52): example wording for the new directors' report rule (SI 2025/1152). First applies to calendar-year companies for the year ending 31 Dec 2026.
- Filing Pack corrected in cycle 52: the first version told buyers to repeat the directors' report wording per half-year. The law asks for full-year figures. Only the corrected file may be sold.
- Filing Pack is still not on Gumroad (checked 2026-12-24).

## Kit listing (cycle 54)
A mobile buyer check found the $6 listing has no cover or preview, a seller name in Korean, and a PDF only, though buyers must edit the letters. Prepared for the owner: cover, thumbnail, 2 page previews, an editable Word version, a corrected PDF and new description. Until the Word file is on Gumroad, the site must keep saying "PDF".

## Gumroad automation (cycle 55)
Gumroad's API (checked in its open source code) can create products, replace files, add covers and rename the seller. A tested script waits in the owner's session. It needs one access token, saved as a network secret for api.gumroad.com. Listing images are in assets/listing/.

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
