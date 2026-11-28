// /payment-terms/: legal limits on B2B payment terms. Only rules that are well established or consistent
// across sources are stated; countries with conflicting sources are pointed to local advice instead.
export const TERMS_ROWS = [
  ['EU baseline (Directive 2011/7/EU)', '30 days after the invoice', 'Over 60 days only if expressly agreed and not grossly unfair to the supplier. Public authorities: 30 days (60 in limited cases).'],
  ['United Kingdom', '30 days after the invoice (Late Payment Act)', 'No general cap today. The Commercial Payments Bill, not yet law, would cap private-sector terms at 60 days.'],
  ['France', '30 days', 'Maximum 60 days from the invoice date, or 45 days end of month if the contract says so (Code de commerce, art. L441-10).'],
  ['Germany', '30 days after the invoice (§ 286 BGB)', 'Over 60 days only if expressly agreed and not grossly unfair to the supplier (§ 271a BGB).'],
  ['Spain', '30 days', '60 days is a hard ceiling that cannot be extended by agreement (Ley 3/2004).'],
];

export function termsBody(esc) {
  const rows = TERMS_ROWS.map(([c, d, m]) => `<tr><td><b>${esc(c)}</b></td><td>${esc(d)}</td><td>${esc(m)}</td></tr>`).join('');
  return `<div class="card" style="overflow-x:auto"><table class="rates"><thead><tr><th>Where</th><th>If no term is agreed</th><th>Maximum you can agree</th></tr></thead><tbody>${rows}</tbody></table></div>
  <p class="small">Ireland, Austria, Belgium, Italy and the Netherlands implement the EU rules, and some set stricter caps (sources disagree on the details), so check your local rules or a lawyer before relying on a long term.</p>
  <h2>How to protect yourself before you start</h2>
  <ol>
    <li><b>Put the payment term in writing</b> (for example 30 days from the invoice date), in your proposal or contract and on every invoice.</li>
    <li><b>Say that statutory interest and compensation apply to late payment.</b> Clients who have agreed to it up front pay faster, and you never have to argue that it applies.</li>
    <li><b>Check the client first.</b> Large UK companies publish how fast they pay: <a href="../payers/">search their payment times</a>.</li>
    <li><b>Invoice promptly and to the right person.</b> Ask who handles accounts payable and what they need (PO number, VAT details).</li>
  </ol>
  <p>If they pay late anyway: <a href="../">calculate what you're owed</a>, send a <a href="../uk/late-payment-letter/">reminder letter</a>, and if that fails, see <a href="../next-steps/">small claims and payment orders</a>.</p>
  <p class="small">General information, not legal advice. Rules change: the EU is negotiating a stricter late-payment regulation, and the UK bill above is still in Parliament.</p>`;
}
