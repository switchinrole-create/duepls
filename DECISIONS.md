# DECISIONS
| Date | Decision | Reason | Assumption |
|---|---|---|---|
| 2026-11-28 | Chose DuePls (late-payment interest + letters) | Scored 74/100, highest; nomad day-trackers are saturated (10+ iOS apps) | Freelancers will pay for automated chasing; the calculator itself stays free (SEO magnet) |
| 2026-11-28 | Static site, no backend | Zero cost, zero personal data | Pro validated by signups before building the backend |
| 2026-11-28 | Reference rates are editable defaults | Rates change every 6 months; search results conflicted | Users can verify via official links; honesty > convenience |
| 2026-11-28 | Scope UK/IE/DE/FR/EU-default first | Clear statutory rules, English-searching freelancers | Add NL/ES/IT/AU next |
| 2026-11-28 | Rate history table instead of a single editable default | Red team: the ECB default of 2.65 % was wrong (official H2 2026 rate is 2.40 %), and EU rates change each half-year | Accuracy is the moat; refuse rather than guess |
| 2026-11-28 | UK uses one fixed rate, EU rates change per half-year | UK Act fixes the rate when the debt becomes overdue; EU states apply each half-year's rate | Per-country quirks (BE rounding, AT) to be added later |
| 2026-11-28 | Position: tool-agnostic and multi-country | UK is served (OSBC free calculator, FreeAgent InvoiceReminder free but FreeAgent-only, Chaser $259/mo); no cheap multi-country, invoice-tool-agnostic option found | EU freelancers are the wedge, not UK |
| 2026-11-28 | Deploy via a gh-pages branch | The Pages settings API is blocked from this session; GitHub enabled Pages automatically from the branch | CI rebuilds on every push to main |
| 2026-11-28 | Owner handed off; distribution is SEO-only | Owner cannot keep doing manual steps | Organic search takes 4–12 weeks; extend the kill window to 60 days because no community posting is happening |
| 2026-11-28 | Did not add Belgium or Austria | Search found no primary source for their H2 2026 rates (BE is published in the Moniteur belge; AT is OeNB base rate + 9.2) | Same rule as before: no unverified legal numbers |
| 2026-11-28 | Built an embeddable widget with a credit link outside the iframe | It's the only growth loop that works without the owner's accounts: a backlink from each embed | The iframe itself passes little SEO value; the plain <a> credit does |
| 2026-11-28 | Letter-template pages per country | "late payment letter template" is a high-intent query family; reuses the existing letter engine, so zero new logic | Letters as plain text (pre) index better than in a textarea |
| 2026-11-28 | Compensation rules carry their own text | Removed the UK special-cases in build.js; Irish tiers were wrong (flat €40 instead of 40/70/100) | Each jurisdiction owns its rules, so adding a country needs no build changes |
| 2026-11-28 | Ship Autopilot Lite (.ics calendar) before the real Autopilot | Paid Autopilot needs a backend and email sending (cost and complexity); a calendar file gives 80% of the value at zero cost | Paid tier later = auto-send + "mark paid" + daily recalculation; Lite won't cannibalise it, because those three are what people would pay for |
| 2026-11-28 | Feature freeze until signup data arrives | 7 cycles shipped a calculator, 17 SEO pages, letters, a widget and calendar reminders. More features without data is building blind and spends credits | Search traffic needs 4–12 weeks; the next decision point is the late-January signup count |
| 2026-11-28 | Add a $9 PDF kit (one-off) before Autopilot | The MVP had no way to take money. Landolio sells a similar toolkit for £19, which shows people pay for this; a PDF needs no backend | Gumroad needs the owner account (5 min); the site section stays hidden until then |
| 2026-11-28 | Links moved to src/config.js; kit CTA on letter pages | One place for external URLs; letter-page visitors have the highest intent to buy | North-star switches to kit sales now that money can be taken |
