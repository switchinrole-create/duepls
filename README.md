# DuePls: late payment interest calculator for freelancers

**Live:** https://switchinrole-create.github.io/duepls/

When a business client pays late, UK and EU law gives you statutory interest plus fixed compensation (£40–£100 or €40), even if your contract doesn't mention it. DuePls works out the exact amount and drafts a reminder letter (friendly, firm or final) that cites the law.

- **10 jurisdictions:** UK, Ireland, Germany, Austria, Belgium, France, Netherlands, Spain, Italy, plus an EU default.
- **Rates table and open data:** [/rates/](https://switchinrole-create.github.io/duepls/rates/) · [rates.json](https://switchinrole-create.github.io/duepls/rates.json) (free to reuse with a link back).
- **Official rate history:** ECB, Bank of England, Bundesbank, OeNB and Belgian rates, applied per half-year. The UK uses one rate for the whole debt, fixed on the day it became overdue.
- **Refuses to guess:** if a period's official rate isn't on file yet, you're asked to enter it.
- **Does your client pay on time?** [/payers/](https://switchinrole-create.github.io/duepls/payers/): payment times for 6,000+ large UK companies from the government's payment-practices register (Open Government Licence v3.0), refreshed weekly.
- **Payment practices report calculator:** [/payment-practices-report/](https://switchinrole-create.github.io/duepls/payment-practices-report/) turns an invoice CSV into the figures large UK companies must publish.
- **No tracking, no sign-up:** everything runs in your browser.

## Develop
```bash
npm test          # node:test, no dependencies
npm run build     # writes dist/ (one SEO page per country + sitemap)
```
Rates live in `src/jurisdictions.js`. Add a row every 1 Jan and 1 Jul, citing the official source. Pull requests adding countries are welcome; please include a primary legal source.

Not legal advice.
