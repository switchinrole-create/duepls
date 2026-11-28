// Local-language reminder letter pages: people search, and write to clients, in their own language.
// Each entry: page copy plus three escalating letters citing the local statute. {rate} is filled with the
// current statutory rate in local number format; [brackets] are for the user to complete.

const de = (law, comp, rateBasis, country) => ({
  lang: 'de', locale: 'de-DE', slug: 'mahnung-vorlage',
  title: `Mahnung & Zahlungserinnerung: 3 Vorlagen mit Verzugszinsen (${country}) | DuePls`,
  description: `Kostenlose Vorlagen für Zahlungserinnerung, Mahnung und letzte Mahnung an Geschäftskunden, mit Verzugszinsen (${rateBasis}) und 40 € Pauschale nach ${law}.`,
  h1: `Mahnung schreiben: 3 Vorlagen mit Verzugszinsen (${country})`,
  intro: `Drei Vorlagen für Geschäftskunden, die zu spät zahlen. Zwischen Unternehmen gelten Verzugszinsen von derzeit {rate} % pro Jahr (${rateBasis}) und eine Pauschale von 40 € (${comp}). Ergänzen Sie die [Klammern] oder berechnen Sie die genauen Beträge mit dem Rechner.`,
  cta: 'Zinsen genau berechnen →', when: ['wenige Tage nach Fälligkeit', 'nach ein bis zwei Wochen', 'wenn frühere Mahnungen ignoriert wurden'],
  disclaimer: 'Allgemeine Information, keine Rechtsberatung. Eine vertraglich vereinbarte Regelung kann abweichen.',
  letters: [
    ['Zahlungserinnerung', 'Zahlungserinnerung: Rechnung [Rechnungsnummer]', `Sehr geehrte Damen und Herren,

sicherlich ist es Ihrer Aufmerksamkeit entgangen: Die Rechnung [Rechnungsnummer] über [Betrag] war am [Fälligkeitsdatum] fällig und ist bei uns noch nicht eingegangen.

Bitte überweisen Sie den Betrag innerhalb der nächsten 7 Tage. Sollte sich Ihre Zahlung mit diesem Schreiben überschnitten haben, betrachten Sie es bitte als gegenstandslos.

Mit freundlichen Grüßen
[Ihr Name]`],
    ['Mahnung', 'Mahnung: Rechnung [Rechnungsnummer], Verzugszinsen', `Sehr geehrte Damen und Herren,

die Rechnung [Rechnungsnummer] über [Betrag], fällig am [Fälligkeitsdatum], ist trotz unserer Zahlungserinnerung weiterhin offen.

Sie befinden sich in Zahlungsverzug. Gemäß ${law} stehen uns Verzugszinsen in Höhe von derzeit {rate} % pro Jahr (${rateBasis}) sowie eine Pauschale von 40 € (${comp}) zu.

Offener Gesamtbetrag zum [Datum]: [Gesamtbetrag] (Hauptforderung [Betrag] + Zinsen [Zinsen] + Pauschale 40 €).

Bitte begleichen Sie den Gesamtbetrag innerhalb von 7 Tagen.

Mit freundlichen Grüßen
[Ihr Name]`],
    ['Letzte Mahnung', 'Letzte Mahnung vor rechtlichen Schritten: Rechnung [Rechnungsnummer]', `Sehr geehrte Damen und Herren,

trotz unserer bisherigen Schreiben ist die Rechnung [Rechnungsnummer] über [Betrag] (fällig am [Fälligkeitsdatum]) weiterhin unbezahlt.

Der offene Gesamtbetrag beläuft sich auf [Gesamtbetrag], bestehend aus der Hauptforderung [Betrag], Verzugszinsen [Zinsen] (derzeit {rate} % pro Jahr, ${law}) und der Pauschale von 40 €.

Sollte der Gesamtbetrag nicht bis zum [Frist] auf unserem Konto eingehen, werden wir ohne weitere Ankündigung rechtliche Schritte einleiten.

Mit freundlichen Grüßen
[Ihr Name]`],
  ],
});

