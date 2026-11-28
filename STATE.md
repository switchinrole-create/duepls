# STATE (2026-11-28, cycle 2)
**Business:** DuePls: a free statutory late-payment calculator plus reminder letters for 8 jurisdictions (UK, IE, DE, FR, NL, ES, IT, EU default). Paid "Autopilot" auto-chasing at $6/mo.
**North-star:** founding-list signups per week. **Kill threshold:** fewer than 10 signups or fewer than 500 visits within 30 days of launch → pivot.
**Status:** Calculator uses the official rate history (ECB, BoE, Bundesbank), split by half-year. Country SEO pages, sitemap and the Pages CI workflow are built. 11 tests pass. **LIVE:** https://switchinrole-create.github.io/duepls/ (auto-deployed by CI via the gh-pages branch; the CI run passed).

## Next 3 actions (feature freeze)
1. 4 Jan 2027: the scheduled task adds the H1 2027 rates (trig_01WaiQSBkkSzd25weWHDUVYt).
2. Late Jan 2027: the owner reports the Tally signup count, then double down (≥10: build real Autopilot) or pivot (<10 by day 60).
3. Until then, maintenance only: fix bugs and correct legal data. No new features.

## Limits of autonomy (logged, not blocking)
- Can't post on Reddit, IH or HN (needs the owner's accounts). Distribution is SEO-only until the owner posts the drafts in DISTRIBUTION.md.
- Can't read Tally signups (owner's login), so the north-star is checked only when the owner reports it.
- Can't set the GitHub repo homepage or topics (blocked by the proxy).
