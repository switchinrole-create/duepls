// /legal/ page: privacy, terms, data sources, corrections and right of reply.
export const ISSUES_URL = 'https://github.com/switchinrole-create/duepls/issues/new';

export function legalBody(updated) {
  return `<section class="card">
  <h2 style="margin-top:0">Privacy</h2>
  <p><b>The calculator, letters, calendar file and company pages collect nothing.</b> Every figure you type is processed in your own browser and is never sent to us. If you include the optional "check this calculation" link in a letter, that link contains only the country, amount and dates (never names), and whoever opens it loads this site like any visitor. We use no cookies, analytics or trackers.</p>
  <p><b>Hosting:</b> the site is served by GitHub Pages, which may log technical data such as IP addresses for security (see GitHub's privacy statement).</p>
  <p><b>Autopilot waitlist (optional):</b> if you join, the form (hosted by Tally) collects your email address and country. We use them only to tell you about Autopilot, never sell or share them, and delete them on request. Legal basis: your consent (GDPR art. 6(1)(a)), which you can withdraw at any time.</p>
  <p><b>Purchases:</b> the Late Payment Kit is sold through Gumroad, which processes payment details under its own privacy policy. We receive only what Gumroad shares to deliver the product.</p>
  <p><b>Your rights:</b> access, correction, deletion and objection. Ask via the contact link below. You may also complain to your data protection authority.</p>
</section>
<section class="card">
  <h2 style="margin-top:0">Terms of use</h2>
  <p><b>Not legal advice.</b> DuePls gives general information and calculations based on published statutory rules. It is not a law firm and does not give legal, tax or financial advice. Check your contract and, for significant amounts, get professional advice before acting.</p>
  <p><b>No guarantee.</b> We verify rates against official sources and test our calculations, but laws and rates change and errors are possible. The service is provided "as is", without warranties of accuracy, completeness or fitness for a purpose.</p>
  <p><b>Liability.</b> To the extent the law allows, we are not liable for losses arising from use of the site. For paid products, our total liability is limited to the price you paid. Nothing here limits liability that cannot legally be limited, or your statutory consumer rights.</p>
  <p><b>Paid kit.</b> Sold by Gumroad as merchant of record under its terms. If the kit is defective or not as described, ask for a refund via the contact link and we will refund it.</p>
  <p><b>Reuse.</b> The site's code is open source. Rate data (rates.json) is licensed under CC BY 4.0: reuse it freely with a link back. The company dataset (payers.csv) is derived from Open Government Licence v3.0 data and may be reused under that licence with the same attribution.</p>
</section>
<section class="card">
  <h2 style="margin-top:0">Data sources</h2>
  <p><b>Interest rates:</b> European Central Bank, Bank of England, Deutsche Bundesbank, Oesterreichische Nationalbank and national official journals, linked on each page.</p>
  <p><b>UK company payment times:</b> the UK Government's payment practices reporting service. Contains public sector information licensed under the Open Government Licence v3.0. Figures are shown <b>exactly as each company reported them</b>. We do not verify or rate them, and values outside 1–180 days are flagged as possible filing errors and left out of rankings.</p>
</section>
<section class="card">
  <h2 style="margin-top:0">Corrections and right of reply</h2>
  <p>If a rate, calculation or company figure is wrong, or a company wants to point out a corrected filing or add context, <a href="${ISSUES_URL}" rel="noopener">open a correction request</a>. We review requests and fix verified errors promptly. Company figures mirror the official register; if a company corrects its filing there, our page updates at the next weekly refresh.</p>
  <p class="small">Contact: <a href="${ISSUES_URL}" rel="noopener">${ISSUES_URL.replace('https://', '')}</a> · Last updated ${updated}</p>
</section>`;
}
