// schema.org JSON-LD blocks. Output is escaped so a "<" in data can never close the <script> element.
const ld = (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

/** schema.org BreadcrumbList: [[name, absoluteUrl], ...]. */
export function breadcrumbJsonLd(items) {
  const data = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
  };
  return ld(data);
}

/** schema.org Dataset markup so Google Dataset Search can list our open data. */
export function datasetJsonLd({ name, description, url, license, files, temporalCoverage, siteUrl, today }) {
  const data = {
    '@context': 'https://schema.org', '@type': 'Dataset', name, description, url, license,
    isAccessibleForFree: true, creator: { '@type': 'Organization', name: 'DuePls', url: siteUrl },
    spatialCoverage: 'United Kingdom', temporalCoverage, dateModified: today,
    distribution: files.map(([contentUrl, encodingFormat]) => ({ '@type': 'DataDownload', contentUrl, encodingFormat })),
  };
  return ld(data);
}

/** schema.org FAQPage from [[question, answer], ...]. */
export function faqJsonLd(items) {
  const data = {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  };
  return ld(data);
}

/** schema.org WebApplication for a free calculator page. */
export function webAppJsonLd({ name, url, description }) {
  return ld({
    '@context': 'https://schema.org', '@type': 'WebApplication', name, url, description,
    applicationCategory: 'FinanceApplication', operatingSystem: 'Any', isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  });
}
