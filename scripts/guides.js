// Long-form answers to the exact questions people search. Figures come from the live rate data
// (passed in as `facts`), so guides update automatically when rates change.

export function guides(f) {
  return [
    {
      slug: 'late-payment-interest-rates-2027',
      title: 'Late payment interest rates from 1 January 2027: UK and EU',
      description: `Statutory late payment interest from 1 January 2027: UK ${f.uk2027}, Germany ${f.de2027}, France ${f.fr2027}, most EU countries ${f.eu2027}. Old and new rates, and which one applies to your invoice.`,
      intro: `The statutory interest you can charge business clients who pay late goes up on 1 January 2027 in every country listed below. The UK rate goes from ${f.uk2026} to ${f.uk2027}, and Germany from ${f.de2026} to ${f.de2027}.`,
      sections: [
        ['Old and new rates', f.changeTable],
        ['Which rate applies to my invoice?', `<p><b>UK:</b> the rate is fixed for the whole debt on the day it becomes overdue. An invoice that became overdue on or before 31 December 2026 stays on the earlier rate (${f.uk2026} for the second half of 2026), even if it is still unpaid in 2027. One that becomes overdue from 1 January to 30 June 2027 carries ${f.uk2027}.</p><p><b>EU countries:</b> interest is worked out period by period. Days late up to 31 December 2026 use the old rate, and days from 1 January 2027 use the new one. The calculator splits this for you.</p>`],
        ['Why the rates went up', '<p>Statutory rates follow central bank rates. The Bank of England raised Bank Rate from 3.75% to 4% on 5 November 2026. The European Central Bank raised its main refinancing rate from 2.40% to 2.65% in September and to 2.90% in December 2026.</p>'],
        ['What to update', '<p>Check any reminder template, invoice footer or spreadsheet that has a percentage typed into it. A clause that refers to "the statutory rate" needs no change. The fixed compensation stays the same: £40, £70 or £100 in the UK, and at least €40 per invoice in the EU.</p>'],
      ],
      faq: [
        ['What is the UK late payment interest rate for 2027?', `${f.uk2027} a year for business debts that become overdue between 1 January and 30 June 2027: Bank Rate of 4% plus 8 percentage points. The rate for July to December 2027 depends on Bank Rate on 30 June 2027.`],
        ['What is the German B2B default interest rate (Verzugszinsen) from January 2027?', `${f.de2027} a year between businesses: the Bundesbank base rate of 2.02% plus 9 percentage points under § 288 BGB.`],
        ['When will the rates change again?', 'On 1 July 2027, if the central bank rates have moved by then.'],
      ],
      links: [['Calculate what you are owed', '../../'], ['Current rates in one table', '../../rates/'], ['Reminder letters', '../../uk/late-payment-letter/']],
    },
    {
      slug: 'payment-practices-report-deadline',
      audience: 'payer', // read by companies that owe money, so no late-payment kit
      title: 'Payment practices report deadlines: when to publish (UK)',
      description: 'UK payment practices reports are due within 30 days of each six-month period. Deadlines by financial year end, including 30 January 2027 for periods ending 31 December 2026.',
      intro: 'Large UK companies and LLPs must publish a payment practices report within 30 days of the end of each reporting period. For periods ending 31 December 2026, the last day is 30 January 2027, a Saturday.',
      sections: [
        ['Deadlines by financial year end', `<p>A 12-month financial year has two reporting periods of six months. Find your year end:</p><div class="card" style="overflow-x:auto"><table class="rates"><thead><tr><th>Year end</th><th>Period ends</th><th>Publish by</th></tr></thead><tbody>${f.deadlineRows}</tbody></table></div><p>A financial year of nine months or less has one report. A year longer than 15 months has three.</p>`],
        ['How many companies miss it', '<p>We compared the end date and first filing date of every report in the government register for periods ending between 1 July 2025 and 30 June 2026. Of 12,464 reports, 3,129 (25%) were published more than 30 days after the period ended. For the period ending 31 December 2025, 1,117 of 3,755 reports were published on the last day.</p><p class="small">Register data as of 24 December 2026. If a company replaced an incorrect report and the first one was deleted, the register shows only the later date, so some of these may have been on time originally.</p>'],
        ['What happens if you are late', '<p>Not publishing within the filing period is a criminal offence by the business and by every director, or every designated member of an LLP, punishable by a fine. A director who took all reasonable steps to get the report out on time has a defence. If you know you will be late, the guidance asks you to email <span style="overflow-wrap:anywhere">paymentpracticesreporting@businessandtrade.gov.uk</span> and publish through the usual service.</p>'],
        ['What to do first', '<p>Check that you have a Companies House account and your company authentication code. A new code can take up to 5 working days to arrive by post. Then export the invoices paid and due in the period, work out the figures, and agree a time for a director to approve the report.</p>'],
      ],
      faq: [
        ['Is the deadline extended if it falls on a weekend?', 'The guidance says 30 days and does not mention an extension for weekends or bank holidays. Publish before the weekend to be safe.'],
        ['Can I correct a report after publishing it?', 'You cannot edit it. Publish a corrected report, then email the department to ask for the incorrect one to be deleted.'],
      ],
      links: [['Work out your figures from an invoice export', '../../payment-practices-report/'], ['Search published reports', '../../payers/']],
    },
    {
      slug: 'directors-report-payment-practices-wording',
      audience: 'payer',
      title: "Payment practices in the directors' report: example wording (UK)",
      description: "Large UK companies must include supplier payment figures in the directors' report for financial years beginning on or after 1 January 2026. What to include, with example wording to copy.",
      intro: "For financial years beginning on or after 1 January 2026, large UK companies must include supplier payment figures in their directors' report. For calendar-year companies, the year ending 31 December 2026 is the first one covered. Here is what to include, with wording to copy.",
      sections: [
        ['Who it applies to', "<p>Companies that are large under the Companies Act 2006, which generally means exceeding two of these three: £54 million turnover, £27 million balance sheet total, 250 employees. It does not apply to LLPs, to a company's first financial year, or to a subsidiary covered by its parent's group directors' report for a year ending on or before its own.</p>"],
        ['Use full-year figures, not the half-year ones', "<p>The figures cover the whole <b>financial year</b>. The reports on the GOV.UK service each cover part of the year, usually six months. Averaging the two half-year reports can give the wrong answer, because each half usually has a different number of payments.</p><p>Example: 100 payments averaging 20 days in the first half and 300 averaging 40 days in the second half give a full-year average of 35 days, not 30.</p><p>To get the full-year figures, use every invoice paid or due in the year. In our free calculator, set the first and last day to your financial year and ignore the publishing date it shows.</p>"],
        ['Example wording', `<section class="card"><pre style="white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;margin:0"><b>Supplier payment practices and performance</b>

The payment period in the company's standard payment terms with its suppliers is [30] days from [receipt of a valid invoice].

[The standard payment terms did not change during the year.]
[or: On [date] the standard payment period changed from [x] to [y] days. Before the change, the company [describe how suppliers were notified or consulted].]

In the financial year ended [date], the average time taken to make payments under qualifying contracts was [x] days.

Payments made in the year, by time taken:
Within 30 days: [x]%, £[amount]
31 to 60 days: [x]%, £[amount]
On or after day 61: [x]%, £[amount]

Of the payments that fell due in the year, [x]% were not made within the payment period. The total sum of these payments was £[amount].</pre></section><p>This is our own example, not official wording. Agree the final text with your auditor, who must report on whether the directors' report is consistent with the accounts.</p>`],
        ['Details that are easy to miss', '<ul><li>Day 1 is the day after you receive the invoice or other notice of the amount.</li><li>A payment is made when the supplier receives it, not when you send it. Delays you are not responsible for do not count.</li><li>Unpaid invoices stay out of the average, but count as late if they fell due in the year.</li><li>Contracts for financial services are left out.</li></ul>'],
      ],
      faq: [
        ["Does this replace the reports on the GOV.UK service?", "No. The duty to publish reports on the government service continues, and the directors' report is an additional requirement."],
        ['Where is the rule?', "Part 9 of Schedule 7 to the Large and Medium-sized Companies and Groups (Accounts and Reports) Regulations 2008, added by the Companies (Directors' Report) (Payment Reporting) Regulations 2025 (SI 2025/1152)."],
      ],
      links: [['Work out your figures from an invoice export', '../../payment-practices-report/'], ['Reporting deadlines by financial year end', '../payment-practices-report-deadline/'], ['Read the Regulations', 'https://www.legislation.gov.uk/uksi/2025/1152/made']],
    },
    {
      slug: 'unpaid-retention-letter-uk',
      title: 'Unpaid retention: how to get it released, with a letter (UK)',
      description: 'Free letter to claim unpaid construction retention in the UK, when each half is due, what to do if the main contractor blames the main contract, and the interest you can add.',
      intro: 'Retention is your money: the contractor holds part of it back until the work is finished and defects are fixed. It is often forgotten or paid late. Here is when it is due and a letter to ask for it.',
      sections: [
        ['1. Find your release dates', '<p>Look in your subcontract for two dates. Commonly, half of the retention is released at practical completion and the other half at the end of the defects liability period, often 6 to 12 months later. Your own contract decides, so note the exact clause.</p><p>Then check that you have fixed any defects you were told about, and put together proof of completion.</p>'],
        ['2. Send this letter', `<section class="card"><pre style="white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;margin:0">Subject: Release of retention, [project name], subcontract [reference]

Dear [name],

We completed our work on [project] on [date]. Under clause [number] of our subcontract, [the first half / the second half / all] of the retention became due for release on [date].

The amount outstanding is £[amount]. Our records show no outstanding defects notified to us.

Please pay this amount by [date, for example 7 days from today] to:
[account name, sort code, account number]

If you believe any part is not due, please tell us in writing by the same date, with the amount, the reason and the clause you rely on.

If the retention is not paid, we reserve the right to claim statutory interest and compensation under the Late Payment of Commercial Debts (Interest) Act 1998, and to refer the dispute to adjudication.

Regards,
[your name, company, phone]</pre></section><p>Delete the sentence about defects if any are still open.</p>`],
        ['3. If they say they are waiting for someone else', '<p>Two common replies are worth checking against the <a href="https://www.legislation.gov.uk/ukpga/1996/53/part/II" rel="noopener">Construction Act 1996</a>, which covers most construction contracts in England, Wales and Scotland but not work on a home for the person who lives there:</p><ul><li><b>"We have not been paid yet."</b> Under section 113, a term that makes your payment depend on them being paid by someone else has no effect, unless that someone else is insolvent.</li><li><b>"The main contract is not signed off."</b> Under section 110(1A), making your payment depend on obligations under another contract being performed does not count as an adequate payment mechanism. In that case standard rules from the government\'s Scheme can apply instead. There are exceptions, so get advice if the sum is large.</li></ul>'],
        ['4. Add interest if it stays unpaid', `<p>Retention under a business-to-business contract can earn statutory interest once it is overdue, unless the contract sets its own substantial remedy for late payment. The rate for debts becoming overdue now is <b>${f.ukRate}</b> a year, plus £40, £70 or £100 in fixed compensation. ${f.ukRetentionExample}</p><p><a class="btn primary" href="../../uk/">Work out the interest and get a letter →</a></p>`],
        ['5. If they still do not pay', '<p>Under section 108 you can refer a dispute under a construction contract to adjudication, which is usually much faster than court. For smaller sums, compare the adjudicator\'s fees with a money claim in the county court. In England and Wales you normally have six years from the date the money was due to start a claim. Scotland has a shorter limit.</p>'],
      ],
      faq: [
        ['Is retention being banned in the UK?', 'The Commercial Payments Bill, now in the House of Commons, would ban retention clauses in the construction sector. It is not law yet, so existing clauses still apply.'],
        ['What if the contractor has gone out of business?', 'You are normally an unsecured creditor for the retention. Contact the administrator or liquidator quickly and submit a claim with your contract and invoices.'],
      ],
      links: [['See which large companies still use retentions', '../../payers/retentions/'], ['Calculate late payment interest (UK)', '../../uk/'], ['Your options if a client will not pay', '../../next-steps/']],
    },
    {
      slug: 'charge-interest-late-invoice-uk',
      title: 'How to charge interest on a late invoice in the UK (step by step)',
      description: `UK businesses can add statutory interest of ${f.ukRate} a year plus £40–£100 compensation to late B2B invoices. Exactly how to work it out and claim it.`,
      intro: 'If a business client pays you late in the UK, the law already gives you interest and fixed compensation. You do not need it in your contract. Here is how to claim it, step by step.',
      sections: [
        ['Who can claim', '<p>The Late Payment of Commercial Debts (Interest) Act 1998 covers invoices between businesses, including sole traders and freelancers billing companies. It does not apply to consumers. A rate agreed in your contract replaces the statutory one, so check your terms first.</p>'],
        ['Step 1: Work out the rate', `<p>The statutory rate is the Bank of England base rate plus 8 percentage points. The base rate that counts is the one in force on 30 June or 31 December before the debt became overdue, and that rate is fixed for the whole debt. For debts that became overdue recently it is <b>${f.ukRate} a year</b>.</p>`],
        ['Step 2: Calculate the interest', `<p>Interest = invoice amount × rate × days late ÷ 365. Use the total including VAT. ${f.ukExample}</p>`],
        ['Step 3: Add fixed compensation', '<p>On top of interest you can claim a fixed sum per invoice: <b>£40</b> for debts under £1,000, <b>£70</b> from £1,000 to £9,999.99, and <b>£100</b> from £10,000. You can also claim reasonable extra recovery costs.</p>'],
        ['Step 4: Tell the client in writing', '<p>Send a polite reminder first. If that fails, send a firm letter that cites the Act and shows the amount, then a final notice. Keep copies of everything.</p>'],
        ['Step 5: If they still do not pay', '<p>In England and Wales you can file a claim online through Money Claim Online. Most debts are paid before that point.</p>'],
      ],
      faq: [
        ['Do I need a late payment clause in my contract?', 'No. Statutory interest and compensation apply automatically to business-to-business debts. A clause still helps, because clients who have agreed to it up front pay faster.'],
        ['Is it rude to charge interest?', 'Not if you are factual and polite. Start with a friendly reminder and mention statutory interest only if payment still does not arrive.'],
      ],
      links: [['UK late payment calculator', '../../uk/'], ['UK reminder letters', '../../uk/late-payment-letter/']],
    },
    {
      slug: 'late-payment-compensation-40-70-100',
      title: 'Late payment compensation £40, £70 or £100 (and €40): when you can claim it',
      description: 'The fixed compensation you can add to every late business invoice in the UK (£40/£70/£100) and EU (at least €40; Ireland €40/€70/€100). Who qualifies and how to ask for it.',
      intro: 'Besides interest, the law gives you a fixed sum for each late business invoice to cover the cost of chasing it.',
      sections: [
        ['United Kingdom', '<p>Under the Late Payment of Commercial Debts (Interest) Act 1998 the amount depends on the size of the debt: <b>£40</b> under £1,000, <b>£70</b> from £1,000 to £9,999.99, <b>£100</b> from £10,000.</p>'],
        ['European Union', '<p>Directive 2011/7/EU sets a minimum of <b>€40</b> per late invoice in every EU country. Ireland uses tiers of €40 (up to €1,000), €70 (up to €10,000) and €100 (above). Germany (§ 288 Abs. 5 BGB), France (art. D441-5), Spain, Italy, the Netherlands, Austria and Belgium apply €40.</p>'],
        ['When it applies', '<p>It applies per invoice, between businesses, once payment is late. You can claim it together with statutory interest, plus any reasonable extra recovery costs (for example a debt collector). It does not apply to consumers.</p>'],
        ['How to claim it', '<p>Add it to your firm reminder or final notice, with the legal basis, so the total owed is clear: invoice + interest + compensation.</p>'],
      ],
      faq: [
        ['Can I claim £40 on every late invoice?', 'Yes, per qualifying late invoice to a business client, not once per client.'],
        ['Do I have to have spent £40 chasing it?', 'No. The fixed sum is automatic; you only need to show costs if you claim more than the fixed amount.'],
      ],
      links: [['Calculate interest and compensation', '../../'], ['All rates in one table', '../../rates/']],
    },
    {
      slug: 'germany-late-payment-interest-verzugszinsen',
      title: 'Late payment interest in Germany (Verzugszinsen) explained in English',
      description: `German statutory late payment interest between businesses is ${f.deRate} a year (base rate + 9 points, § 288 BGB) plus a €40 flat fee. How it works and how to claim it.`,
      intro: 'Working with German clients, or freelancing in Germany? German law gives you default interest (Verzugszinsen) and a €40 flat fee when a business client pays late.',
      sections: [
        ['The rate', `<p>Between businesses the rate is the Bundesbank base rate (Basiszinssatz) plus <b>9 percentage points</b> (§ 288 Abs. 2 BGB). The base rate is reset every 1 January and 1 July. Right now the statutory rate is <b>${f.deRate} a year</b>.</p>`],
        ['When the client is in default (Verzug)', '<p>If a payment date was agreed in the contract, default starts the day after it. Otherwise a business client is in default 30 days after receiving the invoice (§ 286 Abs. 3 BGB), or earlier once you send a reminder (Mahnung) after the payment is due.</p>'],
        ['The €40 flat fee', '<p>§ 288 Abs. 5 BGB gives you a €40 Verzugspauschale per late invoice from a business client.</p>'],
        ['Example', `<p>${f.deExample}</p>`],
        ['If they still do not pay', '<p>Germany has a fast court payment order procedure (Mahnverfahren) that you can start online. For clients in another EU country, the European Payment Order may fit.</p>'],
      ],
      faq: [
        ['Does this apply to consumers?', 'No. For consumers the rate is lower (base rate + 5 points) and the €40 fee does not apply. This guide covers business-to-business invoices.'],
        ['Can I send the reminder in English?', 'Yes, but a German letter is usually more effective. DuePls has free German templates (Mahnung Vorlage).'],
      ],
      links: [['Germany calculator', '../../de/'], ['German reminder templates (Mahnung Vorlage)', '../../de/mahnung-vorlage/']],
    },
    {
      slug: 'client-not-paying-invoice-what-to-do',
      title: 'Client not paying an invoice? 6 steps that work (UK and EU)',
      description: 'A calm, legal escalation path for unpaid invoices: check, remind, add statutory interest, final notice, then small claims or payment orders. With free letters and calculator.',
      intro: 'Most late payments are admin slips, not bad faith. A clear, escalating sequence gets most invoices paid without a fight. Here it is.',
      sections: [
        ['1. Check the basics (day 0)', '<p>Confirm the invoice reached the right person (accounts payable, not only your contact), with any PO number or details they need.</p>'],
        ['2. Friendly reminder (day 3)', '<p>Short and polite. Assume it was an oversight.</p>'],
        ['3. Firm reminder with interest (day 14)', '<p>State the amount now owed, including statutory interest and fixed compensation, and the law that gives you the right. This is usually where payment arrives.</p>'],
        ['4. Final notice (day 30)', '<p>Give a clear deadline (for example 7 days) and say you will take further action without more notice. Consider pausing work if your contract allows it.</p>'],
        ['5. Collect through the courts', '<p>Use your country\'s procedure: Money Claim Online in England and Wales, the Mahnverfahren in Germany, the injonction de payer in France. For clients in another EU country, the European Small Claims Procedure (up to €5,000) or the European Payment Order.</p>'],
        ['6. Prevent it next time', '<p>Put the payment term and a late-payment clause in your contract, and check big clients\' published payment times before you start.</p>'],
      ],
      faq: [
        ['How long should I wait before chasing?', 'Send a friendly reminder a few days after the due date. There is no benefit in waiting longer.'],
        ['Should I stop working for a client who pays late?', 'If your contract allows it, pausing work while an invoice is significantly overdue is a common and effective lever.'],
      ],
      links: [['Reminder letters (friendly, firm, final)', '../../uk/late-payment-letter/'], ['What to do if they still won\'t pay', '../../next-steps/'], ['Check a UK client\'s payment times', '../../payers/']],
    },
    {
      slug: 'statutory-interest-vs-late-fee',
      title: 'Statutory interest vs a late fee: what freelancers can legally charge',
      description: 'The difference between statutory late payment interest, fixed compensation and a contractual late fee in the UK and EU, and which one you can charge without a clause.',
      intro: 'Freelancers often add a "late fee" to invoices. In the UK and EU the law already gives you something better: statutory interest plus fixed compensation.',
      sections: [
        ['Statutory interest', `<p>Set by law, applies automatically to late business invoices: Bank of England base rate + 8 points in the UK (${f.ukRate} now), and in the EU usually the ECB rate + 8 points (${f.euRate} now; France + 10, Germany + 9 on its own base rate).</p>`],
        ['Fixed compensation', '<p>A fixed sum per late invoice for recovery costs: £40/£70/£100 in the UK, at least €40 in the EU. Also automatic.</p>'],
        ['Contractual late fees', '<p>A fee or rate you agree in the contract. It replaces the statutory rate. In the UK it must be a "substantial remedy" or the statutory rate applies instead; penalty-style fees can be unenforceable.</p>'],
        ['Which should you use?', '<p>If your contract says nothing, use statutory interest and compensation: they are clear, legally grounded and hard to dispute. If you want certainty up front, put a clause in your contract that refers to them.</p>'],
      ],
      faq: [
        ['Can I add a flat £25 late fee to my invoices?', 'Only if it was agreed in the contract. Without that, claim statutory interest and the fixed compensation instead.'],
        ['Do I have to charge interest?', 'No. It is your right, not an obligation, and you can waive it to keep a good relationship.'],
      ],
      links: [['Calculate statutory interest', '../../'], ['Legal payment terms by country', '../../payment-terms/']],
    },
  ];
}
