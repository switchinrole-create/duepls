# STATE (2026-11-28, cycle 2)
**Business:** DuePls: a free statutory late-payment calculator plus reminder letters for 8 jurisdictions (UK, IE, DE, FR, NL, ES, IT, EU default). Paid "Autopilot" auto-chasing at $6/mo.
**North-star:** founding-list signups per week. **Kill threshold:** fewer than 10 signups or fewer than 500 visits within 30 days of launch → pivot.
**Status:** Calculator uses the official rate history (ECB, BoE, Bundesbank), split by half-year. Country SEO pages, sitemap and the Pages CI workflow are built. 11 tests pass. **LIVE:** https://switchinrole-create.github.io/duepls/ (auto-deployed by CI via the gh-pages branch; the CI run passed).

## Next 3 actions
1. Register the site in Google Search Console (free) and submit sitemap.xml. → HUMAN (needs a Google login)
2. Set PRO_URL to a free Tally form or Gumroad page. → HUMAN
3. Build an embeddable widget (backlink loop), then a minimal Autopilot prototype for once ~20 signups arrive.

## Human actions needed
- Create a free waitlist form or payment link and paste the URL into PRO_URL in src/app.js.
- Post the replies in DISTRIBUTION.md from your own accounts.
- Maintenance on 1 Jan 2027: add the H1 2027 rows to REFERENCE_RATES. The page refuses to guess until those rows exist.
