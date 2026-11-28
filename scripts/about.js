// /about/: who runs DuePls, how figures are verified, and what it is not. Facts only, no invented people or numbers.
export const REPO_URL = 'https://github.com/switchinrole-create/duepls';

export function aboutBody({ checked, jurisdictions, companies }) {
  return `<section class="card">
  <h2 style="margin-top:0">Why DuePls exists</h2>
  <p>Freelancers and small businesses do the work, then wait weeks or months to be paid. In the UK and EU the law already gives them interest and fixed compensation when a business client pays late, but most never claim it because working out the amount, and the right words, is a hassle. DuePls makes that take one minute, for free.</p>
</section>
<section class="card">
  <h2 style="margin-top:0">Who runs it</h2>
  <p>DuePls is a small independent project: no investors, no advertising, no tracking. It is not a law firm, debt collector or financial service. It is built and maintained with the help of AI tools, and every legal figure is checked against official sources as described below. The code is <a href="${REPO_URL}" rel="noopener">open source</a>, so anyone can inspect exactly how each number is calculated.</p>
</section>
<section class="card">
  <h2 style="margin-top:0">How the numbers are verified</h2>
  <ul>
    <li><b>Primary sources only.</b> Reference rates come from the European Central Bank, Bank of England, Deutsche Bundesbank, Oesterreichische Nationalbank and national official journals. Each country page links its source.</li>
    <li><b>Checked every six months.</b> Reference rates change on 1 January and 1 July and are re-checked then. Last check: ${checked}.</li>
    <li><b>No guessing.</b> If the official rate for a period isn't on file yet, the calculator asks you to enter it instead of estimating.</li>
    <li><b>Tested.</b> Calculations are covered by automated tests, including worked examples published by government bodies (for example Ireland's Department of Enterprise).</li>
    <li><b>Company data as reported.</b> Payment times for ${companies} come from the UK Government's payment practices register (Open Government Licence v3.0). We show what each company reported; values that look like filing errors are flagged, not ranked.</li>
  </ul>
</section>
<section class="card">
  <h2 style="margin-top:0">Coverage</h2>
  <p>${jurisdictions}. Letters are available in English, German, French, Spanish, Italian and Dutch.</p>
</section>
<section class="card">
  <h2 style="margin-top:0">Found a mistake?</h2>
  <p>Please tell us. <a href="${REPO_URL}/issues/new" rel="noopener">Open a correction request</a>; verified errors are fixed promptly and the fix is visible in the public history.</p>
</section>`;
}