export const LOCAL_LETTERS = {
  de: de('§ 288 Abs. 2 BGB', '§ 288 Abs. 5 BGB', 'Basiszinssatz + 9 Prozentpunkte', 'Deutschland'),
  at: { ...de('§ 456 UGB', '§ 458 UGB', 'Basiszinssatz + 9,2 Prozentpunkte', 'Österreich'), locale: 'de-AT' },
  fr: {
    lang: 'fr', locale: 'fr-FR', slug: 'lettre-de-relance',
    title: 'Lettre de relance facture impayée : 3 modèles avec pénalités de retard | DuePls',
    description: 'Modèles gratuits de relance amiable, relance avec pénalités et mise en demeure pour clients professionnels, avec pénalités de retard et indemnité forfaitaire de 40 € (Code de commerce).',
    h1: 'Relance de facture impayée : 3 modèles avec pénalités de retard',
    intro: "Trois modèles pour les clients professionnels qui paient en retard. Entre professionnels, les pénalités de retard s'élèvent actuellement à {rate} % par an (taux BCE + 10 points, article L441-10 du Code de commerce), plus une indemnité forfaitaire de 40 € pour frais de recouvrement. Complétez les [crochets] ou calculez les montants exacts.",
    cta: 'Calculer les pénalités exactes →', when: ["quelques jours après l'échéance", 'après une à deux semaines', 'si les relances précédentes sont restées sans réponse'],
    disclaimer: "Information générale, pas un conseil juridique. Les conditions prévues au contrat peuvent s'appliquer.",
    letters: [
      ['Relance amiable', 'Relance : facture [numéro de facture]', `Madame, Monsieur,

Sauf erreur de notre part, la facture [numéro de facture] d'un montant de [montant], arrivée à échéance le [date d'échéance], reste impayée à ce jour.

Nous vous remercions de bien vouloir procéder à son règlement sous 7 jours. Si le paiement a déjà été effectué, merci de ne pas tenir compte de ce message.

Cordialement,
[Votre nom]`],
      ['Relance avec pénalités', 'Deuxième relance : facture [numéro de facture], pénalités de retard', `Madame, Monsieur,

Malgré notre précédente relance, la facture [numéro de facture] d'un montant de [montant], échue le [date d'échéance], demeure impayée.

Conformément à l'article L441-10 du Code de commerce, des pénalités de retard courent au taux de {rate} % par an, ainsi qu'une indemnité forfaitaire pour frais de recouvrement de 40 €.

Montant total dû au [date] : [montant total] (principal [montant] + pénalités [pénalités] + indemnité 40 €).

Nous vous remercions de régler cette somme sous 7 jours.

Cordialement,
[Votre nom]`],
      ['Mise en demeure', 'Mise en demeure de payer : facture [numéro de facture]', `Madame, Monsieur,

Malgré nos relances, la facture [numéro de facture] d'un montant de [montant] (échue le [date d'échéance]) reste impayée.

Par la présente, nous vous mettons en demeure de régler la somme de [montant total], comprenant le principal [montant], les pénalités de retard [pénalités] (au taux de {rate} % par an, article L441-10 du Code de commerce) et l'indemnité forfaitaire de 40 €.

À défaut de paiement avant le [date limite], nous engagerons une procédure de recouvrement sans autre avis.

Veuillez agréer, Madame, Monsieur, nos salutations distinguées.
[Votre nom]`],
    ],
  },
  es: {
    lang: 'es', locale: 'es-ES', slug: 'carta-reclamacion-pago',
    title: 'Carta de reclamación de pago de factura: 3 modelos con intereses de demora | DuePls',
    description: 'Modelos gratuitos de recordatorio, reclamación con intereses de demora y último requerimiento para clientes empresariales, según la Ley 3/2004 (intereses de demora y 40 € de indemnización).',
    h1: 'Reclamar una factura impagada: 3 modelos con intereses de demora',
    intro: 'Tres modelos para clientes empresariales que pagan tarde. Entre empresas, el interés de demora es actualmente del {rate} % anual (tipo del BCE + 8 puntos, Ley 3/2004), más una indemnización de 40 € por costes de cobro. Complete los [corchetes] o calcule los importes exactos.',
    cta: 'Calcular los intereses exactos →', when: ['pocos días después del vencimiento', 'tras una o dos semanas', 'si los recordatorios anteriores no tuvieron respuesta'],
    disclaimer: 'Información general, no asesoramiento jurídico. Lo pactado en el contrato puede prevalecer.',
    letters: [
      ['Recordatorio de pago', 'Recordatorio de pago: factura [número de factura]', `Estimados señores:

Les recordamos que la factura [número de factura] por importe de [importe], con vencimiento el [fecha de vencimiento], aún figura como pendiente de pago.

Les rogamos que procedan a su abono en un plazo de 7 días. Si ya han realizado el pago, por favor ignoren este mensaje.

Atentamente,
[Su nombre]`],
      ['Reclamación con intereses', 'Reclamación de pago: factura [número de factura], intereses de demora', `Estimados señores:

A pesar de nuestro recordatorio, la factura [número de factura] por importe de [importe], vencida el [fecha de vencimiento], sigue sin abonarse.

De acuerdo con la Ley 3/2004, la deuda devenga intereses de demora al {rate} % anual y nos corresponde una indemnización de 40 € por costes de cobro.

Importe total adeudado a [fecha]: [importe total] (principal [importe] + intereses [intereses] + indemnización 40 €).

Les rogamos que abonen dicha cantidad en un plazo de 7 días.

Atentamente,
[Su nombre]`],
      ['Último requerimiento', 'Último requerimiento de pago antes de acciones legales: factura [número de factura]', `Estimados señores:

Pese a nuestras comunicaciones anteriores, la factura [número de factura] por importe de [importe] (vencida el [fecha de vencimiento]) continúa impagada.

Por medio de la presente les requerimos el pago de [importe total], que incluye el principal [importe], los intereses de demora [intereses] (al {rate} % anual, Ley 3/2004) y la indemnización de 40 €.

Si el pago no se recibe antes del [fecha límite], iniciaremos las acciones legales oportunas sin más aviso.

Atentamente,
[Su nombre]`],
    ],
  },
  it: {
    lang: 'it', locale: 'it-IT', slug: 'lettera-sollecito-pagamento',
    title: 'Lettera di sollecito pagamento fattura: 3 modelli con interessi di mora | DuePls',
    description: 'Modelli gratuiti di sollecito, secondo sollecito con interessi di mora e diffida per clienti professionali, ai sensi del D.Lgs. 231/2002 (interessi moratori e 40 € di risarcimento forfettario).',
    h1: 'Sollecitare una fattura non pagata: 3 modelli con interessi di mora',
    intro: "Tre modelli per clienti professionali che pagano in ritardo. Tra imprese gli interessi moratori sono attualmente del {rate} % annuo (tasso BCE + 8 punti, D.Lgs. 231/2002), più un risarcimento forfettario di 40 € per i costi di recupero. Completate le [parentesi] o calcolate gli importi esatti.",
    cta: 'Calcolare gli interessi esatti →', when: ['pochi giorni dopo la scadenza', 'dopo una o due settimane', 'se i solleciti precedenti sono stati ignorati'],
    disclaimer: 'Informazione generale, non consulenza legale. Quanto previsto dal contratto può prevalere.',
    letters: [
      ['Sollecito di pagamento', 'Sollecito di pagamento: fattura [numero fattura]', `Gentili Signori,

vi ricordiamo che la fattura [numero fattura] di [importo], scaduta il [data di scadenza], risulta ancora non pagata.

Vi preghiamo di provvedere al pagamento entro 7 giorni. Se il pagamento è già stato effettuato, vi preghiamo di non tenere conto di questo messaggio.

Cordiali saluti,
[Il vostro nome]`],
      ['Secondo sollecito', 'Secondo sollecito: fattura [numero fattura], interessi di mora', `Gentili Signori,

nonostante il nostro precedente sollecito, la fattura [numero fattura] di [importo], scaduta il [data di scadenza], non è stata ancora pagata.

Ai sensi del D.Lgs. 231/2002 sono dovuti interessi moratori al tasso del {rate} % annuo e un risarcimento forfettario di 40 € per i costi di recupero.

Importo totale dovuto al [data]: [importo totale] (capitale [importo] + interessi [interessi] + risarcimento 40 €).

Vi preghiamo di saldare l'importo entro 7 giorni.

Cordiali saluti,
[Il vostro nome]`],
      ['Diffida ad adempiere', 'Diffida al pagamento: fattura [numero fattura]', `Gentili Signori,

nonostante i nostri solleciti, la fattura [numero fattura] di [importo] (scaduta il [data di scadenza]) risulta ancora insoluta.

Con la presente vi diffidiamo a pagare la somma di [importo totale], comprensiva del capitale [importo], degli interessi moratori [interessi] (al {rate} % annuo, D.Lgs. 231/2002) e del risarcimento forfettario di 40 €.

In mancanza di pagamento entro il [termine], procederemo per le vie legali senza ulteriore avviso.

Distinti saluti,
[Il vostro nome]`],
    ],
  },
  nl: {
    lang: 'nl', locale: 'nl-NL', slug: 'betalingsherinnering',
    title: 'Betalingsherinnering en aanmaning: 3 voorbeeldbrieven met wettelijke handelsrente | DuePls',
    description: 'Gratis voorbeelden van een betalingsherinnering, aanmaning en laatste aanmaning voor zakelijke klanten, met wettelijke handelsrente (art. 6:119a BW) en € 40 incassovergoeding.',
    h1: 'Betalingsherinnering sturen: 3 voorbeeldbrieven met wettelijke handelsrente',
    intro: 'Drie voorbeeldbrieven voor zakelijke klanten die te laat betalen. Tussen bedrijven geldt een wettelijke handelsrente van momenteel {rate} % per jaar (ECB-rente + 8 procentpunten, art. 6:119a BW) en een vergoeding van € 40 voor incassokosten. Vul de [haakjes] in of bereken de exacte bedragen.',
    cta: 'Rente exact berekenen →', when: ['een paar dagen na de vervaldatum', 'na een tot twee weken', 'als eerdere herinneringen zijn genegeerd'],
    disclaimer: 'Algemene informatie, geen juridisch advies. Afspraken in het contract kunnen voorgaan.',
    letters: [
      ['Betalingsherinnering', 'Betalingsherinnering: factuur [factuurnummer]', `Geachte heer/mevrouw,

Volgens onze administratie is factuur [factuurnummer] van [bedrag], met vervaldatum [vervaldatum], nog niet betaald.

Wij verzoeken u het bedrag binnen 7 dagen over te maken. Heeft u inmiddels betaald, dan kunt u deze herinnering als niet verzonden beschouwen.

Met vriendelijke groet,
[Uw naam]`],
      ['Aanmaning', 'Aanmaning: factuur [factuurnummer], wettelijke handelsrente', `Geachte heer/mevrouw,

Ondanks onze herinnering is factuur [factuurnummer] van [bedrag], vervallen op [vervaldatum], nog steeds niet betaald.

Op grond van art. 6:119a BW bent u wettelijke handelsrente verschuldigd van {rate} % per jaar, en een vergoeding van € 40 voor incassokosten.

Totaal verschuldigd per [datum]: [totaalbedrag] (hoofdsom [bedrag] + rente [rente] + vergoeding € 40).

Wij verzoeken u dit bedrag binnen 7 dagen te voldoen.

Met vriendelijke groet,
[Uw naam]`],
      ['Laatste aanmaning', 'Laatste aanmaning en ingebrekestelling: factuur [factuurnummer]', `Geachte heer/mevrouw,

Ondanks eerdere herinneringen is factuur [factuurnummer] van [bedrag] (vervallen op [vervaldatum]) nog altijd onbetaald.

Hierbij stellen wij u in gebreke en sommeren wij u [totaalbedrag] te betalen, bestaande uit de hoofdsom [bedrag], wettelijke handelsrente [rente] ({rate} % per jaar, art. 6:119a BW) en de vergoeding van € 40.

Indien wij het bedrag niet uiterlijk [uiterste datum] hebben ontvangen, nemen wij zonder nadere aankondiging juridische stappen.

Met vriendelijke groet,
[Uw naam]`],
    ],
  },
};
