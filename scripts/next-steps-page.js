// Body of /next-steps/: the chooser form, result area and plain-text explanation of the EU procedures.
/** `opts(extra)` returns <option> HTML for the country selects. */
export function nextStepsBody(opts) {
  return `<section class="card"><div class="grid">
      <div><label for="you">Where you are based</label><select id="you">${opts([['other', 'Outside the EU and UK']])}</select></div>
      <div><label for="client">Where the client is based</label><select id="client">${opts([['dk', 'Denmark'], ['other', 'Outside the EU and UK']])}</select></div>
      <div><label for="amount">Amount owed (€ or £)</label><input id="amount" type="number" min="0" step="1" value="2500"></div>
    </div>
    <p><label style="display:inline"><input id="disputed" type="checkbox" style="width:auto"> The client disputes the invoice</label></p></section>
  <div id="result" aria-live="polite"></div>
  <h2>The two EU-wide procedures</h2>
  <p><b>European Small Claims Procedure:</b> cross-border claims up to €5,000, done in writing with standard forms, usually without a hearing. It works for disputed claims too. Not available in Denmark.</p>
  <p><b>European Payment Order:</b> undisputed cross-border money claims of any amount. If the client does not object within 30 days of being served, the order can be enforced in other EU countries. Not available in Denmark.</p>
  <p class="small">Since Brexit these procedures do not apply between the UK and EU countries. This page is general information, not legal advice; court fees and rules vary by country.</p>
  <script type="module" src="../src/next-steps.js"></script>`;
}
