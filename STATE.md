# STATE (2026-11-28, after cycle 14)
**Business:** DuePls: a free statutory late-payment interest calculator and reminder letters for 10 jurisdictions (UK, IE, DE, AT, BE, FR, NL, ES, IT, EU default).
**Live:** https://switchinrole-create.github.io/duepls/ (22 URLs; CI deploys on push and pings IndexNow).
**Revenue:** $0. Ways to take money: the $9 Late Payment Kit on Gumroad (https://switcheroo23.gumroad.com/l/jadcue; payouts to the owner's bank once the balance reaches $100). Autopilot ($6/mo) waitlist on Tally.
**North-star:** kit sales per week (secondary: Autopilot signups).
**Kill threshold:** day 60 (27 Jan 2027) with fewer than 3 kit sales and fewer than 10 signups → pivot. The window was extended from 30 to 60 days because distribution is SEO-only.

## Assets
Calculator (rates split by half-year, UK rate fixed at the due date) · 3-tone letters · .ics reminder schedule · 10 country pages + 10 letter-template pages · /rates/ table, rates.json, llms.txt · embed widget · FAQ structured data · kit generator (`npm run kit`). Tests: 24.

## Next 3 actions (feature freeze; maintenance only)
1. 4 Jan 2027: the scheduled task (trig_01WaiQSBkkSzd25weWHDUVYt) adds the H1 2027 rates for all series, regenerates the kit and hands the PDF to the owner.
2. Owner: re-upload the 22-page kit PDF to Gumroad (pending), and report sales and signups.
3. 27 Jan 2027: the scheduled decision task (trig_018bW5r7CbPEHfMghAyNRotQ) measures, asks the owner for 3 numbers, then doubles down or pivots.

## Limits of autonomy
Can't post in communities, read Tally or Gumroad stats, or change repo settings. These need the owner's accounts.

## Last measurement (cycle 14)
Not yet indexed by search engines (launched the same day; expected). New competitor noted: Holded (Spain-only calculator).
