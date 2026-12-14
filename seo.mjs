import { escapeHTML } from './html.mjs';

export function readSiteOrigin(value) {
  if (!value?.trim()) return null;
  const url = URL.parse(value.trim());
  if (!url || url.protocol !== 'https:' || url.pathname !== '/' || url.href !== `${url.origin}/`) {
    throw new Error('Set SITE_URL to the public HTTPS address of the site, without a path or query.');
  }
  return url.origin;
}

function pagePath(route) {
  return route === 'index.html' ? '/' : `/${route.slice(0, -5)}`;
}

function jsonLd(data) {
  const safeJson = JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c');
  return `<script type="application/ld+json">${safeJson}</script>`;
}

export function searchMetadata({ siteOrigin, route, page, verification, organisation }) {
  if (page.errorPage) return '<meta name="robots" content="noindex">';
  if (!siteOrigin) return '';

  const canonical = siteOrigin + pagePath(route);
  const tags = [
    `<link rel="canonical" href="${escapeHTML(canonical)}">`,
    `<meta property="og:url" content="${escapeHTML(canonical)}">`,
    `<meta property="og:site_name" content="${escapeHTML(organisation.name)}">`,
    `<meta property="og:image" content="${escapeHTML(siteOrigin + (page.socialImage ?? '/assets/immersive-field.webp'))}">`,
  ];

  if (route === 'index.html') {
    if (verification) tags.push(`<meta name="google-site-verification" content="${escapeHTML(verification)}">`);
    const companyId = `${canonical}#organization`;
    tags.push(jsonLd({ '@graph': [
      { '@type': 'WebSite', name: organisation.name, url: canonical, publisher: { '@id': companyId } },
      { '@type': 'Organization', '@id': companyId, ...organisation, url: canonical, logo: `${canonical}assets/logo.webp` },
    ] }));
  }

  if (page.productName) {
    const trail = [['Home', `${siteOrigin}/`], ['Products', `${siteOrigin}/products`], [page.productName, canonical]];
    tags.push(jsonLd({
      '@type': 'BreadcrumbList',
      itemListElement: trail.map(([name, item], index) => ({ '@type': 'ListItem', position: index + 1, name, item })),
    }));
  }
  return tags.join('\n  ');
}

export function usePagesLinks(html) {
  return html.replace(/href="((?:\.\.\/|\/)?)([a-z0-9/-]+\.html)(?=["?#])/g, (_match, prefix, route) => {
    const path = pagePath(route).slice(1);
    return `href="${prefix}${path || (prefix ? '' : './')}`;
  });
}

export function sitemap(siteOrigin, routes) {
  const entries = routes.filter(([, page]) => !page.errorPage)
    .map(([route]) => `  <url><loc>${escapeHTML(siteOrigin + pagePath(route))}</loc></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`;
}
