// "They still won't pay": which official procedure fits, from where you are, where the client is,
// the amount and whether the debt is disputed. Pure logic, no DOM, so it is testable.

const ESCP = {
  name: 'European Small Claims Procedure',
  what: 'A written court procedure for cross-border claims up to €5,000, with standard forms and usually no hearing. It works even if the client disputes the debt.',
  url: 'https://e-justice.europa.eu/topics/taking-legal-action/european-judicial-atlas-civil-matters/small-claims_en',
};
const EPO = {
  name: 'European Payment Order',
  what: 'A standard-form procedure for undisputed cross-border money claims of any amount. If the client does not object within 30 days of being served, the order becomes enforceable across the EU.',
  url: 'https://e-justice.europa.eu/topics/taking-legal-action/european-judicial-atlas-civil-matters/european-payment-order_en',
};

/** Domestic routes; links only where the official page has been verified. */
export const DOMESTIC = {
  uk: { name: 'Money Claim Online (England and Wales)', what: 'File a court claim online. Scotland and Northern Ireland have their own procedures.', url: 'https://www.gov.uk/make-court-claim-for-money' },
  de: { name: 'Mahnverfahren (court payment order)', what: 'Apply online for a court payment order (Mahnbescheid). If the client does not object, you can enforce it.', url: 'https://www.online-mahnantrag.de' },
  fr: { name: 'Injonction de payer (order for payment)', what: 'Ask the commercial or judicial court for an order for payment, on paper or online.', url: 'https://entreprendre.service-public.gouv.fr/vosdroits/F38156?lang=en' },
  at: { name: 'Mahnverfahren (court payment order)', what: 'Austrian courts issue a conditional payment order on application. Ask the district court or a lawyer.' },
  es: { name: 'Proceso monitorio (order for payment)', what: 'A fast court procedure for documented debts. Ask the local court or a lawyer.' },
  it: { name: 'Decreto ingiuntivo (order for payment)', what: 'A court payment order based on documents such as invoices. Usually filed by a lawyer.' },
  nl: { name: 'Claim at the kantonrechter', what: 'Claims up to €25,000 go to the subdistrict court; a bailiff (deurwaarder) can help start the case.' },
  be: { name: 'Belgian court or bailiff procedure', what: 'Ask a bailiff (huissier/gerechtsdeurwaarder) about the procedure for uncontested debts, or go to court.' },
  ie: { name: 'Claim in the Irish courts', what: 'Smaller debts go to the District Court. Ask the Courts Service or a solicitor.' },
};

export const EU_MEMBERS = new Set(['ie', 'de', 'at', 'be', 'fr', 'nl', 'es', 'it', 'eu']); // 'eu' = another EU country except Denmark

/**
 * @param {{you: string, client: string, amount: number, disputed: boolean}} q
 * country codes: our jurisdictions, plus 'dk' (Denmark) and 'other' (outside the EU and UK)
 * @returns {{routes: Array<{name, what, url?}>, notes: string[]}}
 */
export function nextSteps({ you, client, amount, disputed }) {
  const routes = [];
  const notes = [];
  const crossBorderEu = EU_MEMBERS.has(you) && EU_MEMBERS.has(client) && !(you === client && you !== 'eu');

  if (crossBorderEu) {
    if (!disputed) routes.push(EPO);
    if (amount <= 5000) routes.push(ESCP);
    if (disputed && amount > 5000) notes.push('For disputed cross-border claims over €5,000 the EU fast-track procedures do not fit: you need an ordinary court claim, usually in the client\'s country. Get local legal advice.');
  } else if (you === client && DOMESTIC[you]) {
    routes.push(DOMESTIC[you]);
    if (disputed) notes.push('Payment orders are meant for undisputed debts. If the client contests the claim it becomes an ordinary court case, so consider mediation or legal advice first.');
  } else if ((you === 'uk') !== (client === 'uk') && client !== 'other' && client !== 'dk') {
    notes.push('Since Brexit, the EU cross-border procedures no longer apply between the UK and EU countries. You usually have to claim in the client\'s country under its own rules.');
    if (DOMESTIC[client]) routes.push(DOMESTIC[client]);
  } else {
    notes.push(client === 'dk'
      ? 'Denmark does not take part in the European Small Claims or European Payment Order procedures. Claim through the Danish courts with local advice.'
      : 'Outside the EU and UK there is no common procedure. Check the rules in the client\'s country, and whether your contract names a court or arbitration.');
  }
  notes.push('Before going to court, send the final notice from DuePls and keep copies of the invoice, contract and every reminder. Most debts are paid at that stage.');
  return { routes, notes };
}
